# NKFMS Database Design

Phase 2 introduces the Oracle Database 19c schema for the Nattu Kozhi Farm Management System.

## Execution order

1. `database/scripts/001_schema.sql`
2. `database/constraints/002_foreign_keys.sql`
3. `database/indexes/003_indexes.sql`
4. `database/views/004_reporting_views.sql`
5. `database/seed/005_seed_data.sql`

Run the scripts as the application schema, for example `NKFMS_APP`. Do not run them against production until they have been reviewed and tested in a disposable Oracle 19c environment.

## Security

- No database credentials are stored in the repository.
- No plaintext user passwords are inserted by the seed script.
- Backend setup must create password hashes using Argon2id or bcrypt.
- Application writes must use the backend API and service transaction boundaries.

## Inventory design

`BATCH_INVENTORY` is the current batch-level summary. Transaction tables remain the source of operational history. The backend must lock the inventory row before applying mortality, sale, transfer, or other quantity changes.

The intended formula is:

`current live = opening + purchase + hatch + transfer in - transfer out - mortality - sale`

## Feed design

`FEED_STOCK` is a ledger. Positive transactions include purchases and transfers in. Consumption, wastage, and transfers out reduce the balance. `V_FEED_STOCK_BALANCE` provides a reporting balance and `V_LOW_STOCK_ALERTS` provides low-stock records.

## Extension points

- Oracle packages can later encapsulate atomic inventory updates.
- Reporting views can be materialized if the data volume requires it.
- Additional poultry varieties are represented by `BREED_MASTER` rather than hard-coded application logic.
- Individual tracking remains optional through `CHICKEN_MASTER`; batch quantities are authoritative for normal operations.
