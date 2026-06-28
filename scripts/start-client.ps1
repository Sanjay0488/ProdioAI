$ErrorActionPreference = "Stop"

$root = Resolve-Path -LiteralPath (Join-Path $PSScriptRoot "..")
$logDir = Join-Path $root "runtime-data\logs"
New-Item -ItemType Directory -Force -Path $logDir | Out-Null

function Start-ProdioProcess {
  param(
    [Parameter(Mandatory = $true)][string]$Name,
    [Parameter(Mandatory = $true)][string]$Command,
    [Parameter(Mandatory = $true)][string]$LogFile
  )

  $script = "Set-Location '$root'; $Command *> '$LogFile'"
  Start-Process powershell -ArgumentList "-NoExit", "-Command", $script -WindowStyle Hidden | Out-Null
  Write-Host "Started $Name"
}

Start-ProdioProcess -Name "API" -Command "npm run dev:api" -LogFile (Join-Path $logDir "api.log")
Start-ProdioProcess -Name "Admin Web" -Command "npm run dev:admin" -LogFile (Join-Path $logDir "admin-web.log")
Start-ProdioProcess -Name "AI Service" -Command "npm run dev:ai" -LogFile (Join-Path $logDir "ai-service.log")

Write-Host ""
Write-Host "Prodio AI is starting. Wait 20-40 seconds, then open:"
Write-Host "Factory Dashboard: http://localhost:4200/?v=client"
Write-Host "Admin Panel:       http://localhost:4200/?view=admin&v=client"
Write-Host "API Health:        http://localhost:3000/api/health"
Write-Host "AI Health:         http://localhost:8000/health"
Write-Host ""
Write-Host "Run npm run health:client to verify services."
