# Builds a signed Sayro Windows NSIS installer and generates latest.json for GitHub Releases.
# Usage: .\scripts\build-release.ps1 [-Notes "Release notes text"]
param(
    [string]$Notes = "Sayro update for Windows (x64)."
)

$ErrorActionPreference = "Stop"
$RepoRoot = Split-Path -Parent $PSScriptRoot
$ConfPath = Join-Path $RepoRoot "src-tauri\tauri.conf.json"
$Conf = Get-Content $ConfPath -Raw | ConvertFrom-Json
$Version = $Conf.version
$KeyPath = if ($env:TAURI_SIGNING_KEY_PATH) { $env:TAURI_SIGNING_KEY_PATH } else { "$env:USERPROFILE\.tauri\sayro.key" }

if (-not (Test-Path $KeyPath)) {
    throw "Signing key not found at $KeyPath. Set TAURI_SIGNING_KEY_PATH or keep your Sayro private key at that path."
}

$env:TAURI_SIGNING_PRIVATE_KEY = Get-Content $KeyPath -Raw
$env:TAURI_SIGNING_PRIVATE_KEY_PASSWORD = ""

# Refresh PATH and VULKAN_SDK
$env:Path = "$([Environment]::GetEnvironmentVariable('Path', 'Machine'));$([Environment]::GetEnvironmentVariable('Path', 'User'))"
if (-not $env:VULKAN_SDK) {
    $env:VULKAN_SDK = [Environment]::GetEnvironmentVariable("VULKAN_SDK", "Machine")
}

# Stage MSVC C++ runtime DLLs so installers run on clean Windows machines
# without requiring the user to pre-install VC++ 2015-2022 Redistributable.
if (-not $env:HANDY_VC_REDIST_DIRS) {
    $VsWhere = "${env:ProgramFiles(x86)}\Microsoft Visual Studio\Installer\vswhere.exe"
    if (Test-Path $VsWhere) {
        $VsPath = & $VsWhere -latest -products * -requires Microsoft.VisualStudio.Component.VC.Tools.x86.x64 -property installationPath | Select-Object -First 1
        if ($VsPath) {
            $RedistRoot = Join-Path $VsPath "VC\Redist\MSVC"
            if (Test-Path $RedistRoot) {
                $LatestVer = Get-ChildItem $RedistRoot -Directory | Where-Object { $_.Name -match '^\d+\.' } | Sort-Object Name -Descending | Select-Object -First 1
                if ($LatestVer) {
                    $Dirs = @(
                        (Join-Path $LatestVer.FullName "x64\Microsoft.VC143.CRT"),
                        (Join-Path $LatestVer.FullName "x64\Microsoft.VC143.OpenMP"),
                        (Join-Path $LatestVer.FullName "x64\Microsoft.VC145.CRT"),
                        (Join-Path $LatestVer.FullName "x64\Microsoft.VC145.OpenMP")
                    ) | Where-Object { Test-Path $_ }
                    if ($Dirs.Count -gt 0) {
                        $env:HANDY_VC_REDIST_DIRS = ($Dirs -join ";")
                        Write-Host "Using HANDY_VC_REDIST_DIRS: $env:HANDY_VC_REDIST_DIRS"
                    }
                }
            }
        }
    }
}

# Build signed NSIS installer without CI-only Azure Trusted Signing
$Override = "$env:TEMP\tauri-no-azure-sign.json"
'{"bundle":{"windows":{"signCommand":null}}}' | Set-Content -Path $Override -Encoding ASCII

Push-Location $RepoRoot
try {
    & node "$RepoRoot\node_modules\@tauri-apps\cli\tauri.js" build --bundles nsis --config $Override
} finally {
    Pop-Location
    Remove-Item $Override -ErrorAction SilentlyContinue
}

# Sanity-check MSVC runtime DLLs were staged for clean-machine compatibility
$ReleaseDir = Join-Path $RepoRoot "src-tauri\target\release"
foreach ($dll in @("msvcp140.dll", "vcruntime140.dll", "vcruntime140_1.dll")) {
    if (-not (Test-Path (Join-Path $ReleaseDir $dll)) -and -not (Test-Path (Join-Path $RepoRoot "src-tauri\transcribe-libs\$dll"))) {
        Write-Warning "Missing $dll in build output - installer may fail on clean Windows PCs without VC++ Redistributable."
    }
}

$NsisDir = Join-Path $RepoRoot "src-tauri\target\release\bundle\nsis"
$ExeName = "Sayro_${Version}_x64-setup.exe"
$ExePath = Join-Path $NsisDir $ExeName
$SigPath = "$ExePath.sig"

if (-not (Test-Path $ExePath) -or -not (Test-Path $SigPath)) {
    throw "Expected installer or signature missing: $ExePath / $SigPath"
}

$Signature = (Get-Content $SigPath -Raw).Trim()
$DownloadUrl = "https://github.com/shubham-hub9084/Sayro/releases/download/v${Version}/${ExeName}"
$PubDate = (Get-Date).ToUniversalTime().ToString("yyyy-MM-ddTHH:mm:ssZ")

$LatestJson = [ordered]@{
    version = $Version
    notes = $Notes
    pub_date = $PubDate
    platforms = [ordered]@{
        "windows-x86_64" = [ordered]@{
            signature = $Signature
            url = $DownloadUrl
        }
    }
}

$LatestPath = Join-Path $NsisDir "latest.json"
$JsonText = $LatestJson | ConvertTo-Json -Depth 6
[System.IO.File]::WriteAllText($LatestPath, $JsonText, (New-Object System.Text.UTF8Encoding $false))

Write-Host ""
Write-Host "Release artifacts ready in: $NsisDir" -ForegroundColor Green
Write-Host "Upload BOTH files to GitHub Release tag v${Version}:"
Write-Host "  1. $ExeName"
Write-Host "  2. latest.json"
