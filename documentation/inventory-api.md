# Inventory Transactions

Implemented endpoints:

```text
POST /api/inventory/mortality
POST /api/inventory/transfers
```

Both operations require authentication and one of `ADMIN`, `FARM_MANAGER`, or `FARM_OPERATOR`.

## Mortality transaction

The service locks the batch inventory row with `FOR UPDATE`, verifies the batch is active, rejects mortality greater than current live quantity, inserts the mortality record, decrements live birds, increments mortality, and commits as one transaction.

## Shed transfer transaction

The service locks the batch inventory row, verifies the batch is active, rejects a transfer greater than current live quantity, records the movement, and updates transfer-in/transfer-out totals in the same transaction. Since the transfer is between sheds within the same batch, total live quantity remains unchanged.

A rollback occurs for every failure. Closed, sold, cancelled, or otherwise inactive batches cannot receive either transaction.
