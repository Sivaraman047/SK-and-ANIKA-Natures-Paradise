# Production and Commerce APIs

Implemented endpoints:

```text
GET/POST       /api/customers
GET/PUT/DELETE /api/customers/:id
GET/POST       /api/suppliers
GET/PUT/DELETE /api/suppliers/:id
POST           /api/egg-production
POST           /api/sales
GET/POST       /api/egg-sales
```

## Chicken sales

The sale transaction locks batch inventory, validates active status and available birds, generates an invoice number, inserts the sale header and detail, decreases live inventory, creates income, and commits all changes atomically.

Pricing supports `PER_BIRD` and `PER_KG`. Sale quantity cannot exceed current live birds.

## Egg production

Egg records calculate production percentage, eggs per hen, and revenue. Validation prevents broken plus good eggs from exceeding collected eggs and prevents selling more eggs than good eggs.

Customer and supplier records use soft deletion so historical transactions remain valid.

## Egg sales

`POST /api/egg-sales` accepts `sale_date`, `mobile_number`, `quantity`, `rate_per_egg`, `payment_mode`, `payment_status`, and optional `remarks`. The API resolves the active customer by mobile number, creates an invoice, records the sale and income entry in one transaction, and returns the invoice number and total amount.

Before using this endpoint, apply the updated schema, foreign keys, and indexes through `database/scripts/000_run_all.sql` in the Oracle schema.
