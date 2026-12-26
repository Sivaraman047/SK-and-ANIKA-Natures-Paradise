export type MasterEntity = 'farm' | 'shed' | 'breed';

export interface FarmInput {
  farm_code: string;
  farm_name: string;
  owner_name?: string;
  address?: string;
  village?: string;
  taluk?: string;
  district?: string;
  state?: string;
  pin_code?: string;
  mobile_number?: string;
  email?: string;
  capacity?: number;
  number_of_sheds?: number;
  farm_start_date?: string;
  default_language?: string;
  status?: string;
}

export interface ShedInput {
  farm_id: number;
  shed_code: string;
  shed_name: string;
  location?: string;
  capacity: number;
  shed_type?: string;
  area?: number;
  length?: number;
  width?: number;
  ventilation_type?: string;
  water_source?: string;
  status?: string;
}

export interface BreedInput {
  breed_code: string;
  breed_name: string;
  tamil_name?: string;
  description?: string;
  average_mature_weight?: number;
  expected_growth_days?: number;
  egg_laying_age_days?: number;
  expected_egg_production?: number;
  status?: string;
}
