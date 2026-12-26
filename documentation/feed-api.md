# Feed Management API

Implemented endpoints:

```text
GET/POST       /api/feed
GET/PUT/DELETE /api/feed/:id
GET            /api/feed/stock
POST           /api/feed/purchase
POST           /api/feed/consumption
```

Feed master writes require `ADMIN` or `FARM_MANAGER`. Feed purchase and consumption require `ADMIN`, `FARM_MANAGER`, or `FARM_OPERATOR`.

Feed purchases write both `FEED_PURCHASE` and `FEED_STOCK` in one transaction. Consumption locks the feed master row, calculates the current ledger balance, rejects consumption above available stock, inserts `FEED_CONSUMPTION`, writes a stock-ledger consumption entry, and commits atomically.

Feed metrics are calculated as:

- `feed per bird = quantity / number of birds`
- `cost per bird = cost / number of birds`

When cost is omitted, it is calculated from the feed master unit cost.
