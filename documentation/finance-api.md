# Finance and Reporting APIs

Implemented endpoints:

```text
GET/POST /api/expenses
GET/POST /api/income
GET      /api/reports/dashboard
GET      /api/reports/profitability
```

Expense and income records use standardized categories, payment modes, farm references, and optional batch references. Financial writes require `ADMIN`, `FARM_MANAGER`, or `ACCOUNTANT` and are committed transactionally.

The dashboard reports active batches, live chickens, mortality, today's feed consumption and cost, today's sales, and current-month expenses. Profitability reports aggregate posted income and expenses by batch and calculate net profit.
