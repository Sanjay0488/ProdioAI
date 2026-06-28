# Device Mapping

All physical devices should be mapped in:

```text
config/site/hardware-map.json
```

## Machine IDs

Machine IDs must match the IDs used in the dashboard/API:

- `cnc-01`
- `press-02`
- `mixer-03`
- `packing-04`
- `conveyor-05`
- `labeler-06`

Client-specific IDs can be added through Platform Config and hardware map.

## Supported Device Categories

- PLC/SCADA through Modbus TCP/RTU or OPC UA mapping
- MQTT sensors
- barcode/QR scanners
- RFID readers
- camera/RTSP AI inspection
- weigh scales
- temperature and humidity sensors
- GPS/vehicle tracking webhooks

## Mapping Rule

Never hardcode client device IPs in source code. Put site values in `hardware-map.json`.
