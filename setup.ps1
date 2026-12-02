# One-time setup of the automation kit on a Windows PC.
# Run it from the kit's folder, in a normal PowerShell 7 window (not as administrator):
#
#     pwsh -ExecutionPolicy Bypass -File .\setup.ps1
#
# Windows PowerShell 5.1 runs it too.
#
# It checks Node.js and Git, installs the kit's packages and its browser, and makes your .env.
# It is safe to run again.

$ErrorActionPreference = 'Stop'
Set-Location -Path $PSScriptRoot

function Test-Tool([string]$Name) {
    return [bool](Get-Command $Name -ErrorAction SilentlyContinue)
}

Write-Host ''
Write-Host '1/4  Checking Node.js and Git' -ForegroundColor Cyan
$missing = @()
if (-not (Test-Tool 'node')) { $missing += 'winget install OpenJS.NodeJS.LTS' }
if (-not (Test-Tool 'git'))  { $missing += 'winget install Git.Git' }
if ($missing.Count -gt 0) {
    Write-Host 'Something is missing. Paste this line and press Enter:' -ForegroundColor Yellow
    $missing | ForEach-Object { Write-Host "    $_" }
    Write-Host 'Then close PowerShell, open it again, and paste these two lines:' -ForegroundColor Yellow
    Write-Host "    cd $PSScriptRoot"
    Write-Host '    pwsh -ExecutionPolicy Bypass -File .\setup.ps1'
    exit 1
}
$nodeMajor = [int]((node --version) -replace '^v(\d+)\..*$', '$1')
if ($nodeMajor -lt 20) {
    Write-Host "Node.js $(node --version) is too old; the kit needs version 20 or newer. Paste this line and press Enter:" -ForegroundColor Yellow
    Write-Host '    winget upgrade OpenJS.NodeJS.LTS'
    Write-Host 'Then close PowerShell, open it again, and paste these two lines:' -ForegroundColor Yellow
    Write-Host "    cd $PSScriptRoot"
    Write-Host '    pwsh -ExecutionPolicy Bypass -File .\setup.ps1'
    exit 1
}
Write-Host "     Node.js $(node --version), $(git --version)"

Write-Host ''
Write-Host '2/4  Installing the kit''s packages (a minute or two)' -ForegroundColor Cyan
npm ci
if ($LASTEXITCODE -ne 0) { Write-Host 'npm ci failed. Read the lines above.' -ForegroundColor Red; exit 1 }

Write-Host ''
Write-Host '3/4  Installing the browser the flows use (a few minutes the first time)' -ForegroundColor Cyan
npx playwright install chromium
if ($LASTEXITCODE -ne 0) { Write-Host 'The browser did not install. Read the lines above.' -ForegroundColor Red; exit 1 }

Write-Host ''
Write-Host '4/4  Your settings file' -ForegroundColor Cyan
if (Test-Path '.env') {
    Write-Host '     .env is already there; left as it is.'
} else {
    Copy-Item '.env.example' '.env'
    Write-Host '     Made .env from .env.example. Notepad opens it now:'
    Write-Host '     write your store name after ML_STORE= and your first name after ML_NAME=, save, close.'
    Start-Process notepad.exe -ArgumentList '.env' -Wait
}

Write-Host ''
Write-Host 'Checking the setup' -ForegroundColor Cyan
npm run --silent check
if ($LASTEXITCODE -ne 0) { exit 1 }

Write-Host ''
Write-Host 'Ready. Try the safe first run, which places no order:' -ForegroundColor Green
Write-Host '    npm run look'
Write-Host 'Then start Claude Code in this folder (type: claude) and talk to it. README.md has ideas.'
