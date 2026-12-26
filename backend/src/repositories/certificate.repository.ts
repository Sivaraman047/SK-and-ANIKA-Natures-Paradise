import oracledb from 'oracledb';
import { getDatabasePool } from '../config/database.js';

export class CertificateRepository {
  async list(): Promise<Record<string, unknown>[]> {
    const connection = await getDatabasePool().getConnection();
    try {
      const result = await connection.execute<Record<string, unknown>>(
        `SELECT * FROM chick_certificate ORDER BY issue_date DESC`,
        [],
        { outFormat: oracledb.OUT_FORMAT_OBJECT }
      );
      return result.rows ?? [];
    } finally {
      await connection.close();
    }
  }

  async update(certificateId: string, input: Record<string, any>): Promise<void> {
    const connection = await getDatabasePool().getConnection();
    try {
      await connection.execute(
        `UPDATE chick_certificate SET chick_id = :chick_id, family_id = :family_id, generation = :generation, father_id = :father_id, mother_id = :mother_id, hatch_date = TO_DATE(:hatch_date,'YYYY-MM-DD'), breed_status = :breed_status, health_certified = :health_certified, issue_date = TO_DATE(:issue_date,'YYYY-MM-DD'), digital_verification_url = :digital_verification_url, qr_code_payload = :qr_code_payload, updated_date = SYSTIMESTAMP WHERE certificate_id = :certificate_id`,
        {
          certificate_id: certificateId,
          chick_id: input.chickId ?? input.chick_id,
          family_id: input.familyId ?? input.family_id,
          generation: input.generation,
          father_id: input.fatherId ?? input.father_id,
          mother_id: input.motherId ?? input.mother_id,
          hatch_date: input.hatchDate,
          breed_status: input.breedStatus ?? input.breed_status,
          health_certified: input.healthCertified ?? input.health_certified ?? 'Y',
          issue_date: input.issueDate,
          digital_verification_url: input.digitalVerificationUrl ?? input.digital_verification_url,
          qr_code_payload: input.qrCodePayload ?? input.qr_code_payload
        }
      );
      await connection.commit();
    } catch (err) {
      await connection.rollback();
      throw err;
    } finally {
      await connection.close();
    }
  }

  async delete(certificateId: string): Promise<void> {
    const connection = await getDatabasePool().getConnection();
    try {
      await connection.execute(`DELETE FROM chick_certificate WHERE certificate_id = :certificate_id`, { certificate_id: certificateId });
      await connection.commit();
    } finally {
      await connection.close();
    }
  }

  async create(input: Record<string, any>, createdBy?: number): Promise<number> {
    const connection = await getDatabasePool().getConnection();
    try {
      const result = await connection.execute<{ CERTIFICATE_ID: number }>(
        `INSERT INTO chick_certificate (chick_id, certificate_number, family_id, generation, father_id, mother_id, hatch_date, breed_status, health_certified, issue_date, digital_verification_url, qr_code_payload, created_by)
         VALUES (:chick_id, :certificate_number, :family_id, :generation, :father_id, :mother_id, TO_DATE(:hatch_date,'YYYY-MM-DD'), :breed_status, :health_certified, TO_DATE(:issue_date,'YYYY-MM-DD'), :digital_verification_url, :qr_code_payload, :created_by)
         RETURNING certificate_id INTO :certificate_id`,
        {
          ...input,
          certificate_id: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER },
          created_by: createdBy
        }
      );
      await connection.commit();
      const binds = result.outBinds as { certificate_id?: number; CERTIFICATE_ID?: number };
      return (binds.certificate_id ?? binds.CERTIFICATE_ID) as number;
    } catch (err) {
      await connection.rollback();
      throw err;
    } finally {
      await connection.close();
    }
  }
}
