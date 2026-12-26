import oracledb from 'oracledb';
import { getDatabasePool } from '../config/database.js';
import { ApplicationError } from '../middleware/error.js';

export interface EggInput extends Record<string, unknown> { production_date: string; batch_id: number; shed_id?: number; female_birds: number; eggs_collected: number; broken_eggs: number; good_eggs: number; sold_eggs: number; egg_price?: number; remarks?: string; }
export interface SaleInput extends Record<string, unknown> { sale_date: string; customer_id?: number; pricing_method: string; batch_id: number; number_of_birds: number; total_weight?: number; rate_per_bird?: number; rate_per_kg?: number; payment_mode: string; payment_status: string; remarks?: string; }
export interface EggSaleInput { sale_date: string; mobile_number: string; quantity: number; rate_per_egg: number; payment_mode: string; payment_status: string; remarks?: string; }

export class CommerceRepository {
  async eggs(): Promise<Record<string, unknown>[]> {
    const connection = await getDatabasePool().getConnection();
    try {
      const result = await connection.execute<Record<string, unknown>>(
        `SELECT e.*, b.batch_number, s.shed_code
           FROM egg_production e
           JOIN batch_master b ON b.batch_id = e.batch_id
           LEFT JOIN shed_master s ON s.shed_id = e.shed_id
          ORDER BY e.production_date DESC, e.egg_production_id DESC`,
        [], { outFormat: oracledb.OUT_FORMAT_OBJECT });
      return result.rows ?? [];
    } finally { await connection.close(); }
  }

  async sales(): Promise<Record<string, unknown>[]> {
    const connection = await getDatabasePool().getConnection();
    try {
      const result = await connection.execute<Record<string, unknown>>(
        `SELECT s.*, c.customer_name, d.batch_id, b.batch_number, d.number_of_birds, d.total_weight,
                d.rate_per_bird, d.rate_per_kg, d.line_amount
           FROM sales_master s
           LEFT JOIN customer_master c ON c.customer_id = s.customer_id
           LEFT JOIN sales_detail d ON d.sale_id = s.sale_id
           LEFT JOIN batch_master b ON b.batch_id = d.batch_id
          ORDER BY s.sale_date DESC, s.sale_id DESC`,
        [], { outFormat: oracledb.OUT_FORMAT_OBJECT });
      return result.rows ?? [];
    } finally { await connection.close(); }
  }

  async eggSales(): Promise<Record<string, unknown>[]> {
    const connection = await getDatabasePool().getConnection();
    try {
      const result = await connection.execute<Record<string, unknown>>(`SELECT s.*, c.customer_name, c.mobile_number, d.quantity, d.rate_per_egg, d.line_amount FROM egg_sales_master s JOIN customer_master c ON c.customer_id = s.customer_id JOIN egg_sales_detail d ON d.egg_sale_id = s.egg_sale_id ORDER BY s.sale_date DESC, s.egg_sale_id DESC`, [], { outFormat: oracledb.OUT_FORMAT_OBJECT });
      return result.rows ?? [];
    } finally { await connection.close(); }
  }

