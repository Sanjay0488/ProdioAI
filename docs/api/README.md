# API

Initial endpoints:

- `GET /api/health`
- `POST /api/auth/login`
- `GET /api/dashboard/factory-summary`

Future modules should follow NestJS module boundaries:

- controller for transport
- service for application logic
- repository/provider for persistence
- DTOs for validation
