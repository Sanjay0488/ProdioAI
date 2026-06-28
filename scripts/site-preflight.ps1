$ErrorActionPreference = "Continue"

Write-Host "Prodio AI Site Preflight"
Write-Host "------------------------"

function Resolve-DockerCommand {
  $cmd = Get-Command docker -ErrorAction SilentlyContinue
  if ($cmd) {
    return $cmd.Source
  }

  $dockerPath = "C:\Program Files\Docker\Docker\resources\bin\docker.exe"
  if (Test-Path -LiteralPath $dockerPath) {
    return $dockerPath
  }

  return $null
}

$dockerCommand = Resolve-DockerCommand

$checks = @(
  @{ Name = "Node"; Command = "node --version" },
  @{ Name = "NPM"; Command = "npm --version" },
  @{ Name = "Python"; Command = "python --version" }
)

$failed = 0
foreach ($check in $checks) {
  try {
    $output = Invoke-Expression $check.Command 2>&1
    if ($LASTEXITCODE -eq 0 -or $null -ne $output) {
      Write-Host "[OK]   $($check.Name): $output"
    } else {
      Write-Host "[FAIL] $($check.Name)"
      $failed++
    }
  } catch {
    Write-Host "[FAIL] $($check.Name)"
    $failed++
  }
}

if ($dockerCommand) {
  try {
    $dockerVersion = & $dockerCommand --version
    Write-Host "[OK]   Docker: $dockerVersion"
    $composeVersion = & $dockerCommand compose version
    Write-Host "[OK]   Docker Compose: $composeVersion"
    $dockerServerVersion = & $dockerCommand version --format "{{.Server.Version}}" 2>&1
    $dockerServerExitCode = $LASTEXITCODE
    $dockerServerText = ($dockerServerVersion | Out-String).Trim()
    if ($dockerServerExitCode -eq 0 -and $dockerServerText -match "^\d+\.\d+" -and $dockerServerText -notmatch "ERROR|request returned|unable|failed") {
      Write-Host "[OK]   Docker Engine: running ($dockerServerText)"
    } else {
      Write-Host "[FAIL] Docker Engine"
      Write-Host "       Docker Desktop is installed, but the daemon is not running."
      Write-Host "       Start Docker Desktop and ensure WSL2/virtualization are enabled."
      $failed++
    }
  } catch {
    Write-Host "[FAIL] Docker installed but not usable. Start Docker Desktop and ensure WSL2 is installed."
    $failed++
  }
} else {
  Write-Host "[FAIL] Docker"
  Write-Host "[FAIL] Docker Compose"
  $failed += 2
}

$ports = @(3000, 4200, 5432, 6379, 1883, 8086, 8000)
foreach ($port in $ports) {
  $inUse = Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue
  if ($inUse) {
    Write-Host "[WARN] Port $port is already in use"
  } else {
    Write-Host "[OK]   Port $port is available"
  }
}

if ($failed -gt 0) {
  Write-Host ""
  Write-Host "Install missing dependencies before production setup."
  exit 1
}

Write-Host ""
Write-Host "Preflight complete."
