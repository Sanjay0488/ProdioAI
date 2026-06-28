$ErrorActionPreference = "Continue"

$checks = @(
  @{ Name = "Factory Web"; Url = "http://localhost:4200/" },
  @{ Name = "API"; Url = "http://localhost:3000/api/health" },
  @{ Name = "Realtime State"; Url = "http://localhost:3000/api/factory/state" },
  @{ Name = "Admin API"; Url = "http://localhost:3000/api/admin/state" },
  @{ Name = "AI Service"; Url = "http://localhost:8000/health" }
)

$failed = 0
foreach ($check in $checks) {
  try {
    $response = Invoke-WebRequest -Uri $check.Url -UseBasicParsing -TimeoutSec 5
    if ($response.StatusCode -ge 200 -and $response.StatusCode -lt 300) {
      Write-Host "[OK]   $($check.Name) - $($check.Url)"
    } else {
      Write-Host "[FAIL] $($check.Name) - HTTP $($response.StatusCode)"
      $failed++
    }
  } catch {
    Write-Host "[FAIL] $($check.Name) - $($check.Url)"
    $failed++
  }
}

if ($failed -gt 0) {
  exit 1
}

Write-Host ""
Write-Host "All Prodio AI client services are healthy."
