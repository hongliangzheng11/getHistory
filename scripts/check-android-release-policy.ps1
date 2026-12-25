$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot 'android-release-policy.ps1')
$tests = 0
function Expect-Failure([string]$Name, [scriptblock]$Action, [string]$Message) {
  try { & $Action; throw "TEST DID NOT REJECT: $Name" }
  catch {
    if ($_.Exception.Message -notlike "*$Message*") { throw "Unexpected result for $($Name): $($_.Exception.Message)" }
    $script:tests++
  }
}
function Assert-Equal($Actual,$Expected) { if ($Actual -cne $Expected) { throw "Expected $Expected got $Actual" }; $script:tests++ }
$cert = 'a' * 64
$otherCert = 'b' * 64
$all = @('arm64-v8a','armeabi-v7a','x86','x86_64')
$config = [pscustomobject]@{version='0.15.0';android=[pscustomobject]@{package='app.visualshiji.mobile';versionCode=15;predictiveBackGestureEnabled=$false;allowBackup=$false}}
$latest = [pscustomobject]@{Package=$config.android.package;VersionCode=14;VersionName='0.14.0';Abis=$all;Certificate=$cert}
$older = [pscustomobject]@{Package=$config.android.package;VersionCode=12;VersionName='0.12.0';Abis=$all;Certificate=$cert}
$candidate = [pscustomobject]@{Package=$config.android.package;VersionCode=15;VersionName='0.15.0';Abis=$all;Certificate=$cert}
$testOnly = [pscustomobject]@{Package=$config.android.package;VersionCode=15;VersionName='0.15.0';Abis=@('x86_64');Certificate=$cert}
$manifest = @(
  '  A: android:allowBackup(0x01010280)=(type 0x12)0x0',
  '  A: android:fullBackupContent(0x010104eb)=@0x7f130001',
  '  A: android:dataExtractionRules(0x0101063e)=@0x7f130002',
  '  A: android:enableOnBackInvokedCallback(0x0101066c)=(type 0x12)0x0'
) -join [Environment]::NewLine
$gradle = 'versionCode 15 versionName "0.15.0" signingConfig signingConfigs.release'
$native = [xml]'<manifest xmlns:android="http://schemas.android.com/apk/res/android"><application android:allowBackup="false" android:enableOnBackInvokedCallback="false" android:dataExtractionRules="@xml/a" android:fullBackupContent="@xml/b"/></manifest>'
Assert-AndroidReleaseConfig $config
Assert-AndroidAbis ($all[3],$all[1],$all[0],$all[2]) $all
Assert-Equal (Read-ApkCertificate @('Number of signers: 1',"V2 Signer: certificate SHA-256 digest: $cert")) $cert
$metadata = Read-ApkBadging @("package: name='app.visualshiji.mobile' versionCode='15' versionName='0.15.0'", "native-code: 'x86_64'")
Assert-Equal $metadata.VersionCode 15
Assert-Equal $metadata.Abis[0] 'x86_64'
Assert-ReleaseBaseline $latest $latest $config
Assert-ApkReleasePolicy $candidate $config $cert $all $manifest
Assert-ApkReleasePolicy $testOnly $config $cert @('x86_64') $manifest
Assert-GeneratedAndroidPolicy $gradle $native $config
$tests += 6
Expect-Failure 'older explicit baseline' { Assert-ReleaseBaseline $latest $older $config } 'older than latest'
Expect-Failure 'same code formal' { Assert-ReleaseBaseline $candidate $candidate $config } 'versionCode must exceed'
Expect-Failure 'emulator only previous APK' { Assert-ReleaseBaseline $latest $testOnly $config } 'ABI mismatch'
Expect-Failure 'partial APK as formal' { Assert-ApkReleasePolicy $testOnly $config $cert $all $manifest } 'ABI mismatch'
Expect-Failure 'unsupported ABI' { Normalize-AndroidAbis @('mips') } 'Unsupported'
Expect-Failure 'different cert' { Assert-ApkReleasePolicy $candidate $config $otherCert $all $manifest } 'signer differs'
Expect-Failure 'wrong package' { $wrong=$candidate.PSObject.Copy();$wrong.Package='wrong.package';Assert-ApkReleasePolicy $wrong $config $cert $all $manifest } 'package or version mismatch'
Expect-Failure 'wrong version' { $wrong=$candidate.PSObject.Copy();$wrong.VersionCode=14;Assert-ApkReleasePolicy $wrong $config $cert $all $manifest } 'package or version mismatch'
Expect-Failure 'predictive enabled' { Assert-ApkReleasePolicy $candidate $config $cert $all ($manifest.Replace('enableOnBackInvokedCallback(0x0101066c)=(type 0x12)0x0','enableOnBackInvokedCallback(0x0101066c)=(type 0x12)0xffffffff')) } 'predictive Back'
Expect-Failure 'predictive missing' { Assert-ApkReleasePolicy $candidate $config $cert $all ($manifest -replace '(?m)^.*enableOnBackInvokedCallback.*$','') } 'predictive Back'
Expect-Failure 'backup enabled' { Assert-ApkReleasePolicy $candidate $config $cert $all ($manifest.Replace('allowBackup(0x01010280)=(type 0x12)0x0','allowBackup(0x01010280)=(type 0x12)0xffffffff')) } 'backup policy'
Expect-Failure 'blocked permission' { Assert-ApkReleasePolicy $candidate $config $cert $all ($manifest + [Environment]::NewLine + 'android.permission.WRITE_EXTERNAL_STORAGE') } 'blocked permissions'
Expect-Failure 'debug signing' { Read-ApkCertificate @('Number of signers: 1','CN=Android Debug',"V2 Signer: certificate SHA-256 digest: $cert") } 'Debug certificate'
Expect-Failure 'multisigner' { Read-ApkCertificate @('Number of signers: 2',"V2 Signer: certificate SHA-256 digest: $cert") } 'one signer'
Expect-Failure 'stale generated manifest' { $wrong=[xml]$native.OuterXml.Replace('enableOnBackInvokedCallback="false"','enableOnBackInvokedCallback="true"');Assert-GeneratedAndroidPolicy $gradle $wrong $config } 'manifest policy is stale'
Expect-Failure 'stale generated version' { Assert-GeneratedAndroidPolicy ($gradle.Replace('versionCode 15','versionCode 14')) $native $config } 'build configuration differs'
Expect-Failure 'invalid config predictive' { $wrong=$config.PSObject.Copy();$wrong.android=$config.android.PSObject.Copy();$wrong.android.predictiveBackGestureEnabled=$true;Assert-AndroidReleaseConfig $wrong } 'predictive back must'
Write-Output "Android release policy: $tests checks passed (synthetic metadata/manifest only)."
