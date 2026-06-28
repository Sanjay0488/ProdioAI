# Prodio AI

Enterprise IoT + AI manufacturing SaaS foundation for smart factories.

Prodio AI connects factory machines, sensors, conveyors, cameras, inventory devices, edge agents and cloud services into one production command center.

## Core Capabilities

- Smart production monitoring with live counts, machine status, downtime and OEE
- RFID/barcode inventory tracking with low material alerts and finished goods counts
- Predictive maintenance from vibration, temperature and current telemetry
- Smart conveyor tracking, sorting and wrong product rejection
- Machine-wise energy monitoring with high usage alerts and reports
- AI quality inspection for defects, size, color and label checks
- Material refill alerts with AGV/robot integration support
- Realtime dashboard, notifications, audit logs and reporting
- Generic configurable workflow engine foundation
- Generic warehouse/factory master data foundation
- Tenant-aware generic transaction and audit model

## Workspace

```text
apps/
  admin-web/      Angular 20 admin dashboard
  api/            NestJS backend API
  iot-gateway/    Node.js MQTT, Modbus and OPC UA gateway
  ai-service/     Python FastAPI AI service
  mobile-app/     Future mobile app placeholder
  edge-agent/     Raspberry Pi / factory edge agent
packages/
  config/         Shared environment validation
  types/          Shared TypeScript contracts
  domain/         Business domain models
  auth/           Auth helpers
  iot-protocols/  Protocol abstractions
services/         Notification, reporting and billing services
database/         Prisma, migrations, seed and InfluxDB setup
firmware/         ESP32 and Raspberry Pi firmware projects
docker/           Service configuration
infra/            AWS first, Azure/GCP compatible later
docs/             Architecture, API, IoT, deployment and business docs
```

## Quick Start

1. Copy `.env.example` to `.env`.
2. Install dependencies with `npm install`.
3. Start infrastructure with `docker compose up -d postgres redis mqtt influxdb`.
4. Generate Prisma client with `npm run prisma:generate`.
5. Run database migrations with `npm run prisma:migrate`.
6. Start apps:

```bash
npm run dev:api
npm run dev:admin
npm run dev:iot
npm run dev:ai
```

For a client pilot without Docker:

```bash
npm run start:client
npm run health:client
```

Factory Dashboard: `http://localhost:4200/?v=client`

Admin Panel: `http://localhost:4200/?view=admin&v=client`

For client site production infrastructure:

```bash
npm run site:preflight
npm run site:provision
npm run site:test-telemetry
```

## Main URLs

- Admin Web: `http://localhost:4200`
- API: `http://localhost:3000/api`
- AI Service: `http://localhost:8000`
- MQTT: `mqtt://localhost:1883`
- InfluxDB: `http://localhost:8086`

## Realtime Runtime

The current runtime includes a working realtime layer:

- `GET /api/factory/state`
- `POST /api/factory/inventory/scan`
- `POST /api/factory/alerts/test`
- `POST /api/factory/telemetry`
- `POST /api/factory/quality/inspect`
- Socket.IO event: `factory:update`
- `GET /api/platform/state`
- `POST /api/platform/transactions`

The admin web connects to the API and receives live `factory:update` events every few seconds.
The IoT gateway forwards MQTT telemetry to `POST /api/factory/telemetry`.

## Architecture Principles

- Nx monorepo layout with clear app/package ownership
- Strict TypeScript and standalone Angular components
- NestJS modular clean architecture
- Prisma-backed PostgreSQL transactional data
- InfluxDB for high-volume time-series telemetry
- Redis for cache, queues and realtime fanout
- MQTT for IoT ingest; Modbus and OPC UA adapters for industrial devices
- Socket.IO-ready realtime dashboard events
- Docker Compose for local production-like infrastructure
