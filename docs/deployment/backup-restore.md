# Backup and Restore

## PostgreSQL

Backup:

```powershell
docker exec prodio-postgres pg_dump -U prodio prodio_ai > backup.sql
```

Restore:

```powershell
docker exec -i prodio-postgres psql -U prodio prodio_ai < backup.sql
```

## Runtime Pilot Data

Pilot JSON runtime files are stored in:

```text
runtime-data/
```

For production, use PostgreSQL persistence.

## InfluxDB

Use InfluxDB backup tools for production time-series backups.
