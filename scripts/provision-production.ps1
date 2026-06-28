$ErrorActionPreference = "Stop"

$root = Resolve-Path -LiteralPath (Join-Path $PSScriptRoot "..")
Set-Location $root

function Resolve-DockerCommand {
  $cmd = Get-Command docker -ErrorAction SilentlyContinue
  if ($cmd) {
    return $cmd.Source
  }

  $dockerPath = "C:\Program Files\Docker\Docker\resources\bin\docker.exe"
  if (Test-Path -LiteralPath $dockerPath) {
    return $dockerPath
  }

  throw "Docker CLI not found. Install Docker Desktop and restart the terminal."
}

$docker = Resolve-DockerCommand

function Read-EnvFile {
  param([string]$Path)

  $values = @{}
  Get-Content -LiteralPath $Path | ForEach-Object {
    $line = $_.Trim()
    if (!$line -or $line.StartsWith("#") -or !$line.Contains("=")) {
      return
    }

    $parts = $line.Split("=", 2)
    $values[$parts[0].Trim()] = $parts[1].Trim().Trim('"')
  }

  return $values
}

if (!(Test-Path ".env.production")) {
  Copy-Item ".env.production.example" ".env.production"
  Write-Host "Created .env.production. Update passwords/tokens before running again."
  exit 1
}

if (!(Test-Path "config/site/hardware-map.json")) {
  Copy-Item "config/site/hardware-map.example.json" "config/site/hardware-map.json"
  Write-Host "Created config/site/hardware-map.json. Update device IPs/topics before running again."
  exit 1
}

$envValues = Read-EnvFile ".env.production"
$mqttUsername = $envValues["MQTT_USERNAME"]
$mqttPassword = $envValues["MQTT_PASSWORD"]
$mqttPasswordFile = "docker\mqtt\passwords\passwordfile"

if (!$mqttUsername -or !$mqttPassword) {
  throw "MQTT_USERNAME and MQTT_PASSWORD are required in .env.production"
}

if (!(Test-Path $mqttPasswordFile)) {
  Write-Host "Creating MQTT broker password file..."
  & $docker run --rm -v "${root}\docker\mqtt\passwords:/mosquitto/passwords" eclipse-mosquitto:2 mosquitto_passwd -b -c /mosquitto/passwords/passwordfile $mqttUsername $mqttPassword
}

Write-Host "Starting production infrastructure..."
& $docker compose --env-file .env.production -f docker-compose.production.yml up -d

Write-Host "Generating Prisma client..."
npm run prisma:generate

Write-Host "Production infrastructure is up."
Write-Host "Run npm run start:client for app services, or deploy API/Web as Windows services."
