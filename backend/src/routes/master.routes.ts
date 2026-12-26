import { Router } from 'express';
import { requireAuthentication, requireRoles } from '../middleware/auth.js';
import { MasterRepository } from '../repositories/master.repository.js';
import { MasterService } from '../services/master.service.js';
import { createMasterController } from '../controllers/master.controller.js';
import { breedSchema, farmSchema, shedSchema } from '../validators/master.validators.js';
import { feedSchema } from '../validators/feed.validators.js';
import { medicineSchema, vaccineSchema } from '../validators/health.validators.js';
import { customerSchema, supplierSchema } from '../validators/commerce.validators.js';

function registerMasterRoutes(_path: string, definition: ConstructorParameters<typeof MasterRepository>[0], label: string, schema: Parameters<typeof createMasterController>[1]): Router {
  const router = Router();
  const controller = createMasterController(new MasterService(new MasterRepository(definition), label), schema);
  router.get('/', controller.list);
  router.get('/:id', controller.get);
  router.post('/', requireAuthentication, requireRoles('ADMIN', 'FARM_MANAGER'), controller.create);
  router.put('/:id', requireAuthentication, requireRoles('ADMIN', 'FARM_MANAGER'), controller.update);
  router.delete('/:id', requireAuthentication, requireRoles('ADMIN'), controller.remove);
  return router;
}

export const farmRouter = registerMasterRoutes('/farms', { table: 'farm_master', idColumn: 'farm_id', columns: ['farm_code', 'farm_name', 'owner_name', 'address', 'village', 'taluk', 'district', 'state', 'pin_code', 'mobile_number', 'email', 'capacity', 'number_of_sheds', 'farm_start_date', 'logo_url', 'default_language', 'status'], orderBy: 'farm_name' }, 'farm', farmSchema);
export const shedRouter = registerMasterRoutes('/sheds', { table: 'shed_master', idColumn: 'shed_id', columns: ['farm_id', 'shed_code', 'shed_name', 'location', 'capacity', 'shed_type', 'area', 'length', 'width', 'ventilation_type', 'water_source', 'status'], orderBy: 'shed_name' }, 'shed', shedSchema);
export const breedRouter = registerMasterRoutes('/breeds', { table: 'breed_master', idColumn: 'breed_id', columns: ['breed_code', 'breed_name', 'tamil_name', 'description', 'average_mature_weight', 'expected_growth_days', 'egg_laying_age_days', 'expected_egg_production', 'status'], orderBy: 'breed_name' }, 'breed', breedSchema);
export const feedMasterRouter = registerMasterRoutes('/feed', { table: 'feed_master', idColumn: 'feed_id', columns: ['feed_code', 'feed_name', 'feed_type', 'supplier_id', 'unit', 'opening_stock', 'minimum_stock', 'cost_per_unit', 'is_organic', 'status'], orderBy: 'feed_name' }, 'feed', feedSchema);
export const vaccineRouter = registerMasterRoutes('/vaccines', { table: 'vaccine_master', idColumn: 'vaccine_id', columns: ['vaccine_code', 'vaccine_name', 'disease', 'recommended_age_days', 'dose', 'route', 'manufacturer', 'storage_requirement', 'status'], orderBy: 'vaccine_name' }, 'vaccine', vaccineSchema);
export const medicineRouter = registerMasterRoutes('/medicines', { table: 'medicine_master', idColumn: 'medicine_id', columns: ['medicine_code', 'medicine_name', 'medicine_type', 'manufacturer', 'unit', 'cost_per_unit', 'expiry_date', 'status'], orderBy: 'medicine_name' }, 'medicine', medicineSchema);
export const customerRouter = registerMasterRoutes('/customers', { table: 'customer_master', idColumn: 'customer_id', columns: ['customer_code', 'customer_name', 'mobile_number', 'email', 'address', 'customer_type', 'credit_limit', 'status'], orderBy: 'customer_name' }, 'customer', customerSchema);
export const supplierRouter = registerMasterRoutes('/suppliers', { table: 'supplier_master', idColumn: 'supplier_id', columns: ['supplier_code', 'supplier_name', 'mobile_number', 'email', 'address', 'gst_number', 'supplier_type', 'status'], orderBy: 'supplier_name' }, 'supplier', supplierSchema);
