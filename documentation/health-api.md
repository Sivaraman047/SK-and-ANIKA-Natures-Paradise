# Health Management API

Implemented endpoints:

```text
GET/POST       /api/vaccines
GET/PUT/DELETE /api/vaccines/:id
GET/POST       /api/medicines
GET/PUT/DELETE /api/medicines/:id
GET            /api/vaccination/schedules
POST           /api/vaccination/schedules
POST           /api/vaccination
POST           /api/treatments
```

Health master writes and health transactions require operational roles. Vaccination schedules are configurable and are not hard-coded into the API.

Creating a vaccination transaction validates that the batch and vaccine are active. If a schedule ID is supplied, the schedule is marked `COMPLETED` with its actual date in the same transaction.

Treatment records validate that the medicine is active and calculate cost from the medicine master unit cost when cost is omitted. All state-changing health operations use Oracle transactions and rollback on error.
