# IoT Integration

Default MQTT telemetry topic:

```text
factory/{factoryId}/{machineId}/telemetry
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

Industrial protocol adapters should implement `IndustrialProtocolAdapter` from `@prodio-ai/iot-protocols`.
