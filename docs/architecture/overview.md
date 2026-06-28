# Architecture Overview

Prodio AI uses a cloud-first architecture with factory edge support.

1. ESP32, Raspberry Pi, PLCs, RFID readers, barcode scanners, cameras and industrial sensors publish telemetry through MQTT, Modbus TCP/RTU or OPC UA.
2. `iot-gateway` normalizes device telemetry and forwards transactional events to the API and time-series readings to InfluxDB.
3. `api` owns authentication, RBAC, tenants, factories, machines, inventory, alerts and reports.
4. `ai-service` performs quality inspection and maintenance risk prediction.
5. `admin-web` gives operations teams a realtime production dashboard.
6. PostgreSQL stores business records; InfluxDB stores telemetry; Redis supports cache, queues and realtime fanout.
