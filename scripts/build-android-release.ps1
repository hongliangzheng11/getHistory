param(
  [string]$RuntimeRoot = 'G:\.history-app-runtime',
  [string]$JavaHome = 'F:\jdk_main\jdk17',
  [string]$PreviousApk = '',
  [string]$Architectures = 'armeabi-v7a,arm64-v8a,x86,x86_64',
  [switch]$ReuseNative
)
$ErrorActionPreference = 'Stop'
$project = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
Push-Location $project
try {
  $config = (Get-Content -LiteralPath 'app.json' -Raw | ConvertFrom-Json).expo
  $version = $config.version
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
  $env:GUANSHI_RELEASE_KEYSTORE = Join-Path $RuntimeRoot 'release-signing\guanshi-release.p12'
  $env:GUANSHI_RELEASE_ALIAS = 'guanshi'
  $encryptedPassword = Join-Path $RuntimeRoot 'release-signing\guanshi-release.password.dpapi'
  $env:GUANSHI_SIGNING_PASSWORD = [Net.NetworkCredential]::new('', (Get-Content -LiteralPath $encryptedPassword | ConvertTo-SecureString)).Password
  if (!(Test-Path -LiteralPath $env:GUANSHI_RELEASE_KEYSTORE)) { throw 'Missing project release key' }
  $tools = Join-Path $env:ANDROID_HOME 'build-tools\37.0.0'
  $signer = Join-Path $tools 'apksigner.bat'
  $aapt = Join-Path $tools 'aapt.exe'
  function Get-Certificate([string]$apk) {
    $output = & $signer verify --verbose --print-certs $apk
    if ($LASTEXITCODE) { throw 'APK signature verification failed' }
    if (($output -join "`n") -match 'CN=Android Debug') { throw 'Debug certificate cannot be distributed' }
    $line = $output | Where-Object { $_ -match 'certificate SHA-256 digest: ' } | Select-Object -First 1
    if (!$line) { throw 'APK signer digest not found' }
    return ($line -replace '^.*certificate SHA-256 digest:\s*','').Trim().ToLower()
  }
  if (!$PreviousApk) { $PreviousApk = Join-Path $project 'release\guanshi-0.9.0-android.apk' }
  $previousCertificate = Get-Certificate $PreviousApk
  $oldPackage = (& $aapt dump badging $PreviousApk | Select-String "^package:" | Select-Object -First 1).Line
  if ($oldPackage -notmatch "versionCode='(\d+)'") { throw 'Previous APK version not found' }
  if ([int]$config.android.versionCode -le [int]$Matches[1]) { throw 'New versionCode must exceed the previous release' }
  & npm run verify
  if ($LASTEXITCODE) { throw 'Data verification failed' }
  if ($ReuseNative) {
    $generated = Get-Content -LiteralPath (Join-Path $project 'android\app\build.gradle') -Raw
    if ($generated -notmatch "versionCode $($config.android.versionCode)\b" -or $generated -notmatch ('versionName "' + [regex]::Escape($version) + '"') -or $generated -notmatch 'signingConfig signingConfigs.release') {
      throw 'Generated native configuration differs from the release configuration; rebuild without ReuseNative'
    }
  } else {
    $originalPackageJson = [IO.File]::ReadAllText((Join-Path $project 'package.json'))
    try {
      & npx expo prebuild --platform android --no-install
      if ($LASTEXITCODE) { throw 'Expo prebuild failed' }
    } finally {
      [IO.File]::WriteAllText((Join-Path $project 'package.json'), $originalPackageJson)
    }
  }
  Push-Location (Join-Path $project 'android')
  try {
    & .\gradlew.bat :app:assembleRelease --console=plain --no-daemon --max-workers=4 '-Dorg.gradle.jvmargs=-Xmx4096m -XX:MaxMetaspaceSize=1024m' "-PreactNativeArchitectures=$Architectures"
    if ($LASTEXITCODE) { throw 'Android release build failed' }
  } finally { Pop-Location }
  $apk = Join-Path $project 'android\app\build\outputs\apk\release\app-release.apk'
  if ((Get-Certificate $apk) -ne $previousCertificate) { throw 'APK signer differs from previous release' }
  $badging = & $aapt dump badging $apk
  $packageLine = ($badging | Select-String '^package:' | Select-Object -First 1).Line
  if ($packageLine -notmatch "name='$([regex]::Escape($config.android.package))'" -or $packageLine -notmatch "versionCode='$($config.android.versionCode)'" -or $packageLine -notmatch "versionName='$([regex]::Escape($version))'") { throw 'APK package or version mismatch' }
  $manifest = (& $aapt dump xmltree $apk AndroidManifest.xml) -join "`n"
  if ($manifest -notmatch 'allowBackup[^\r\n]*0x0' -or $manifest -notmatch 'dataExtractionRules' -or $manifest -notmatch 'fullBackupContent') { throw 'APK backup policy missing' }
  if ($manifest -match 'android.permission.(SYSTEM_ALERT_WINDOW|READ_EXTERNAL_STORAGE|WRITE_EXTERNAL_STORAGE)') { throw 'APK includes blocked permissions' }
  Add-Type -AssemblyName System.IO.Compression.FileSystem
  $sourceDb = Get-Item -LiteralPath (Join-Path $project 'assets\library.db')
  $expectedHash = (Get-FileHash -LiteralPath $sourceDb.FullName -Algorithm SHA256).Hash
  $archive = [IO.Compression.ZipFile]::OpenRead($apk)
  try {
    $database = $archive.Entries | Where-Object { $_.Length -eq $sourceDb.Length } | Where-Object {
      $stream = $_.Open()
      try { (Get-FileHash -InputStream $stream -Algorithm SHA256).Hash -eq $expectedHash } finally { $stream.Dispose() }
    } | Select-Object -First 1
    if (!$database -or !($archive.Entries | Where-Object FullName -Match 'index.android.bundle$')) { throw 'APK lacks embedded database or JavaScript bundle' }
    Write-Output ('Verified embedded database: ' + $database.FullName + ' SHA256=' + $expectedHash)
  } finally { $archive.Dispose() }
  $out = Join-Path $project 'release'
  New-Item -ItemType Directory -Force -Path $out | Out-Null
  $target = Join-Path $out "guanshi-$version-android.apk"
  Copy-Item -LiteralPath $apk -Destination $target -Force
  $hash = (Get-FileHash -LiteralPath $target -Algorithm SHA256).Hash.ToLower()
  Set-Content -LiteralPath ($target + '.sha256') -Value "$hash  $(Split-Path $target -Leaf)"
  Write-Output "Verified release: $target"
  Write-Output "Certificate SHA256: $previousCertificate"
  Write-Output "APK SHA256: $hash"
} finally {
  Remove-Item Env:GUANSHI_SIGNING_PASSWORD,Env:GUANSHI_RELEASE_KEYSTORE,Env:GUANSHI_RELEASE_ALIAS -ErrorAction SilentlyContinue
  Pop-Location
}
