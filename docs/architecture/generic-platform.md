# Generic Configurable Platform Coverage

Prodio AI is structured as an industry-independent Smart Warehouse and Smart Factory platform.

## Generic Configuration Layers

- Tenant and company scope
- Product, SKU, UOM, batch/lot and serial tracking
- Warehouse hierarchy: plant, warehouse, zone, rack, bin and dock
- Configurable workflows
- Configurable rule engine
- Generic transactions
- Work orders and BOM
- Shipments, loading and proof of dispatch
- Audit logs

## Current Runtime APIs

- `GET /api/platform/state`
- `POST /api/platform/transactions`
- `POST /api/platform/products`
- `POST /api/platform/workflows/{workflowId}/activate`
- `POST /api/platform/reset`

## Transaction Context

The generic transaction model carries:

- tenant ID
- company ID
- plant ID
- warehouse ID
- product ID
- SKU ID
- batch/lot ID
- optional serial number
- location ID
- optional machine, sensor, conveyor, work order, operator and device IDs
- timestamp
- status
- transaction type
- audit log ID

## Design Rule

Industry-specific behavior must be configured through products, workflows, rules, reports and dashboards rather than hardcoded into services.
