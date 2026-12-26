import oracledb from 'oracledb';
import { getDatabasePool } from '../config/database.js';
import { ApplicationError } from '../middleware/error.js';

export interface FeedPurchaseInput extends Record<string, unknown> { feed_id: number; supplier_id?: number; purchase_date: string; quantity: number; unit: string; rate?: number; total_amount?: number; payment_status: string; }
export interface FeedConsumptionInput extends Record<string, unknown> { consumption_date: string; batch_id: number; shed_id?: number; feed_id: number; quantity: number; unit: string; cost?: number; number_of_birds: number; remarks?: string; }

export class FeedRepository {
  async consumption(): Promise<Record<string, unknown>[]> {
    const connection = await getDatabasePool().getConnection();
    try {
      const result = await connection.execute<Record<string, unknown>>(
        `SELECT c.*, b.batch_number, f.feed_name, s.shed_code
           FROM feed_consumption c
           JOIN batch_master b ON b.batch_id = c.batch_id
           JOIN feed_master f ON f.feed_id = c.feed_id
           LEFT JOIN shed_master s ON s.shed_id = c.shed_id
          ORDER BY c.consumption_date DESC, c.feed_consumption_id DESC`,
        [], { outFormat: oracledb.OUT_FORMAT_OBJECT });
      return result.rows ?? [];
    } finally { await connection.close(); }
  }

  async stock(): Promise<Record<string, unknown>[]> {
    const connection = await getDatabasePool().getConnection();
    try {
      const result = await connection.execute<Record<string, unknown>>('SELECT * FROM v_feed_stock_balance ORDER BY feed_name', [], { outFormat: oracledb.OUT_FORMAT_OBJECT });
      return result.rows ?? [];
    } finally { await connection.close(); }
  }

  async purchase(input: FeedPurchaseInput, userId?: number): Promise<number> {
    const connection = await getDatabasePool().getConnection();
    try {
      const feed = await connection.execute('SELECT feed_id FROM feed_master WHERE feed_id = :feedId AND status = \'ACTIVE\'', { feedId: input.feed_id });
      if (!feed.rows?.length) throw new ApplicationError('Feed not found or inactive', 400, 'INVALID_FEED');
      const inserted = await connection.execute<{ FEED_PURCHASE_ID: number }>(
        `INSERT INTO feed_purchase (feed_id, supplier_id, purchase_date, quantity, unit, rate, total_amount, payment_status, status, created_by)
         VALUES (:feed_id, :supplier_id, TO_DATE(:purchase_date, 'YYYY-MM-DD'), :quantity, :unit, :rate, :total_amount, :payment_status, 'POSTED', :created_by)
         RETURNING feed_purchase_id INTO :feed_purchase_id`,
        { ...input, created_by: userId, feed_purchase_id: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER } });
      await connection.execute(
        `INSERT INTO feed_stock (feed_id, transaction_date, transaction_type, quantity, unit_cost, reference_type, remarks, created_by)
         VALUES (:feed_id, TO_DATE(:purchase_date, 'YYYY-MM-DD'), 'PURCHASE', :quantity, :rate, 'FEED_PURCHASE', 'Feed purchase', :created_by)`, { ...input, created_by: userId });
      await connection.commit();
      const purchaseBinds = inserted.outBinds as unknown as { feed_purchase_id?: number; FEED_PURCHASE_ID?: number };
      return (purchaseBinds.feed_purchase_id ?? purchaseBinds.FEED_PURCHASE_ID) as number;
    } catch (error) { await connection.rollback(); throw error; } finally { await connection.close(); }
  }

  async consume(input: FeedConsumptionInput, userId?: number): Promise<number> {
    const connection = await getDatabasePool().getConnection();
    try {
      const feed = await connection.execute<{ OPENING_STOCK: number; COST_PER_UNIT: number }>(
        `SELECT opening_stock, cost_per_unit FROM feed_master WHERE feed_id = :feedId AND status = 'ACTIVE' FOR UPDATE`, { feedId: input.feed_id }, { outFormat: oracledb.OUT_FORMAT_OBJECT });
      const feedRow = feed.rows?.[0];
      if (!feedRow) throw new ApplicationError('Feed not found or inactive', 400, 'INVALID_FEED');
      const balance = await connection.execute<{ CURRENT_STOCK: number }>(
        `SELECT :openingStock + NVL(SUM(CASE WHEN transaction_type IN ('PURCHASE','TRANSFER_IN') THEN quantity ELSE -quantity END), 0) AS current_stock FROM feed_stock WHERE feed_id = :feedId`,
        { openingStock: feedRow.OPENING_STOCK, feedId: input.feed_id }, { outFormat: oracledb.OUT_FORMAT_OBJECT });
      const currentStock = Number(balance.rows?.[0]?.CURRENT_STOCK ?? feedRow.OPENING_STOCK);
      if (input.quantity > currentStock) throw new ApplicationError('Feed consumption cannot exceed available stock', 400, 'FEED_STOCK_INSUFFICIENT');
      const cost = input.cost ?? input.quantity * feedRow.COST_PER_UNIT;
      const inserted = await connection.execute<{ FEED_CONSUMPTION_ID: number }>(
        `INSERT INTO feed_consumption (consumption_date, batch_id, shed_id, feed_id, quantity, unit, cost, number_of_birds, feed_per_bird, cost_per_bird, remarks, created_by)
         VALUES (TO_DATE(:consumption_date, 'YYYY-MM-DD'), :batch_id, :shed_id, :feed_id, :quantity, :unit, :cost, :number_of_birds, :quantity / :number_of_birds, :cost / :number_of_birds, :remarks, :created_by)
         RETURNING feed_consumption_id INTO :feed_consumption_id`,
        { ...input, cost, created_by: userId, feed_consumption_id: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER } });
      await connection.execute(
        `INSERT INTO feed_stock (feed_id, transaction_date, transaction_type, quantity, unit_cost, reference_type, remarks, created_by)
         VALUES (:feed_id, TO_DATE(:consumption_date, 'YYYY-MM-DD'), 'CONSUMPTION', :quantity, :unitCost, 'FEED_CONSUMPTION', :remarks, :created_by)`,
        { ...input, unitCost: cost / input.quantity, created_by: userId });
      await connection.commit();
      const consumptionBinds = inserted.outBinds as unknown as { feed_consumption_id?: number; FEED_CONSUMPTION_ID?: number };
      return (consumptionBinds.feed_consumption_id ?? consumptionBinds.FEED_CONSUMPTION_ID) as number;
    } catch (error) { await connection.rollback(); throw error; } finally { await connection.close(); }
  }
}
