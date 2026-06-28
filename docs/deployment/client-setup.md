# Client Setup Guide

Use this checklist when installing Prodio AI at a client site for a pilot/demo.

## Requirements

- Windows laptop or mini PC
- Node.js 20.19+ recommended
- Python 3.11+ recommended
- Network access between factory LAN devices and the Prodio AI machine

Docker is recommended for PostgreSQL, Redis, MQTT and InfluxDB. If Docker is not installed, the current pilot mode still runs with local JSON persistence and realtime Socket.IO.

## First-Time Setup

```powershell
npm install
python -m pip install -r apps/ai-service/requirements.txt
npm run build
```

## Start Application

```powershell
npm run start:client
```

Open:

- Factory Dashboard: `http://localhost:4200/?v=client`
- Admin Panel: `http://localhost:4200/?view=admin&v=client`
- API Health: `http://localhost:3000/api/health`
- AI Health: `http://localhost:8000/health`

## Verify

```powershell
npm run health:client
```

## Runtime Data

Pilot runtime data is saved in:

```text
runtime-data/factory-state.json
```

This allows RFID scans, telemetry updates and alert changes to survive app restarts.

## Hardware Integration Points

- MQTT telemetry topic: `factory/{factoryId}/{machineId}/telemetry`
- API telemetry endpoint: `POST /api/factory/telemetry`
- Machine telemetry endpoint: `POST /api/factory/machines/{machineId}/telemetry`

Example telemetry:

```json
{
  "machineId": "press-02",
  "metrics": {
    "temp": 82,
    "vibration": 5.3,
    "current": 27,
    "health": 68
  }
}
```

## Production Upgrade

For a paid production install, enable:

- PostgreSQL persistence via Prisma
- Redis queues
- MQTT broker
- InfluxDB time-series storage
- SSL/TLS reverse proxy
- user-level auth and RBAC enforcement
