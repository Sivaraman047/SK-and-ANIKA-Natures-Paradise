import oracledb from 'oracledb';
import { getDatabasePool } from '../config/database.js';

export interface BatchInput extends Record<string, unknown> {
  farm_id: number;
  shed_id: number;
  breed_id: number;
  batch_start_date: string;
  source_type: 'PURCHASED' | 'HATCHED' | 'MIXED';
  supplier_id?: number;
  purchase_date?: string;
  number_purchased: number;
  hatch_quantity: number;
  male_count: number;
  female_count: number;
  initial_average_weight?: number;
  purchase_rate_per_bird?: number;
  total_purchase_cost?: number;
  expected_sale_date?: string;
  target_weight?: number;
  status: 'PLANNED' | 'ACTIVE';
  remarks?: string;
}

export class BatchRepository {
  async list(): Promise<Record<string, unknown>[]> {
    const connection = await getDatabasePool().getConnection();
    try {
      const result = await connection.execute<Record<string, unknown>>(
        `SELECT b.*, i.current_live_quantity, i.mortality_quantity, i.sale_quantity
           FROM batch_master b JOIN batch_inventory i ON i.batch_id = b.batch_id
          ORDER BY b.batch_start_date DESC, b.batch_id DESC`, [], { outFormat: oracledb.OUT_FORMAT_OBJECT });
      return result.rows ?? [];
    } finally { await connection.close(); }
  }

  async findById(batchId: number): Promise<Record<string, unknown> | undefined> {
    const connection = await getDatabasePool().getConnection();
    try {
      const result = await connection.execute<Record<string, unknown>>(
        `SELECT b.*, i.opening_quantity, i.purchase_quantity, i.hatch_quantity, i.transfer_in_quantity,
                i.transfer_out_quantity, i.mortality_quantity, i.sale_quantity, i.current_live_quantity
           FROM batch_master b JOIN batch_inventory i ON i.batch_id = b.batch_id
          WHERE b.batch_id = :batchId`, { batchId }, { outFormat: oracledb.OUT_FORMAT_OBJECT });
      return result.rows?.[0];
    } finally { await connection.close(); }
  }

  async create(input: BatchInput, createdBy?: number): Promise<{ batchId: number; batchNumber: string }> {
    const connection = await getDatabasePool().getConnection();
    try {
      const farmResult = await connection.execute<{ FARM_ID: number }>('SELECT farm_id FROM farm_master WHERE farm_id = :farmId AND status = \'ACTIVE\'', { farmId: input.farm_id }, { outFormat: oracledb.OUT_FORMAT_OBJECT });
      if (!farmResult.rows?.length) throw new Error('FARM_NOT_FOUND');
      const shedResult = await connection.execute<{ SHED_ID: number }>('SELECT shed_id FROM shed_master WHERE shed_id = :shedId AND farm_id = :farmId AND status = \'ACTIVE\'', { shedId: input.shed_id, farmId: input.farm_id }, { outFormat: oracledb.OUT_FORMAT_OBJECT });
      if (!shedResult.rows?.length) throw new Error('SHED_NOT_FOUND');
      const breedResult = await connection.execute<{ BREED_ID: number }>('SELECT breed_id FROM breed_master WHERE breed_id = :breedId AND status = \'ACTIVE\'', { breedId: input.breed_id }, { outFormat: oracledb.OUT_FORMAT_OBJECT });
      if (!breedResult.rows?.length) throw new Error('BREED_NOT_FOUND');

      const numberResult = await connection.execute<{ BATCH_NUMBER: string }>(`SELECT 'NKF-' || TO_CHAR(SYSDATE, 'YYYY') || '-' || LPAD(nkf_batch_number_seq.NEXTVAL, 3, '0') AS batch_number FROM dual`, [], { outFormat: oracledb.OUT_FORMAT_OBJECT });
      const batchNumber = numberResult.rows![0].BATCH_NUMBER;
      const binds: Record<string, oracledb.BindParameter | string | number | null | undefined> = {
        batch_number: batchNumber,
        farm_id: input.farm_id,
        shed_id: input.shed_id,
        breed_id: input.breed_id,
        batch_start_date: input.batch_start_date,
        source_type: input.source_type,
        supplier_id: input.supplier_id,
        purchase_date: input.purchase_date,
        number_purchased: input.number_purchased,
        hatch_quantity: input.hatch_quantity,
        male_count: input.male_count,
        female_count: input.female_count,
        initial_average_weight: input.initial_average_weight,
        purchase_rate_per_bird: input.purchase_rate_per_bird,
        total_purchase_cost: input.total_purchase_cost,
        expected_sale_date: input.expected_sale_date,
        target_weight: input.target_weight,
        status: input.status,
        remarks: input.remarks,
        created_by: createdBy,
      };
      const insert = await connection.execute<{ BATCH_ID: number }>(
        `INSERT INTO batch_master (batch_number, farm_id, shed_id, breed_id, batch_start_date, source_type, supplier_id, purchase_date,
          number_purchased, hatch_quantity, male_count, female_count, initial_average_weight, purchase_rate_per_bird,
          total_purchase_cost, expected_sale_date, target_weight, status, remarks, created_by)
         VALUES (:batch_number, :farm_id, :shed_id, :breed_id, TO_DATE(:batch_start_date, 'YYYY-MM-DD'), :source_type, :supplier_id, TO_DATE(:purchase_date, 'YYYY-MM-DD'),
          :number_purchased, :hatch_quantity, :male_count, :female_count, :initial_average_weight, :purchase_rate_per_bird,
          :total_purchase_cost, TO_DATE(:expected_sale_date, 'YYYY-MM-DD'), :target_weight, :status, :remarks, :created_by)
        `, binds);
      const idResult = await connection.execute<{ BATCH_ID: number }>('SELECT batch_id FROM batch_master WHERE batch_number = :batchNumber', { batchNumber: batchNumber }, { outFormat: oracledb.OUT_FORMAT_OBJECT });
      const batchId = idResult.rows?.[0]?.BATCH_ID;
      if (!batchId) throw new Error('BATCH_ID_NOT_FOUND');
      const initialQuantity = input.number_purchased + input.hatch_quantity;
      await connection.execute(
        `INSERT INTO batch_inventory (batch_id, opening_quantity, purchase_quantity, hatch_quantity, current_live_quantity, last_calculated_date)
         VALUES (:batchId, 0, :purchaseQuantity, :hatchQuantity, :currentQuantity, SYSTIMESTAMP)`,
        { batchId, purchaseQuantity: input.number_purchased, hatchQuantity: input.hatch_quantity, currentQuantity: initialQuantity });
      await connection.commit();
      return { batchId, batchNumber };
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally { await connection.close(); }
  }
}
