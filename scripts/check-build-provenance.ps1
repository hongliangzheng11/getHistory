$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot 'android-release-policy.ps1')
. (Join-Path $PSScriptRoot 'android-build-provenance.ps1')
$tests = 0
function Expect-Failure([string]$Name, [scriptblock]$Action, [string]$Message) {
  try { & $Action | Out-Null; throw "TEST DID NOT REJECT: $Name" }
  catch {
    if ($_.Exception.Message -notlike "*$Message*") { throw "Unexpected result for $($Name): $($_.Exception.Message)" }
    $script:tests++
  }
}
function Assert-Equal($Actual,$Expected) {
  if ($Actual -cne $Expected) { throw "Expected $Expected got $Actual" }
  $script:tests++
}

$tempRoot = [IO.Path]::GetFullPath([IO.Path]::GetTempPath())
$directory = Join-Path $tempRoot ("guanshi-provenance-test-" + [Guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $directory | Out-Null
$repository = Join-Path $directory 'repo'
New-Item -ItemType Directory -Path $repository | Out-Null
function Invoke-TestGit([string[]]$Arguments) {
  $result = @(& git -C $repository @Arguments)
  if ($LASTEXITCODE -ne 0) { throw "Synthetic Git command failed: $($Arguments[0])" }
  return $result
}
try {
  Invoke-TestGit @('init','--quiet') | Out-Null
  $tracked = Join-Path $repository 'source.txt'
  $untracked = Join-Path $repository 'new.txt'
  Set-Content -LiteralPath $tracked -Value 'committed source'
  Set-Content -LiteralPath (Join-Path $repository '.gitignore') -Value '/native/'
  Invoke-TestGit @('add','source.txt','.gitignore') | Out-Null
  Invoke-TestGit @('-c','user.name=Guanshi Synthetic Test','-c','user.email=synthetic@example.invalid','-c','commit.gpgsign=false','commit','--quiet','-m','baseline') | Out-Null
  $commit = [string](Invoke-TestGit @('rev-parse','HEAD'))
  Assert-Equal (Get-CleanSourceCommit $repository) $commit
  Assert-Equal (Get-CleanSourceCommit $repository $commit) $commit
  Set-Content -LiteralPath $tracked -Value 'changed source'
  Expect-Failure 'tracked dirt' { Get-CleanSourceCommit $repository $commit } 'worktree is dirty'
  Invoke-TestGit @('restore','--','source.txt') | Out-Null
  Set-Content -LiteralPath $untracked -Value 'new source'
  Expect-Failure 'untracked dirt' { Get-CleanSourceCommit $repository } 'worktree is dirty'
  Invoke-TestGit @('add','new.txt') | Out-Null
  Expect-Failure 'staged dirt' { Get-CleanSourceCommit $repository } 'worktree is dirty'
  Invoke-TestGit @('restore','--staged','new.txt') | Out-Null
  Remove-Item -LiteralPath $untracked
  Invoke-TestGit @('update-index','--assume-unchanged','source.txt') | Out-Null
  Expect-Failure 'assume unchanged' { Get-CleanSourceCommit $repository } 'assume-unchanged or skip-worktree'
  Invoke-TestGit @('update-index','--no-assume-unchanged','source.txt') | Out-Null
  Invoke-TestGit @('update-index','--skip-worktree','source.txt') | Out-Null
  Expect-Failure 'skip worktree' { Get-CleanSourceCommit $repository } 'assume-unchanged or skip-worktree'
  Invoke-TestGit @('update-index','--no-skip-worktree','source.txt') | Out-Null
  $native = Join-Path $repository 'native'
  New-Item -ItemType Directory -Path $native | Out-Null
  Set-Content -LiteralPath (Join-Path $native 'generated.txt') -Value 'generated'
  Assert-Equal (Get-CleanSourceCommit $repository) $commit
  Expect-Failure 'not repo root' { Get-CleanSourceCommit $native } 'Git checkout root'
  Invoke-TestGit @('-c','user.name=Guanshi Synthetic Test','-c','user.email=synthetic@example.invalid','-c','commit.gpgsign=false','commit','--quiet','--allow-empty','-m','different commit') | Out-Null
  Expect-Failure 'changed HEAD' { Get-CleanSourceCommit $repository $commit } 'commit changed'
  $next = Get-CleanSourceCommit $repository
  if ($next -eq $commit) { throw 'Synthetic commit did not change' }
  $tests++
  Assert-BuildNativeMode
  Assert-BuildNativeMode -TestCandidate -ReuseNative
  $tests += 2
  Expect-Failure 'formal native reuse' { Assert-BuildNativeMode -ReuseNative } 'fresh native'
  $cert='a'*64; $key='b'*64; $dbHash='c'*64
  Assert-Equal (Read-ApkPublicKey @("V2 Signer: public key SHA-256 digest: $key")) $key
  Expect-Failure 'public key missing' { Read-ApkPublicKey @('Number of signers: 1') } 'public key digest'
  Expect-Failure 'public key conflicting' { Read-ApkPublicKey @("V2 Signer: public key SHA-256 digest: $key","V3 Signer: public key SHA-256 digest: $cert") } 'public key digest'
  $syntheticApk = Join-Path $directory 'synthetic.apk'
  [IO.File]::WriteAllBytes($syntheticApk,[byte[]](1,2,3,4,5))
  $apkHash = (Get-FileHash -LiteralPath $syntheticApk -Algorithm SHA256).Hash.ToLowerInvariant()
  $metadata = [pscustomobject]@{
    Package='app.visualshiji.mobile'; VersionName='0.16.0'; VersionCode=16
    Abis=@('x86_64','arm64-v8a','armeabi-v7a','x86'); Certificate=$cert; PublicKey=$key
    Path='secret-local-path-should-not-be-exported'; Password='fake-private-value'
  }
  $info = New-AndroidBuildInfo $next $metadata $apkHash $dbHash -TestCandidate
  Assert-Equal $info.sourceCommit $next
  Assert-Equal $info.apkSha256 $apkHash
  Assert-Equal $info.embeddedDbSha256 $dbHash
  Assert-Equal $info.certificateSha256 $cert
  Assert-Equal $info.publicKeySha256 $key
  Assert-Equal $info.versionCode 16
  Assert-Equal ($info.abis -join ',') 'arm64-v8a,armeabi-v7a,x86,x86_64'
  Assert-Equal $info.testCandidate $true
  Assert-Equal $info.nativeReused $false
  Assert-Equal $info.sourceProvenance 'clean-commit; native prebuild ran'
  if (([DateTimeOffset]::Parse($info.builtAtUtc)).Offset -ne [TimeSpan]::Zero) { throw 'Timestamp is not UTC' }
  $tests++
  $reused = New-AndroidBuildInfo $next $metadata $apkHash $dbHash -TestCandidate -ReuseNative
  Assert-Equal $reused.nativeReused $true
  Assert-Equal $reused.sourceProvenance 'tracked-source-only; native tree reused'
  Expect-Failure 'invalid fingerprint' { New-AndroidBuildInfo $next $metadata 'bad' $dbHash -TestCandidate } 'Invalid build fingerprint'
  $target = Join-Path $directory 'candidate.apk'
  Publish-LocalBuildArtifact $syntheticApk $target $info -BeforePublish { [void](Get-CleanSourceCommit $repository $next) }
  $json = Get-Content -LiteralPath ($target + '.build-info.json') -Raw
  $readback = $json | ConvertFrom-Json
  Assert-Equal $readback.sourceCommit $next
  Assert-Equal $readback.apkSha256 (Get-FileHash -LiteralPath $target -Algorithm SHA256).Hash.ToLowerInvariant()
  Assert-Equal ((Get-Content -LiteralPath ($target + '.sha256') -Raw).Trim()) "$apkHash  candidate.apk"
  if ($json -match 'secret-local-path|fake-private-value|password' -or $json.Contains($directory)) { throw 'Private path or credential in sidecar' }
  $tests++
  Assert-Equal (@($readback.PSObject.Properties.Name | Sort-Object) -join ',') (@('schemaVersion','sourceCommit','package','versionName','versionCode','abis','testCandidate','nativeReused','sourceProvenance','apkSha256','embeddedDbSha256','certificateSha256','publicKeySha256','builtAtUtc' | Sort-Object) -join ',')
  Expect-Failure 'refuse existing artifact' { Publish-LocalBuildArtifact $syntheticApk $target $info } 'already exists'
  Assert-Equal (Get-FileHash -LiteralPath $target -Algorithm SHA256).Hash.ToLowerInvariant() $apkHash
  $target2=Join-Path $directory 'race.apk'
  Expect-Failure 'dirty while staging' { Publish-LocalBuildArtifact $syntheticApk $target2 $info -BeforePublish { Set-Content -LiteralPath $tracked -Value 'race edit'; [void](Get-CleanSourceCommit $repository $next) } } 'worktree is dirty'
  Invoke-TestGit @('restore','--','source.txt') | Out-Null
  Assert-Equal (Test-Path -LiteralPath $target2) $false
  Assert-Equal (Test-Path -LiteralPath ($target2+'.sha256')) $false
  Assert-Equal (Test-Path -LiteralPath ($target2+'.build-info.json')) $false
  Assert-Equal @(Get-ChildItem -LiteralPath $directory -File -Filter '*.partial').Count 0
  $target3=Join-Path $directory 'sidecar-conflict.apk'
  Set-Content -LiteralPath ($target3+'.build-info.json') -Value 'keep'
  Expect-Failure 'existing sidecar only' { Publish-LocalBuildArtifact $syntheticApk $target3 $info } 'already exists'
  Assert-Equal ((Get-Content -LiteralPath ($target3+'.build-info.json') -Raw).Trim()) 'keep'
  Assert-Equal (Test-Path -LiteralPath $target3) $false
  $target4=Join-Path $directory 'invalid-hash.apk'
  $invalid = $info.PSObject.Copy(); $invalid.apkSha256 = 'd'*64
  Expect-Failure 'copy hash mismatch' { Publish-LocalBuildArtifact $syntheticApk $target4 $invalid } 'hash mismatch'
  Assert-Equal (Test-Path -LiteralPath $target4) $false
  Assert-Equal @(Get-ChildItem -LiteralPath $directory -File -Filter '*.partial').Count 0
  Write-Output "Android build provenance: $tests checks passed (temporary synthetic Git repo and artifact only)."
} finally {
  # Delete only our unique temporary test directory, not a calculated external tree.
  $checked = [IO.Path]::GetFullPath((Resolve-Path -LiteralPath $directory).Path)
  $parent = [IO.Path]::GetFullPath((Split-Path -Parent $checked)).TrimEnd([IO.Path]::DirectorySeparatorChar)
  if ($parent -ine $tempRoot.TrimEnd([IO.Path]::DirectorySeparatorChar) -or (Split-Path -Leaf $checked) -notmatch '^guanshi-provenance-test-[0-9a-f]{32}$') { throw 'Refusing unexpected synthetic test cleanup target' }
  Remove-Item -LiteralPath $checked -Recurse -Force
}