  async salesHistory(mobileNumber?: string): Promise<Record<string, unknown>[]> {
    const connection = await getDatabasePool().getConnection();
    try {
      const result = await connection.execute<Record<string, unknown>>(
        `SELECT c.customer_name, c.mobile_number, s.invoice_number, s.sale_date, 'CHICKS' sale_type,
                d.number_of_birds quantity, NVL(d.rate_per_bird, d.rate_per_kg) rate, s.total_amount,
                s.payment_mode, s.payment_status, b.batch_number
           FROM sales_master s
           JOIN customer_master c ON c.customer_id = s.customer_id
           JOIN sales_detail d ON d.sale_id = s.sale_id
           LEFT JOIN batch_master b ON b.batch_id = d.batch_id
          WHERE (:customerMobile IS NULL OR c.mobile_number = :customerMobileFilter)
         UNION ALL
         SELECT c.customer_name, c.mobile_number, s.invoice_number, s.sale_date, 'EGGS' sale_type,
                d.quantity, d.rate_per_egg rate, s.total_amount,
                s.payment_mode, s.payment_status, NULL batch_number
           FROM egg_sales_master s
           JOIN customer_master c ON c.customer_id = s.customer_id
           JOIN egg_sales_detail d ON d.egg_sale_id = s.egg_sale_id
          WHERE (:eggCustomerMobile IS NULL OR c.mobile_number = :eggCustomerMobileFilter)
         ORDER BY sale_date DESC, invoice_number DESC`,
        { customerMobile: mobileNumber ?? null, customerMobileFilter: mobileNumber ?? null, eggCustomerMobile: mobileNumber ?? null, eggCustomerMobileFilter: mobileNumber ?? null },
        { outFormat: oracledb.OUT_FORMAT_OBJECT }
      );
      return result.rows ?? [];
    } catch (error) {
      if ((error as { code?: string }).code !== 'ORA-00942') throw error;
      const fallback = await connection.execute<Record<string, unknown>>(
        `SELECT c.customer_name, c.mobile_number, s.invoice_number, s.sale_date, 'CHICKS' sale_type,
                d.number_of_birds quantity, NVL(d.rate_per_bird, d.rate_per_kg) rate, s.total_amount,
                s.payment_mode, s.payment_status, b.batch_number
           FROM sales_master s
           JOIN customer_master c ON c.customer_id = s.customer_id
           JOIN sales_detail d ON d.sale_id = s.sale_id
           LEFT JOIN batch_master b ON b.batch_id = d.batch_id
          WHERE (:customerMobile IS NULL OR c.mobile_number = :customerMobileFilter)
          ORDER BY s.sale_date DESC, s.invoice_number DESC`,
        { customerMobile: mobileNumber ?? null, customerMobileFilter: mobileNumber ?? null },
        { outFormat: oracledb.OUT_FORMAT_OBJECT }
      );
      return fallback.rows ?? [];
    } finally { await connection.close(); }
  }

