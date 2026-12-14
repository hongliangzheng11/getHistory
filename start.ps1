param(
  [ValidateSet('start', 'android', 'ios', 'web')]
  [string]$Target = 'start',
  [switch]$Clear
)

$runtime = 'G:\.history-app-runtime'
$env:TEMP = Join-Path $runtime 'tmp'
$env:TMP = Join-Path $runtime 'tmp'
$env:npm_config_cache = Join-Path $runtime 'npm-cache'
$env:EXPO_HOME = Join-Path $runtime 'expo-home'
New-Item -ItemType Directory -Force -Path $env:TEMP, $env:npm_config_cache, $env:EXPO_HOME | Out-Null

$expoArgs = @('expo', 'start')
if ($Target -ne 'start') {
  $expoArgs += "--$Target"
}
if ($Clear) {
  $expoArgs += '--clear'
}

& npx @expoArgs
exit $LASTEXITCODE
