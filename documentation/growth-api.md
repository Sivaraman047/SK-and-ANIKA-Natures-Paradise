# Weight and Growth API

Implemented endpoints:

```text
GET  /api/weights
POST /api/weights
GET  /api/weights/performance
```

Weight records validate positive sample size and total sample weight. The service calculates:

- `average weight = total sample weight / sampled birds`
- `weight difference = average weight - target weight`
- `growth percentage = average weight / target weight × 100`

`GET /api/weights/performance` returns the latest weight record for each active or completed batch, current live quantity, mortality, feed consumed, and target comparison data.

Weight creation uses an Oracle transaction and rejects unavailable batches.