  async createEgg(input: EggInput, userId?: number): Promise<number> {
    const connection = await getDatabasePool().getConnection();
    try {
      const result = await connection.execute<{ EGG_PRODUCTION_ID: number }>(
        `INSERT INTO egg_production (production_date, batch_id, shed_id, female_birds, eggs_collected, broken_eggs, good_eggs, sold_eggs, egg_price, revenue, egg_production_percentage, eggs_per_hen, remarks, created_by)
         VALUES (TO_DATE(:production_date, 'YYYY-MM-DD'), :batch_id, :shed_id, :female_birds, :eggs_collected, :broken_eggs, :good_eggs, :sold_eggs, :egg_price,
                 :sold_eggs_revenue * :egg_price_revenue,
                 CASE WHEN :female_birds_percentage > 0 THEN :eggs_collected_percentage / :female_birds_percentage * 100 ELSE NULL END,
                 CASE WHEN :female_birds_per_hen > 0 THEN :eggs_collected_per_hen / :female_birds_per_hen ELSE NULL END,
                 :remarks, :created_by)
         RETURNING egg_production_id INTO :egg_production_id`,
        {
          production_date: input.production_date,
          batch_id: input.batch_id,
          shed_id: input.shed_id,
          female_birds: input.female_birds,
          eggs_collected: input.eggs_collected,
          broken_eggs: input.broken_eggs,
          good_eggs: input.good_eggs,
          sold_eggs: input.sold_eggs,
          egg_price: input.egg_price,
          sold_eggs_revenue: input.sold_eggs,
          egg_price_revenue: input.egg_price,
          female_birds_percentage: input.female_birds,
          eggs_collected_percentage: input.eggs_collected,
          female_birds_per_hen: input.female_birds,
          eggs_collected_per_hen: input.eggs_collected,
          remarks: input.remarks,
          created_by: userId,
          egg_production_id: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER }
        }
      );
      await connection.commit();
      const b = result.outBinds as unknown as { egg_production_id?: number; EGG_PRODUCTION_ID?: number };
      return (b.egg_production_id ?? b.EGG_PRODUCTION_ID) as number;
    } catch (error) { await connection.rollback(); throw error; } finally { await connection.close(); }
  }

  async createSale(input: SaleInput, userId?: number): Promise<{ saleId: number; invoiceNumber: string; totalAmount: number }> {
    const connection = await getDatabasePool().getConnection();
    try {
      const stock = await connection.execute<{ CURRENT_LIVE_QUANTITY: number; STATUS: string }>(`SELECT i.current_live_quantity, b.status FROM batch_inventory i JOIN batch_master b ON b.batch_id = i.batch_id WHERE i.batch_id = :batchId FOR UPDATE`, { batchId: input.batch_id }, { outFormat: oracledb.OUT_FORMAT_OBJECT });
      const row = stock.rows?.[0]; if (!row) throw new ApplicationError('Batch inventory not found', 404, 'BATCH_INVENTORY_NOT_FOUND'); if (row.STATUS !== 'ACTIVE') throw new ApplicationError('Only active batches can be sold', 400, 'BATCH_NOT_ACTIVE'); if (input.number_of_birds > row.CURRENT_LIVE_QUANTITY) throw new ApplicationError('Sale quantity cannot exceed current live birds', 400, 'SALE_EXCEEDS_LIVE');
      const invoice = await connection.execute<{ INVOICE_NUMBER: string }>(`SELECT 'INV-' || TO_CHAR(SYSDATE, 'YYYY') || '-' || LPAD(nkf_invoice_seq.NEXTVAL, 5, '0') invoice_number FROM dual`, [], { outFormat: oracledb.OUT_FORMAT_OBJECT });
      const invoiceNumber = invoice.rows![0].INVOICE_NUMBER; const totalAmount = input.pricing_method === 'PER_BIRD' ? input.number_of_birds * (input.rate_per_bird ?? 0) : (input.total_weight ?? 0) * (input.rate_per_kg ?? 0);
      await connection.execute(`INSERT INTO sales_master (invoice_number, sale_date, customer_id, pricing_method, total_amount, payment_mode, payment_status, status, remarks, created_by) VALUES (:invoiceNumber, TO_DATE(:saleDate, 'YYYY-MM-DD'), :customerId, :pricingMethod, :totalAmount, :paymentMode, :paymentStatus, 'POSTED', :remarks, :createdBy)`, { invoiceNumber, saleDate: input.sale_date, customerId: input.customer_id ?? null, pricingMethod: input.pricing_method, totalAmount, paymentMode: input.payment_mode, paymentStatus: input.payment_status, remarks: input.remarks ?? null, createdBy: userId ?? null }, {});
      const saleResult = await connection.execute<{ SALE_ID: number }>('SELECT sale_id FROM sales_master WHERE invoice_number = :invoiceNumber', { invoiceNumber }, { outFormat: oracledb.OUT_FORMAT_OBJECT });
      const saleId = saleResult.rows?.[0]?.SALE_ID;
      if (!saleId) throw new Error('SALE_ID_NOT_FOUND');
      await connection.execute(`INSERT INTO sales_detail (sale_id, batch_id, number_of_birds, total_weight, average_weight, rate_per_bird, rate_per_kg, line_amount) VALUES (:saleId, :batchId, :numberOfBirds, :totalWeight, CASE WHEN :averageBirds > 0 THEN :averageWeight / :averageBirds ELSE NULL END, :ratePerBird, :ratePerKg, :lineAmount)`, { saleId, batchId: input.batch_id, numberOfBirds: input.number_of_birds, totalWeight: input.total_weight ?? null, averageBirds: input.number_of_birds, averageWeight: input.total_weight ?? null, ratePerBird: input.rate_per_bird ?? null, ratePerKg: input.rate_per_kg ?? null, lineAmount: totalAmount }, {});
      await connection.execute(`UPDATE batch_inventory SET sale_quantity = sale_quantity + :quantity, current_live_quantity = current_live_quantity - :quantity, last_calculated_date = SYSTIMESTAMP WHERE batch_id = :batchId`, { quantity: input.number_of_birds, batchId: input.batch_id }, {});
      await connection.execute(`INSERT INTO income_master (income_date, farm_id, batch_id, category, description, amount, customer_id, payment_mode, status, created_by) SELECT TO_DATE(:saleDate, 'YYYY-MM-DD'), b.farm_id, :incomeBatchId, 'CHICKEN_SALES', :description, :amount, :customerId, :paymentMode, 'POSTED', :createdBy FROM batch_master b WHERE b.batch_id = :lookupBatchId`, { saleDate: input.sale_date, incomeBatchId: input.batch_id, description: `Chicken sale ${invoiceNumber}`, amount: totalAmount, customerId: input.customer_id ?? null, paymentMode: input.payment_mode, createdBy: userId ?? null, lookupBatchId: input.batch_id }, {});
      await connection.commit(); return { saleId, invoiceNumber, totalAmount };
    } catch (error) { await connection.rollback(); throw error; } finally { await connection.close(); }
  }

  async createEggSale(input: EggSaleInput, userId?: number): Promise<{ eggSaleId: number; invoiceNumber: string; totalAmount: number; customer: Record<string, unknown> }> {
    const connection = await getDatabasePool().getConnection();
    try {
      const customerResult = await connection.execute<Record<string, unknown>>('SELECT customer_id, customer_name, mobile_number, email, address FROM customer_master WHERE mobile_number = :mobileNumber AND status = \'ACTIVE\'', { mobileNumber: input.mobile_number }, { outFormat: oracledb.OUT_FORMAT_OBJECT });
      const customer = customerResult.rows?.[0];
      if (!customer) throw new ApplicationError('No active customer found for this mobile number', 404, 'CUSTOMER_NOT_FOUND');
      const customerId = Number(customer.CUSTOMER_ID);
      const invoiceResult = await connection.execute<{ INVOICE_NUMBER: string }>(`SELECT 'EGG-' || TO_CHAR(SYSDATE, 'YYYY') || '-' || LPAD(nkf_invoice_seq.NEXTVAL, 5, '0') invoice_number FROM dual`, [], { outFormat: oracledb.OUT_FORMAT_OBJECT });
      const invoiceNumber = invoiceResult.rows![0].INVOICE_NUMBER;
      const totalAmount = input.quantity * input.rate_per_egg;
      await connection.execute(`INSERT INTO egg_sales_master (invoice_number, sale_date, customer_id, total_amount, payment_mode, payment_status, status, remarks, created_by) VALUES (:invoiceNumber, TO_DATE(:saleDate, 'YYYY-MM-DD'), :customerId, :totalAmount, :paymentMode, :paymentStatus, 'POSTED', :remarks, :createdBy)`, { invoiceNumber, saleDate: input.sale_date, customerId, totalAmount, paymentMode: input.payment_mode, paymentStatus: input.payment_status, remarks: input.remarks, createdBy: userId }, {});
      const saleResult = await connection.execute<{ EGG_SALE_ID: number }>('SELECT egg_sale_id FROM egg_sales_master WHERE invoice_number = :invoiceNumber', { invoiceNumber }, { outFormat: oracledb.OUT_FORMAT_OBJECT });
      const eggSaleId = saleResult.rows?.[0]?.EGG_SALE_ID;
      if (!eggSaleId) throw new Error('EGG_SALE_ID_NOT_FOUND');
      await connection.execute(`INSERT INTO egg_sales_detail (egg_sale_id, quantity, rate_per_egg, line_amount) VALUES (:eggSaleId, :quantity, :ratePerEgg, :lineAmount)`, { eggSaleId, quantity: input.quantity, ratePerEgg: input.rate_per_egg, lineAmount: totalAmount });
      const farmResult = await connection.execute<{ FARM_ID: number }>('SELECT farm_id FROM farm_master WHERE status = \'ACTIVE\' ORDER BY farm_id FETCH FIRST 1 ROW ONLY', [], { outFormat: oracledb.OUT_FORMAT_OBJECT });
      const farmId = farmResult.rows?.[0]?.FARM_ID;
      if (farmId) await connection.execute(`INSERT INTO income_master (income_date, farm_id, category, description, amount, customer_id, payment_mode, status, created_by) VALUES (TO_DATE(:saleDate, 'YYYY-MM-DD'), :farmId, 'EGG_SALES', :description, :amount, :customerId, :paymentMode, 'POSTED', :createdBy)`, { saleDate: input.sale_date, farmId, description: `Egg sale ${invoiceNumber}`, amount: totalAmount, customerId, paymentMode: input.payment_mode, createdBy: userId }, {});
      await connection.commit();
      return { eggSaleId, invoiceNumber, totalAmount, customer };
    } catch (error) { await connection.rollback(); throw error; } finally { await connection.close(); }
  }
}
