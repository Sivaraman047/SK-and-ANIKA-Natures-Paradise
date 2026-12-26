# Farm, Shed, and Breed APIs

Implemented master endpoints:

```text
GET/POST       /api/farms
GET/PUT/DELETE /api/farms/:id

GET/POST       /api/sheds
GET/PUT/DELETE /api/sheds/:id

GET/POST       /api/breeds
GET/PUT/DELETE /api/breeds/:id
```

Reads are available for authenticated or public catalog consumption. Create and update operations require `ADMIN` or `FARM_MANAGER`. Deactivation requires `ADMIN`.

The endpoints use Zod input validation and the common API response format. Delete is implemented as a status transition to `INACTIVE`; master data is not physically deleted so historical transaction references remain valid.

The repository receives only fixed table and column definitions declared in `master.routes.ts`; request fields are schema-validated before SQL generation.
