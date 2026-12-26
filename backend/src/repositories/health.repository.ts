import oracledb from 'oracledb';
import { getDatabasePool } from '../config/database.js';
import { ApplicationError } from '../middleware/error.js';

export interface ScheduleInput extends Record<string, unknown> { batch_id: number; vaccine_id: number; scheduled_date: string; number_of_birds: number; dose?: string; cost?: number; remarks?: string; }
export interface VaccinationInput extends Record<string, unknown> { schedule_id?: number; batch_id: number; vaccine_id: number; transaction_date: string; number_of_birds: number; dose?: string; cost?: number; remarks?: string; }
export interface TreatmentInput extends Record<string, unknown> { treatment_date: string; batch_id: number; medicine_id: number; disease_symptom?: string; dosage?: string; duration?: string; quantity_used: number; cost?: number; veterinarian?: string; remarks?: string; }

export class HealthRepository {
  async treatments(): Promise<Record<string, unknown>[]> {
    const connection = await getDatabasePool().getConnection();
    try {
      const result = await connection.execute<Record<string, unknown>>(
        `SELECT t.*, b.batch_number, m.medicine_name
           FROM treatment_transaction t
           JOIN batch_master b ON b.batch_id = t.batch_id
           JOIN medicine_master m ON m.medicine_id = t.medicine_id
          ORDER BY t.treatment_date DESC, t.treatment_id DESC`,
        [], { outFormat: oracledb.OUT_FORMAT_OBJECT });
      return result.rows ?? [];
    } finally { await connection.close(); }
  }

  async schedule(input: ScheduleInput, userId?: number): Promise<number> {
    const connection = await getDatabasePool().getConnection();
    try {
      const result = await connection.execute<{ SCHEDULE_ID: number }>(`INSERT INTO vaccination_schedule (batch_id, vaccine_id, scheduled_date, number_of_birds, dose, cost, status, remarks, created_by) VALUES (:batch_id, :vaccine_id, TO_DATE(:scheduled_date, 'YYYY-MM-DD'), :number_of_birds, :dose, :cost, 'SCHEDULED', :remarks, :created_by) RETURNING schedule_id INTO :schedule_id`, { ...input, created_by: userId, schedule_id: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER } });
      await connection.commit();
      return ((result.outBinds as unknown as { schedule_id?: number; SCHEDULE_ID?: number }).schedule_id ?? (result.outBinds as unknown as { SCHEDULE_ID?: number }).SCHEDULE_ID) as number;
    } catch (error) { await connection.rollback(); throw error; } finally { await connection.close(); }
  }

  async schedules(): Promise<Record<string, unknown>[]> {
    const connection = await getDatabasePool().getConnection();
    try { const result = await connection.execute<Record<string, unknown>>(`SELECT s.*, b.batch_number, v.vaccine_name FROM vaccination_schedule s JOIN batch_master b ON b.batch_id = s.batch_id JOIN vaccine_master v ON v.vaccine_id = s.vaccine_id ORDER BY s.scheduled_date`, [], { outFormat: oracledb.OUT_FORMAT_OBJECT }); return result.rows ?? []; } finally { await connection.close(); }
  }

  async vaccinate(input: VaccinationInput, userId?: number): Promise<number> {
    const connection = await getDatabasePool().getConnection();
    try {
      const batch = await connection.execute(`SELECT batch_id FROM batch_master WHERE batch_id = :batchId AND status = 'ACTIVE'`, { batchId: input.batch_id });
      if (!batch.rows?.length) throw new ApplicationError('Batch not found or inactive', 400, 'INVALID_BATCH');
      const vaccine = await connection.execute(`SELECT vaccine_id FROM vaccine_master WHERE vaccine_id = :vaccineId AND status = 'ACTIVE'`, { vaccineId: input.vaccine_id });
      if (!vaccine.rows?.length) throw new ApplicationError('Vaccine not found or inactive', 400, 'INVALID_VACCINE');
      const result = await connection.execute<{ VACCINATION_ID: number }>(`INSERT INTO vaccination_transaction (schedule_id, batch_id, vaccine_id, transaction_date, number_of_birds, dose, cost, administered_by, remarks, created_by) VALUES (:schedule_id, :batch_id, :vaccine_id, TO_DATE(:transaction_date, 'YYYY-MM-DD'), :number_of_birds, :dose, :cost, :administered_by, :remarks, :created_by) RETURNING vaccination_id INTO :vaccination_id`, { ...input, administered_by: userId, created_by: userId, vaccination_id: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER } });
      if (input.schedule_id) await connection.execute(`UPDATE vaccination_schedule SET actual_date = TO_DATE(:transactionDate, 'YYYY-MM-DD'), status = 'COMPLETED', updated_date = SYSTIMESTAMP, updated_by = :userId WHERE schedule_id = :scheduleId`, { transactionDate: input.transaction_date, userId, scheduleId: input.schedule_id });
      await connection.commit();
      const binds = result.outBinds as unknown as { vaccination_id?: number; VACCINATION_ID?: number };
      return (binds.vaccination_id ?? binds.VACCINATION_ID) as number;
    } catch (error) { await connection.rollback(); throw error; } finally { await connection.close(); }
  }

  async treatment(input: TreatmentInput, userId?: number): Promise<number> {
    const connection = await getDatabasePool().getConnection();
    try {
      const medicine = await connection.execute<{ COST_PER_UNIT: number }>(`SELECT cost_per_unit FROM medicine_master WHERE medicine_id = :medicineId AND status = 'ACTIVE' FOR UPDATE`, { medicineId: input.medicine_id }, { outFormat: oracledb.OUT_FORMAT_OBJECT });
      if (!medicine.rows?.length) throw new ApplicationError('Medicine not found or inactive', 400, 'INVALID_MEDICINE');
      const cost = input.cost ?? input.quantity_used * Number(medicine.rows[0].COST_PER_UNIT ?? 0);
      const result = await connection.execute<{ TREATMENT_ID: number }>(`INSERT INTO treatment_transaction (treatment_date, batch_id, medicine_id, disease_symptom, dosage, duration, quantity_used, cost, veterinarian, remarks, created_by) VALUES (TO_DATE(:treatment_date, 'YYYY-MM-DD'), :batch_id, :medicine_id, :disease_symptom, :dosage, :duration, :quantity_used, :cost, :veterinarian, :remarks, :created_by) RETURNING treatment_id INTO :treatment_id`, { ...input, cost, created_by: userId, treatment_id: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER } });
      await connection.commit();
      const binds = result.outBinds as unknown as { treatment_id?: number; TREATMENT_ID?: number };
      return (binds.treatment_id ?? binds.TREATMENT_ID) as number;
    } catch (error) { await connection.rollback(); throw error; } finally { await connection.close(); }
  }
}
