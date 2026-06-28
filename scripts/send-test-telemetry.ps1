param(
  [string]$MachineId = "press-02",
  [double]$Temp = 82,
  [double]$Vibration = 5.3,
  [double]$Current = 27,
  [double]$Health = 68
)

$body = @{
  machineId = $MachineId
  metrics = @{
    temp = $Temp
    vibration = $Vibration
    current = $Current
    health = $Health
  }
} | ConvertTo-Json -Depth 5

Invoke-RestMethod -Uri "http://localhost:3000/api/factory/telemetry" -Method Post -ContentType "application/json" -Body $body
Write-Host "Telemetry sent for $MachineId"
