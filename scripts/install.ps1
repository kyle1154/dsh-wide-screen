# Install Wide screen with the DSH CLI.
# Usage: powershell -ExecutionPolicy Bypass -File scripts\install.ps1 <profile>
param(
  [string]$ProfileName = ""
)

$ErrorActionPreference = "Stop"
$Root = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path

if ($ProfileName -eq "") {
  Write-Host "Usage: powershell -ExecutionPolicy Bypass -File scripts\install.ps1 <profile>"
  Write-Host "  DSH Desktop: desktop"
  Write-Host "  dsh web:     web"
  Write-Host "Or use DeepSeek Harness -> Plugins -> Install third-party plugin."
  exit 2
}

$dsh = Get-Command dsh -ErrorAction SilentlyContinue
if (-not $dsh) {
  Write-Host "dsh CLI was not found on PATH."
  Write-Host "Open DeepSeek Harness -> Plugins -> Install third-party plugin and paste:"
  Write-Host "  $Root"
  exit 1
}

Write-Host "Installing $Root into profile '$ProfileName'..."
& dsh plugin --profile $ProfileName add $Root

if ($LASTEXITCODE -ne 0) {
  Write-Host "Install failed with exit code $LASTEXITCODE."
  exit $LASTEXITCODE
}
