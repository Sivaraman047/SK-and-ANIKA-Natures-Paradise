# NKFMS Backend Architecture

The backend is an Express 5 and TypeScript REST API. It is the only application component allowed to communicate with Oracle Database 19c.

## Layers

```text
HTTP route
  -> controller
  -> service
  -> repository
  -> Oracle connection pool
```

- Routes register URLs and middleware.
- Controllers parse HTTP input and serialize standard responses.
- Services own business rules and transaction orchestration.
- Repositories own SQL and Oracle connection handling.
- Middleware owns request IDs, authentication, authorization, validation errors, and unexpected errors.

## Authentication

`POST /api/auth/login` validates credentials against `USER_MASTER`, verifies the password hash with bcrypt, and returns a short-lived JWT. `GET /api/auth/me` and `POST /api/auth/logout` require a Bearer token. The backend JWT secret is validated from environment configuration and is never exposed to Angular.

Role authorization is enforced with `requireRoles(...)` middleware. Angular guards will improve navigation experience later, but backend authorization remains authoritative.

## Current endpoints

- `GET /api`
- `GET /api/health`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`

## Local setup

Copy `backend/.env.example` to `backend/.env`, provide an Oracle connection and a random JWT secret of at least 32 characters, then run `npm install` and `npm run build` from the backend directory.

The server intentionally fails fast when required environment variables are unavailable. This prevents accidentally starting with unsafe defaults.
