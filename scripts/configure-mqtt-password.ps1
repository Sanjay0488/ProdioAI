param(
  [Parameter(Mandatory = $true)][string]$Username,
  [string]$Password
)

$passwordDir = Resolve-Path -LiteralPath (Join-Path $PSScriptRoot "..\docker\mqtt\passwords")
$passwordFile = Join-Path $passwordDir "passwordfile"
$docker = (Get-Command docker -ErrorAction SilentlyContinue).Source
if (!$docker) {
  $docker = "C:\Program Files\Docker\Docker\resources\bin\docker.exe"
}

if ($Password) {
  Write-Host "Creating MQTT password file for $Username."
  & $docker run --rm -v "${passwordDir}:/mosquitto/passwords" eclipse-mosquitto:2 mosquitto_passwd -b -c /mosquitto/passwords/passwordfile $Username $Password
} else {
  Write-Host "This command requires Docker and will prompt for password."
  & $docker run --rm -it -v "${passwordDir}:/mosquitto/passwords" eclipse-mosquitto:2 mosquitto_passwd -c /mosquitto/passwords/passwordfile $Username
}
Write-Host "MQTT password file updated: $passwordFile"
