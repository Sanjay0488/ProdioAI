# Deployment

Local infrastructure:

```bash
docker compose up -d postgres redis mqtt influxdb
```

Production target:

- AWS ECS/EKS or App Runner for services
- RDS PostgreSQL
- ElastiCache Redis
- Managed InfluxDB or self-hosted InfluxDB
- IoT Core or MQTT broker behind private networking
- S3 for inspection images and reports
