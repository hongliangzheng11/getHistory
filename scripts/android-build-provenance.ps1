# Build provenance guards and artifact staging. No global Git configuration changes.
function Invoke-SourceGit([string]$Project, [string[]]$Arguments) {
  $resolved = (Resolve-Path -LiteralPath $Project -ErrorAction Stop).Path
  # Explicit trust for this one known checkout only; never persist safe.directory.
  $safe = $resolved.Replace('\','/')
  $git = (Get-Command git -CommandType Application -ErrorAction Stop | Select-Object -First 1).Source
  $lines = @(& $git --no-optional-locks -c "safe.directory=$safe" -C $resolved @Arguments)
  if ($LASTEXITCODE -ne 0) { throw 'Git source provenance check failed' }
  return $lines
}

function Get-CleanSourceCommit([string]$Project, [string]$ExpectedCommit = '') {
  $root = @(Invoke-SourceGit $Project @('rev-parse','--show-toplevel'))
  $resolved = (Resolve-Path -LiteralPath $Project).Path.Replace('\','/')
  if ($root.Count -ne 1 -or $root[0].TrimEnd('/') -ine $resolved.TrimEnd('/')) { throw 'Build project must be the Git checkout root' }
  $commit = @(Invoke-SourceGit $Project @('rev-parse','--verify','HEAD^{commit}'))
  if ($commit.Count -ne 1 -or $commit[0] -cnotmatch '^[0-9a-f]{40}$') { throw 'Invalid source commit SHA' }
  if ($ExpectedCommit -and $commit[0] -cne $ExpectedCommit) { throw 'Source commit changed during build' }
  # A hidden index flag can make ordinary status overlook a modified tracked file.
  $flags = @(Invoke-SourceGit $Project @('ls-files','-v'))
  if (@($flags | Where-Object { $_ -cmatch '^[a-zS] ' }).Count) { throw 'Source index contains assume-unchanged or skip-worktree entries' }
  $status = @(Invoke-SourceGit $Project @('status','--porcelain=v1','--untracked-files=all','--ignore-submodules=none'))
  if ($status.Count) { throw 'Source worktree is dirty; commit or remove outstanding changes before building' }
  return [string]$commit[0]
}

function Assert-BuildNativeMode([switch]$TestCandidate, [switch]$ReuseNative) {
  if ($ReuseNative -and !$TestCandidate) { throw 'Formal release requires fresh native prebuild; ReuseNative is only for test candidates' }
}

function New-AndroidBuildInfo(
  [string]$SourceCommit, $Metadata, [string]$ApkHash, [string]$DatabaseHash,
  [switch]$TestCandidate, [switch]$ReuseNative
) {
  Assert-BuildNativeMode -TestCandidate:$TestCandidate -ReuseNative:$ReuseNative
  if ($SourceCommit -cnotmatch '^[0-9a-f]{40}$') { throw 'Invalid source commit SHA' }
  foreach ($hash in @($ApkHash,$DatabaseHash,$Metadata.Certificate,$Metadata.PublicKey)) {
    if ($hash -notmatch '^[0-9a-f]{64}$') { throw 'Invalid build fingerprint' }
  }
  if ($Metadata.Package -notmatch '^[A-Za-z][A-Za-z0-9_]*(\.[A-Za-z][A-Za-z0-9_]*)+$' -or
      $Metadata.VersionName -notmatch '^\d+\.\d+\.\d+(?:[-+][A-Za-z0-9.-]+)?$' -or
      [long]$Metadata.VersionCode -le 0) { throw 'Invalid build identity' }
  [pscustomobject][ordered]@{
    schemaVersion = 1
    sourceCommit = $SourceCommit
    package = $Metadata.Package
    versionName = $Metadata.VersionName
    versionCode = [long]$Metadata.VersionCode
    abis = @(Normalize-AndroidAbis $Metadata.Abis)
    testCandidate = [bool]$TestCandidate
    nativeReused = [bool]$ReuseNative
    sourceProvenance = if ($ReuseNative) {'tracked-source-only; native tree reused'} else {'clean-commit; native prebuild ran'}
    apkSha256 = $ApkHash.ToLowerInvariant()
    embeddedDbSha256 = $DatabaseHash.ToLowerInvariant()
    certificateSha256 = ([string]$Metadata.Certificate).ToLowerInvariant()
    publicKeySha256 = ([string]$Metadata.PublicKey).ToLowerInvariant()
    builtAtUtc = [DateTime]::UtcNow.ToString('o')
  }
}

function Assert-BuildOutputVacant([string]$Target) {
  foreach ($path in @($Target, ($Target + '.sha256'), ($Target + '.build-info.json'))) {
    if (Test-Path -LiteralPath $path) { throw 'Build output or provenance sidecar already exists; refusing overwrite' }
  }
}

# Stage all three files beside the target and move the APK last. Never replace
# a pre-existing output. The pre-commit callback repeats the clean/HEAD guard.
function Publish-LocalBuildArtifact(
  [string]$Apk, [string]$Target, $BuildInfo, [scriptblock]$BeforePublish = {}
) {
  Assert-BuildOutputVacant $Target
  $directory = Split-Path -Parent $Target
  New-Item -ItemType Directory -Force -Path $directory | Out-Null
  $token = [Guid]::NewGuid().ToString('N')
  $stagedApk = "$Target.$token.partial"
  $stagedHash = "$Target.$token.sha256.partial"
  $stagedInfo = "$Target.$token.build-info.json.partial"
  $published = New-Object 'System.Collections.Generic.List[string]'
  try {
    [IO.File]::Copy($Apk,$stagedApk,$false)
    $actual = (Get-FileHash -LiteralPath $stagedApk -Algorithm SHA256).Hash.ToLowerInvariant()
    if ($actual -cne $BuildInfo.apkSha256) { throw 'Staged APK copy hash mismatch' }
    # Exclusive creation, UTF-8 without BOM; no absolute path or private value.
    $utf8 = New-Object System.Text.UTF8Encoding($false)
    $hashStream = [IO.File]::Open($stagedHash,[IO.FileMode]::CreateNew,[IO.FileAccess]::Write)
    try { $writer = [IO.StreamWriter]::new($hashStream,$utf8); try { $writer.WriteLine("$actual  $(Split-Path -Leaf $Target)") } finally { $writer.Dispose() } } finally { $hashStream.Dispose() }
    $infoStream = [IO.File]::Open($stagedInfo,[IO.FileMode]::CreateNew,[IO.FileAccess]::Write)
    try { $writer = [IO.StreamWriter]::new($infoStream,$utf8); try { $writer.WriteLine(($BuildInfo | ConvertTo-Json -Depth 5)) } finally { $writer.Dispose() } } finally { $infoStream.Dispose() }
    & $BeforePublish
    Assert-BuildOutputVacant $Target
    [IO.File]::Move($stagedHash,$Target + '.sha256')
    $published.Add($Target + '.sha256')
    [IO.File]::Move($stagedInfo,$Target + '.build-info.json')
    $published.Add($Target + '.build-info.json')
    [IO.File]::Move($stagedApk,$Target)
    $published.Add($Target)
  } catch {
    # Only roll back files moved by this call; never clean previous artifacts.
    foreach ($path in $published) { if (Test-Path -LiteralPath $path) { Remove-Item -LiteralPath $path -ErrorAction SilentlyContinue } }
    throw
  } finally {
    foreach ($path in @($stagedApk,$stagedHash,$stagedInfo)) {
      if (Test-Path -LiteralPath $path) { Remove-Item -LiteralPath $path -ErrorAction SilentlyContinue }
    }
  }
}

