# Batch Management API

Implemented endpoints:

```text
GET  /api/batches
GET  /api/batches/:id
POST /api/batches
```

Batch creation requires `ADMIN` or `FARM_MANAGER` and performs one Oracle transaction:

1. Validate the farm is active.
2. Validate the shed is active and belongs to the farm.
3. Validate the breed is active.
4. Generate a unique `NKF-YYYY-NNN` batch number using an Oracle sequence.
5. Insert `BATCH_MASTER`.
6. Insert the matching `BATCH_INVENTORY` summary.
7. Commit both records together.

If any operation fails, the transaction is rolled back. Initial live quantity is calculated as:

`number purchased + hatch quantity`

The schema rejects zero purchased birds, invalid quantities, invalid status values, and inconsistent male/female counts. The API also validates dates, numeric values, and the expected sale date.
