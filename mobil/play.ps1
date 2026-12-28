# Windows. Never expose signing material to npm, Gradle or command line parameters.
param([switch]$IlkAnahtar, [string]$Yedek)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Security
$tools = Join-Path $env:LOCALAPPDATA 'OtukenBuild'
$keys = Join-Path $env:LOCALAPPDATA 'OtukenSigning'
$store = Join-Path $keys 'upload.p12'
$pass = Join-Path $keys 'upload.dpapi'
$bundletool = Join-Path $tools 'bundletool-all-1.18.3.jar'
$version = (Get-Content -LiteralPath "$PSScriptRoot/package.json" -Raw | ConvertFrom-Json).version
$out = Join-Path $PSScriptRoot 'cikti/play'
$base = "Otuken-Yolu-$version"
if (Test-Path "$tools/jdk/bin/java.exe") { $env:JAVA_HOME = "$tools/jdk" }
if (!$env:ANDROID_HOME) { $env:ANDROID_HOME = "$tools/sdk" }
$bin = Join-Path $env:JAVA_HOME 'bin'
function Assert-ToolSuccess([string]$step) {
    if ($LASTEXITCODE -ne 0) { throw "$step failed ($LASTEXITCODE)" }
}
if ($IlkAnahtar -and ((Test-Path $store) -or (Test-Path $pass) -or $Yedek)) { throw 'Existing key or backup mode. Do not replace an upload key.' }
if (!$IlkAnahtar -and (!(Test-Path $store) -or !(Test-Path $pass))) { throw 'Restore your upload key first. New projects only: -IlkAnahtar' }
if (!$Yedek) {
    if ((Get-FileHash -LiteralPath $bundletool).Hash -ne 'a099cfa1543f55593bc2ed16a70a7c67fe54b1747bb7301f37fdfd6d91028e29') { throw 'Check bundletool 1.18.3' }
    Push-Location $PSScriptRoot
    try {
        npm.cmd run sync
        Assert-ToolSuccess 'Capacitor sync'
        npm.cmd test
        Assert-ToolSuccess 'Mobile tests'
        Set-Location android
        .\gradlew.bat --max-workers=3 :app:lintRelease :app:bundleRelease
        Assert-ToolSuccess 'Release build'
    } finally { Pop-Location }
    $unsigned = "$PSScriptRoot/android/app/build/outputs/bundle/release/app-release.aab"
    & "$bin/java.exe" -jar $bundletool validate "--bundle=$unsigned"
    Assert-ToolSuccess 'Bundle validation'
    $xml = & "$bin/java.exe" -jar $bundletool dump manifest "--bundle=$unsigned" --module=base
    Assert-ToolSuccess 'Manifest'
    [xml]$manifest = $xml -join [Environment]::NewLine
    $app = $manifest.manifest
    if ($app.package -ne 'com.eneskaramanoglu.otukenyolu' -or $app.versionName -ne $version -or
        $app.application.debuggable -eq 'true' -or $app.application.usesCleartextTraffic -ne 'false' -or
        [int]$app.'uses-sdk'.targetSdkVersion -lt 37) { throw 'Unexpected Play manifest' }
    [void][IO.Directory]::CreateDirectory($out)
}
$scope = [Security.Cryptography.DataProtectionScope]::CurrentUser
if ($IlkAnahtar) {
    [void][IO.Directory]::CreateDirectory($keys)
    $bytes = New-Object byte[] 32
    $rng = [Security.Cryptography.RandomNumberGenerator]::Create()
    $rng.GetBytes($bytes)
    $rng.Dispose()
    $file = [IO.File]::Open($pass, 'CreateNew', 'Write')
    try {
        $protected = [Security.Cryptography.ProtectedData]::Protect($bytes, $null, $scope)
        $file.Write($protected, 0, $protected.Length)
    } finally { $file.Dispose(); [Array]::Clear($bytes,0,$bytes.Length) }
}
try {
    $env:OTUKEN_STORE_PASS = [Convert]::ToBase64String([Security.Cryptography.ProtectedData]::Unprotect([IO.File]::ReadAllBytes($pass),$null,$scope))
    if ($IlkAnahtar) {
        & "$bin/keytool.exe" -genkeypair -alias upload -keystore $store -storetype PKCS12 -storepass:env OTUKEN_STORE_PASS -keyalg RSA -keysize 3072 -validity 10000 -dname 'CN=Otuken Yolu Upload'
        Assert-ToolSuccess 'New upload key'
    }
    if ($Yedek) {
        if ((Test-Path -LiteralPath $Yedek) -or ![IO.Path]::IsPathRooted($Yedek)) { throw 'Use a new absolute backup path outside the project' }
        & "$bin/keytool.exe" -importkeystore -srckeystore $store -srcstorepass:env OTUKEN_STORE_PASS -srcalias upload -destkeystore $Yedek -deststoretype PKCS12
        Assert-ToolSuccess 'Encrypted backup'
        return
    }
    & "$bin/keytool.exe" -exportcert -rfc -keystore $store -storepass:env OTUKEN_STORE_PASS -alias upload -file "$out/upload.pem"
    Assert-ToolSuccess 'Public certificate'
    & "$bin/jarsigner.exe" -keystore $store -storepass:env OTUKEN_STORE_PASS -signedjar "$out/$base.aab" $unsigned upload
    Assert-ToolSuccess 'AAB signature'
    & "$bin/jarsigner.exe" -verify -strict -keystore $store -storepass:env OTUKEN_STORE_PASS "$out/$base.aab" upload
    Assert-ToolSuccess 'Verify signed AAB'
} finally { Remove-Item Env:OTUKEN_STORE_PASS -ErrorAction SilentlyContinue }
$hash = (Get-FileHash "$out/$base.aab").Hash.ToLowerInvariant()
Set-Content -LiteralPath "$out/$base.aab.sha256" -Value "$hash  $base.aab" -Encoding ASCII
Copy-Item -LiteralPath "$PSScriptRoot/android/app/build/outputs/mapping/release/mapping.txt" -Destination "$out/$base-mapping.txt"
Write-Output "$out/$base.aab"
