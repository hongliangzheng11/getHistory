param(
  [string]$RuntimeRoot = 'G:\.history-app-runtime',
  [string]$JavaHome = 'F:\jdk_main\jdk17',
  [string]$PreviousApk = '',
  [string]$Architectures = 'armeabi-v7a,arm64-v8a,x86,x86_64',
  [switch]$ReuseNative,
  [switch]$TestCandidate,
  [string]$VerifyApk = ''
)
$ErrorActionPreference = 'Stop'
$project = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
. (Join-Path $PSScriptRoot 'android-release-policy.ps1')
. (Join-Path $PSScriptRoot 'android-build-provenance.ps1')
Push-Location $project
try {
  # Read-only verification of existing APKs intentionally permits a dirty checkout.
  if (!$VerifyApk) {
    Assert-BuildNativeMode -TestCandidate:$TestCandidate -ReuseNative:$ReuseNative
    $sourceCommit = Get-CleanSourceCommit $project
    Write-Output "Source commit: $sourceCommit"
  }
  $config = (Get-Content -LiteralPath 'app.json' -Raw | ConvertFrom-Json).expo
  Assert-AndroidReleaseConfig $config
  $version = $config.version
  $abis = @(Normalize-AndroidAbis ($Architectures -split ','))
  if (!$TestCandidate) { Assert-AndroidAbis $abis $script:FormalAndroidAbis }
  $env:JAVA_HOME = $JavaHome
  $env:Path = "$JavaHome\bin;$env:Path"
  $env:ANDROID_HOME = Join-Path $RuntimeRoot 'android-sdk'
  $env:ANDROID_SDK_ROOT = $env:ANDROID_HOME
  $env:ANDROID_USER_HOME = Join-Path $RuntimeRoot 'android-user'
  $env:GRADLE_USER_HOME = Join-Path $RuntimeRoot 'gradle'
  $env:EXPO_HOME = Join-Path $RuntimeRoot 'expo-home'
  $env:npm_config_cache = Join-Path $RuntimeRoot 'npm-cache'
  $env:TEMP = Join-Path $RuntimeRoot 'tmp'
  $env:TMP = $env:TEMP
  $env:CI = '1'
  $env:EXPO_OFFLINE = '1'
  $env:CMAKE_BUILD_PARALLEL_LEVEL = '4'
  $tools = Join-Path $env:ANDROID_HOME 'build-tools\37.0.0'
  $signer = Join-Path $tools 'apksigner.bat'
  $aapt = Join-Path $tools 'aapt.exe'

  function Get-ApkMetadata([string]$Path) {
    $resolved = (Resolve-Path -LiteralPath $Path).Path
    $signature = & $signer verify --verbose --print-certs $resolved
    if ($LASTEXITCODE) { throw 'APK signature verification failed' }
    $certificate = Read-ApkCertificate $signature
    $badging = & $aapt dump badging $resolved
    if ($LASTEXITCODE) { throw 'APK badging read failed' }
    $metadata = Read-ApkBadging $badging
    $metadata | Add-Member -NotePropertyName Certificate -NotePropertyValue $certificate
    $metadata | Add-Member -NotePropertyName PublicKey -NotePropertyValue (Read-ApkPublicKey $signature)
    $metadata | Add-Member -NotePropertyName Path -NotePropertyValue $resolved
    return $metadata
  }

  # Discover only generic formal release filenames under the formal directory.
  # Runtime/test APKs, emulator-only candidates and filename version sorting are excluded.
  $releaseDir = Join-Path $project 'release'
  $local = @()
  if (Test-Path -LiteralPath $releaseDir) {
    foreach ($file in Get-ChildItem -LiteralPath $releaseDir -File -Filter 'guanshi-*-android.apk') {
      if ($file.Name -notmatch '^guanshi-(\d+\.\d+\.\d+(?:[-+][A-Za-z0-9.-]+)?)-android\.apk$') { continue }
      $namedVersion = $Matches[1]
      $row = Get-ApkMetadata $file.FullName
      if ($row.Package -cne $config.android.package -or $row.VersionName -cne $namedVersion) { throw 'Formal release filename/package metadata mismatch' }
      Assert-AndroidAbis $row.Abis $script:FormalAndroidAbis
      $local += $row
    }
  }
  $latest = $local | Sort-Object VersionCode -Descending | Select-Object -First 1
  if ($latest -and @($local | Where-Object { $_.Certificate -cne $latest.Certificate }).Count) { throw 'Conflicting signing certificates in formal release history' }
  if ($PreviousApk) { $baseline = Get-ApkMetadata $PreviousApk }
  elseif ($latest) { $baseline = $latest }
  else { throw 'No validated local formal release found; supply -PreviousApk with the latest signed formal release' }
  Assert-ReleaseBaseline $latest $baseline $config -TestCandidate:$TestCandidate
  Write-Output "Baseline: $(Split-Path $baseline.Path -Leaf) (versionCode $($baseline.VersionCode)); latest local formal: $(if($latest){$latest.VersionCode}else{'none'})"
  if (!$PreviousApk) { Write-Output 'Local history only: when a newer release exists elsewhere, provide its verified APK using -PreviousApk.' }

  function Confirm-Artifact([string]$Path) {
    $metadata = Get-ApkMetadata $Path
    $manifest = (& $aapt dump xmltree $metadata.Path AndroidManifest.xml) -join "`n"
    if ($LASTEXITCODE) { throw 'APK manifest read failed' }
    Assert-ApkReleasePolicy $metadata $config $baseline.Certificate $abis $manifest
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    $sourceDb = Get-Item -LiteralPath (Join-Path $project 'assets\library.db')
    $expectedHash = (Get-FileHash -LiteralPath $sourceDb.FullName -Algorithm SHA256).Hash
    $archive = [IO.Compression.ZipFile]::OpenRead($metadata.Path)
    try {
      $database = $archive.Entries | Where-Object { $_.Length -eq $sourceDb.Length } | Where-Object {
        $stream = $_.Open()
        try { (Get-FileHash -InputStream $stream -Algorithm SHA256).Hash -eq $expectedHash } finally { $stream.Dispose() }
      } | Select-Object -First 1
      if (!$database -or !($archive.Entries | Where-Object FullName -Match 'index.android.bundle$')) { throw 'APK lacks embedded database or JavaScript bundle' }
      $zipAbis = @($archive.Entries | ForEach-Object { if ($_.FullName -match '^lib/([^/]+)/[^/]+\.so$') { $Matches[1] } } | Sort-Object -Unique)
      Assert-AndroidAbis $zipAbis $abis
      Write-Host ('Verified embedded database: ' + $database.FullName + ' SHA256=' + $expectedHash)
    } finally { $archive.Dispose() }
    $apkHash = (Get-FileHash -LiteralPath $metadata.Path -Algorithm SHA256).Hash.ToLowerInvariant()
    Write-Host "Verified APK: $($metadata.Path)"
    Write-Host "Certificate SHA256: $($metadata.Certificate)"
    Write-Host "Public key SHA256: $($metadata.PublicKey)"
    Write-Host "APK SHA256: $apkHash"
    Write-Host "ABI: $($metadata.Abis -join ','); predictive Back=false; automatic backup=false"
    return [pscustomobject]@{
      Metadata = $metadata
      ApkSha256 = $apkHash
      EmbeddedDbSha256 = $expectedHash.ToLowerInvariant()
    }
  }

  # Verification-only never accesses signing password, rebuilds, or copies any APK.
  if ($VerifyApk) { [void](Confirm-Artifact $VerifyApk); return }
  if (!$TestCandidate -and !$PreviousApk) { throw 'Formal build requires -PreviousApk identifying the latest distributed signed APK; auto-discovery is for local verification only.' }
  & (Join-Path $PSScriptRoot 'check-android-release-policy.ps1')
  & (Join-Path $PSScriptRoot 'check-build-provenance.ps1')

  if (!$TestCandidate) {
    $target = Join-Path $releaseDir "guanshi-$version-android.apk"
    if (Test-Path -LiteralPath $target) { throw 'Formal release already exists; increment versionCode/versionName, never overwrite' }
  } else {
    $candidateDir = Join-Path $RuntimeRoot 'candidates'
    $stamp = (Get-Date).ToString('yyyyMMdd-HHmmssfff')
    $target = Join-Path $candidateDir "guanshi-$version-test-$($abis -join '_')-$stamp.apk"
  }
  Assert-BuildOutputVacant $target
  function Confirm-GeneratedNative {
    $generated = Get-Content -LiteralPath (Join-Path $project 'android\app\build.gradle') -Raw
    $manifest = [xml](Get-Content -LiteralPath (Join-Path $project 'android\app\src\main\AndroidManifest.xml') -Raw)
    Assert-GeneratedAndroidPolicy $generated $manifest $config
  }

  # Fail stale reuse before expensive database reconstruction/assembly.
  if ($ReuseNative) { Confirm-GeneratedNative }
  & npm run verify
  if ($LASTEXITCODE) { throw 'Data verification failed' }
  [void](Get-CleanSourceCommit $project $sourceCommit)
  if (!$ReuseNative) {
    $originalPackageJson = [IO.File]::ReadAllText((Join-Path $project 'package.json'))
    try {
      & npx expo prebuild --platform android --no-install
      if ($LASTEXITCODE) { throw 'Expo prebuild failed' }
    } finally {
      [IO.File]::WriteAllText((Join-Path $project 'package.json'), $originalPackageJson)
    }
    Confirm-GeneratedNative
  }
  [void](Get-CleanSourceCommit $project $sourceCommit)
  $env:GUANSHI_RELEASE_KEYSTORE = Join-Path $RuntimeRoot 'release-signing\guanshi-release.p12'
  $env:GUANSHI_RELEASE_ALIAS = 'guanshi'
  $encryptedPassword = Join-Path $RuntimeRoot 'release-signing\guanshi-release.password.dpapi'
  if (!(Test-Path -LiteralPath $env:GUANSHI_RELEASE_KEYSTORE)) { throw 'Missing project release key' }
  $env:GUANSHI_SIGNING_PASSWORD = [Net.NetworkCredential]::new('', (Get-Content -LiteralPath $encryptedPassword | ConvertTo-SecureString)).Password

  Push-Location (Join-Path $project 'android')
  try {
    & .\gradlew.bat :app:assembleRelease --console=plain --no-daemon --max-workers=4 '-Dorg.gradle.jvmargs=-Xmx4096m -XX:MaxMetaspaceSize=1024m' "-PreactNativeArchitectures=$($abis -join ',')"
    if ($LASTEXITCODE) { throw 'Android release build failed' }
  } finally { Pop-Location }
  $apk = Join-Path $project 'android\app\build\outputs\apk\release\app-release.apk'
  [void](Get-CleanSourceCommit $project $sourceCommit)
  $verified = Confirm-Artifact $apk
  $info = New-AndroidBuildInfo $sourceCommit $verified.Metadata $verified.ApkSha256 $verified.EmbeddedDbSha256 -TestCandidate:$TestCandidate -ReuseNative:$ReuseNative
  Publish-LocalBuildArtifact $apk $target $info -BeforePublish { [void](Get-CleanSourceCommit $project $sourceCommit) }
  $hash = $info.apkSha256
  Write-Output "Build provenance: $target.build-info.json"
  if ($TestCandidate) { Write-Output "Verified TEST candidate (not a formal release): $target" }
  else { Write-Output "Verified local formal release: $target" }
  Write-Output "APK SHA256: $hash"
} finally {
  Remove-Item Env:GUANSHI_SIGNING_PASSWORD,Env:GUANSHI_RELEASE_KEYSTORE,Env:GUANSHI_RELEASE_ALIAS -ErrorAction SilentlyContinue
  Pop-Location
}
