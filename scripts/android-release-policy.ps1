# Shared, read-only release policy. All comparisons use APK metadata, not filenames.
$script:FormalAndroidAbis = @('arm64-v8a','armeabi-v7a','x86','x86_64')

function Normalize-AndroidAbis([string[]]$Values) {
  $result = @($Values | ForEach-Object { $_.Trim() } | Where-Object { $_ } | Sort-Object -Unique)
  if (!$result.Count -or @($result | Where-Object { $_ -cnotin $script:FormalAndroidAbis }).Count) {
    throw 'Unsupported or empty Android ABI selection'
  }
  return $result
}

function Assert-AndroidAbis([string[]]$Actual, [string[]]$Expected) {
  $actualSet = @(Normalize-AndroidAbis $Actual)
  $expectedSet = @(Normalize-AndroidAbis $Expected)
  if (($actualSet -join ',') -cne ($expectedSet -join ',')) {
    throw "APK ABI mismatch: expected $($expectedSet -join ',') got $($actualSet -join ',')"
  }
}

function Read-ApkBadging([string[]]$Lines) {
  $packageLine = @($Lines | Where-Object { $_ -match '^package:' })
  if ($packageLine.Count -ne 1 -or $packageLine[0] -notmatch "^package: name='([^']+)' versionCode='(\d+)' versionName='([^']+)'") {
    throw 'APK package, versionCode or versionName is missing'
  }
  $package = $Matches[1]; $code = [long]$Matches[2]; $version = $Matches[3]
  $nativeLine = @($Lines | Where-Object { $_ -match '^native-code:' })
  if ($nativeLine.Count -ne 1) { throw 'APK native-code declaration missing' }
  $abis = @([regex]::Matches($nativeLine[0], "'([^']+)'") | ForEach-Object { $_.Groups[1].Value })
  if (!$abis.Count) { throw 'APK contains no supported native code' }
  [pscustomobject]@{ Package = $package; VersionCode = $code; VersionName = $version; Abis = @(Normalize-AndroidAbis $abis) }
}

function Read-ApkCertificate([string[]]$Lines) {
  if (($Lines -join "`n") -match 'CN=Android Debug') { throw 'Debug certificate cannot be distributed' }
  if (($Lines -join "`n") -notmatch '(?m)^Number of signers:\s*1\s*$') { throw 'APK must have exactly one signer' }
  $digests = @($Lines | Where-Object { $_ -match 'certificate SHA-256 digest:' } |
    ForEach-Object { ($_ -replace '^.*certificate SHA-256 digest:\s*','').Trim().ToLowerInvariant() } | Sort-Object -Unique)
  if ($digests.Count -ne 1 -or $digests[0] -notmatch '^[0-9a-f]{64}$') { throw 'APK signer digest missing or inconsistent' }
  return $digests[0]
}

function Read-ApkPublicKey([string[]]$Lines) {
  $digests = @($Lines | Where-Object { $_ -match 'public key SHA-256 digest:' } |
    ForEach-Object { ($_ -replace '^.*public key SHA-256 digest:\s*','').Trim().ToLowerInvariant() } | Sort-Object -Unique)
  if ($digests.Count -ne 1 -or $digests[0] -notmatch '^[0-9a-f]{64}$') { throw 'APK public key digest missing or inconsistent' }
  return $digests[0]
}
function Assert-AndroidReleaseConfig($Config) {
  if (!$Config.version -or $Config.version -notmatch '^\d+\.\d+\.\d+(?:[-+][A-Za-z0-9.-]+)?$' -or
      !$Config.android.package -or $Config.android.versionCode -le 0) { throw 'Invalid Android release package/version configuration' }
  # The API 35 candidate reproduced system Back exit with predictive enabled.
  # Until a separately verified predictive implementation exists, fail closed.
  if ($Config.android.predictiveBackGestureEnabled -ne $false -or $null -eq $Config.android.predictiveBackGestureEnabled) {
    throw 'Android predictive back must be explicitly false for the verified legacy Back policy'
  }
  if ($Config.android.allowBackup -ne $false -or $null -eq $Config.android.allowBackup) { throw 'Android automatic backup must be explicitly disabled' }
}

function Assert-ReleaseBaseline($LatestLocal, $Selected, $Config, [switch]$TestCandidate) {
  if ($Selected.Package -cne $Config.android.package) { throw 'Previous APK package does not match app configuration' }
  Assert-AndroidAbis $Selected.Abis $script:FormalAndroidAbis
  if ($LatestLocal) {
    if ($Selected.VersionCode -lt $LatestLocal.VersionCode) { throw 'Previous APK is older than latest validated local formal release' }
    if ($Selected.Certificate -cne $LatestLocal.Certificate) { throw 'Previous APK signer differs from latest validated local formal release' }
  }
  if ($TestCandidate) {
    if ([long]$Config.android.versionCode -lt $Selected.VersionCode) { throw 'Test candidate versionCode is older than selected release baseline' }
  } elseif ([long]$Config.android.versionCode -le $Selected.VersionCode) { throw 'Formal versionCode must exceed latest release baseline' }
}

function Assert-ApkReleasePolicy($Metadata, $Config, [string]$Certificate, [string[]]$ExpectedAbis, [string]$Manifest) {
  if ($Metadata.Package -cne $Config.android.package -or
      $Metadata.VersionCode -ne [long]$Config.android.versionCode -or
      $Metadata.VersionName -cne $Config.version) { throw 'APK package or version mismatch' }
  if ($Metadata.Certificate -cne $Certificate) { throw 'APK signer differs from previous formal release' }
  Assert-AndroidAbis $Metadata.Abis $ExpectedAbis
  if ($Manifest -notmatch '(?m)^\s*A: android:allowBackup\([^\r\n]*\)=\(type 0x12\)0x0\s*$' -or
      $Manifest -notmatch 'android:dataExtractionRules' -or $Manifest -notmatch 'android:fullBackupContent') { throw 'APK backup policy missing' }
  if ($Manifest -notmatch '(?m)^\s*A: android:enableOnBackInvokedCallback\([^\r\n]*\)=\(type 0x12\)0x0\s*$') {
    throw 'APK predictive Back flag is absent or enabled; regenerate native project and retest'
  }
  if ($Manifest -match 'android\.permission\.(SYSTEM_ALERT_WINDOW|READ_EXTERNAL_STORAGE|WRITE_EXTERNAL_STORAGE)') { throw 'APK includes blocked permissions' }
}

function Assert-GeneratedAndroidPolicy([string]$Gradle, [xml]$Manifest, $Config) {
  if ($Gradle -notmatch "versionCode\s+$($Config.android.versionCode)\b" -or
      $Gradle -notmatch ('versionName\s+"' + [regex]::Escape($Config.version) + '"') -or
      $Gradle -notmatch 'signingConfig\s+signingConfigs\.release') {
    throw 'Generated native build configuration differs; regenerate before assembly'
  }
  $android = 'http://schemas.android.com/apk/res/android'
  $app = $Manifest.manifest.application
  if (!$app -or $app.GetAttribute('enableOnBackInvokedCallback',$android) -cne 'false' -or
      $app.GetAttribute('allowBackup',$android) -cne 'false' -or
      !$app.GetAttribute('dataExtractionRules',$android) -or !$app.GetAttribute('fullBackupContent',$android)) {
    throw 'Generated native manifest policy is stale; regenerate before assembly'
  }
}
