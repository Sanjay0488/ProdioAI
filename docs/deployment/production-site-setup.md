# Prodio AI Production Site Setup

This guide prepares a client site for real hardware, MQTT, PLC/SCADA, PostgreSQL, Redis and InfluxDB.

## 1. Preflight

Run:

```powershell
npm run site:preflight
```

Required:

- Node.js 20.19+
- npm 10+
- Python 3.11+
- Docker Desktop
- Factory LAN access

## 2. Environment

Copy and edit:

```powershell
copy .env.production.example .env.production
```

Update:

- `POSTGRES_PASSWORD`
- `JWT_SECRET`
- `MQTT_PASSWORD`
- `MQTT_DEVICE_PASSWORD`
- `INFLUX_TOKEN`
- `INFLUX_PASSWORD`
- `APP_ORIGIN`

## 3. Hardware Map

Copy and edit:

```powershell
copy config/site/hardware-map.example.json config/site/hardware-map.json
```

Update:

- machine IDs
- PLC IP addresses
- Modbus register map
- MQTT topics
- scanner station mapping
- RFID reader IPs
- camera RTSP URLs
- weigh scale ports
- GPS provider webhook details

## 4. MQTT Password

Create MQTT username/password file:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/configure-mqtt-password.ps1 -Username prodio_device
```

Use the same password in `.env.production` as `MQTT_PASSWORD`.

## 5. Start Infrastructure

```powershell
npm run site:provision
```

This starts:

- PostgreSQL
- Redis
- MQTT broker
- InfluxDB

## 6. Start Application

```powershell
npm run start:client
```

Open:

- Factory Dashboard: `http://localhost:4200/?v=client`
- Admin: `http://localhost:4200/?view=admin&v=client`
- Platform Config: `http://localhost:4200/?view=platform&v=client`

## 7. Verify

```powershell
npm run health:client
npm run site:test-telemetry
```

## 8. Device Telemetry Format

MQTT topic:

```text
factory/{plantId}/{machineId}/telemetry
```

Payload:

```json
{
  "sensorId": "sensor-001",
  "timestamp": "2026-06-28T00:00:00.000Z",
  "metrics": {
    "productionCount": 120,
    "temperatureCelsius": 62,
    "vibrationMmSec": 3.1,
    "currentAmp": 18,
    "powerKw": 4.2
  }
}
```

## 9. Site Acceptance Checklist

- Dashboard loads
- Admin loads
- Platform Config loads
- API health passes
- AI health passes
- Test telemetry creates dashboard alert/update
- RFID/barcode station creates transaction
- PLC telemetry maps to correct machine
- Quality camera endpoint reachable
- InfluxDB reachable
- PostgreSQL backup configured
- MQTT anonymous access disabled
