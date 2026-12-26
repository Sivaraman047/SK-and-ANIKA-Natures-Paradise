# NKFMS Backend

Node.js, Express, TypeScript, and Oracle 19c API layer for the Nattu Kozhi Farm Management System.

## Setup

1. Copy `.env.example` to `.env`.
2. Set Oracle connection values. The current development configuration uses the Oracle SID connection descriptor supplied for the farm database.
3. Install dependencies with `npm install`.
4. Build with `npm run build`.
5. Start with `npm start`.

To verify the Oracle listener and credentials before starting the API, run `./scripts/start-db.sh`.

For a development database, run `npm run seed:users` once after applying the schema. It creates `admin`, `manager`, `operator`, and `accountant` accounts using `SEED_PASSWORD` from `.env`. Change that value before using the system beyond local development.

The API intentionally fails fast when required environment variables are missing. The backend owns all database access; Angular must call REST endpoints only.

## Database prerequisite

The Oracle listener must be reachable from this host on `192.168.1.200:1722`, and the `fingrebes` SID must be registered with that listener. If the listener is unavailable, the API still starts for metadata and diagnostics, but `/api/health` returns `503` and database-backed operations cannot run.

## Initial endpoints

- `GET /api` — API metadata.
- `GET /api/health` — API and Oracle health status.
- `POST /api/auth/login` — issue a short-lived JWT.
- `GET /api/auth/me` — return the authenticated user.
- `POST /api/auth/logout` — authenticated logout endpoint.

## Layering

- `routes` — endpoint registration.
- `controllers` — HTTP request/response handling.
- `services` — business orchestration.
- `repositories` — Oracle access.
- `middleware` — cross-cutting security, request IDs, and error responses.
