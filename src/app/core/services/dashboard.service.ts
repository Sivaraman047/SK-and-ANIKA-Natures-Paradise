import { inject, Injectable } from '@angular/core';
import type { Observable } from 'rxjs';
import { ApiService } from './api.service';
import type { ApiResponse } from '../models/api-response.model';
import type { DashboardData } from '../models/dashboard.model';

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private readonly api = inject(ApiService);
  getDashboard(): Observable<ApiResponse<DashboardData>> { return this.api.get<DashboardData>('/reports/dashboard'); }
}
