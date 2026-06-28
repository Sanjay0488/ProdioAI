$ErrorActionPreference = "Stop"

try {
  Invoke-RestMethod -Uri "http://localhost:3000/api/factory/reset-demo-data" -Method Post | Out-Null
  Write-Host "Demo runtime data reset through API."
} catch {
  $root = Resolve-Path -LiteralPath (Join-Path $PSScriptRoot "..")
  $stateFile = Join-Path $root "runtime-data\factory-state.json"
  if (Test-Path -LiteralPath $stateFile) {
    Remove-Item -LiteralPath $stateFile -Force
  }
  Write-Host "Demo runtime data file removed. Restart API to regenerate defaults."
}
