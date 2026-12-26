-- NKFMS reporting views. Run after schema and foreign keys.
CREATE OR REPLACE VIEW v_active_batch_summary AS
SELECT b.batch_id, b.batch_number, b.farm_id, b.shed_id, b.breed_id, b.batch_start_date, b.status,
       i.current_live_quantity, i.mortality_quantity, i.sale_quantity,
       (i.mortality_quantity / NULLIF(i.opening_quantity + i.purchase_quantity + i.hatch_quantity, 0)) * 100 AS mortality_percentage
FROM batch_master b JOIN batch_inventory i ON i.batch_id = b.batch_id
WHERE b.status IN ('PLANNED','ACTIVE');

CREATE OR REPLACE VIEW v_batch_population AS
SELECT b.batch_id, b.batch_number, b.farm_id, b.status,
       i.opening_quantity + i.purchase_quantity + i.hatch_quantity AS initial_quantity,
       i.transfer_in_quantity, i.transfer_out_quantity, i.mortality_quantity, i.sale_quantity, i.current_live_quantity
FROM batch_master b JOIN batch_inventory i ON i.batch_id = b.batch_id;

CREATE OR REPLACE VIEW v_feed_stock_balance AS
SELECT f.feed_id, f.feed_code, f.feed_name, f.unit, f.minimum_stock,
       f.opening_stock + NVL(SUM(CASE WHEN s.transaction_type IN ('PURCHASE','TRANSFER_IN') THEN s.quantity ELSE 0 END), 0)
       - NVL(SUM(CASE WHEN s.transaction_type IN ('CONSUMPTION','WASTAGE','TRANSFER_OUT') THEN s.quantity ELSE 0 END), 0) AS current_stock
FROM feed_master f LEFT JOIN feed_stock s ON s.feed_id = f.feed_id
GROUP BY f.feed_id, f.feed_code, f.feed_name, f.unit, f.minimum_stock, f.opening_stock;

CREATE OR REPLACE VIEW v_weight_growth AS
SELECT w.weight_id, w.batch_id, b.batch_number, w.weight_date, w.number_of_birds,
       w.average_weight, w.target_weight, w.weight_difference, w.growth_percentage
FROM weight_transaction w JOIN batch_master b ON b.batch_id = w.batch_id;

CREATE OR REPLACE VIEW v_monthly_financial_summary AS
SELECT TRUNC(transaction_date, 'MM') financial_month,
       SUM(revenue) total_revenue, SUM(expenses) total_expenses, SUM(revenue - expenses) net_profit
FROM (
  SELECT TRUNC(s.sale_date, 'MM') transaction_date, s.total_amount revenue, 0 expenses FROM sales_master s WHERE s.status = 'POSTED'
  UNION ALL
  SELECT TRUNC(e.expense_date, 'MM'), 0, e.amount FROM expense_master e WHERE e.status = 'POSTED'
)
GROUP BY TRUNC(transaction_date, 'MM');

CREATE OR REPLACE VIEW v_upcoming_vaccinations AS
SELECT s.schedule_id, s.batch_id, b.batch_number, s.vaccine_id, v.vaccine_name, s.scheduled_date, s.number_of_birds, s.status
FROM vaccination_schedule s JOIN batch_master b ON b.batch_id = s.batch_id JOIN vaccine_master v ON v.vaccine_id = s.vaccine_id
WHERE s.status = 'SCHEDULED';

CREATE OR REPLACE VIEW v_low_stock_alerts AS
SELECT feed_id, feed_code, feed_name, unit, minimum_stock, current_stock
FROM v_feed_stock_balance
WHERE current_stock <= minimum_stock;
