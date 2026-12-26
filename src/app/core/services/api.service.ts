import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import type { Observable } from 'rxjs';
import { AuthService } from '../../auth/auth.service';
import type { ApiResponse } from '../models/api-response.model';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly authService = inject(AuthService);
  private readonly baseUrl = '/api';

  private buildUrl(path: string): string {
    const normalizedPath = path.startsWith('/') ? path : `/${path}`;
    return `${this.baseUrl}${normalizedPath}`;
  }

  private buildHeaders(): HttpHeaders {
    const token = this.authService.getAccessToken();
    return token ? new HttpHeaders({ Authorization: `Bearer ${token}` }) : new HttpHeaders();
  }

  get<T>(path: string): Observable<ApiResponse<T>> { return this.http.get<ApiResponse<T>>(this.buildUrl(path), { headers: this.buildHeaders() }); }
  post<TRequest, TResponse>(path: string, body: TRequest): Observable<ApiResponse<TResponse>> { return this.http.post<ApiResponse<TResponse>>(this.buildUrl(path), body, { headers: this.buildHeaders() }); }
  delete<T>(path: string): Observable<ApiResponse<T>> { return this.http.delete<ApiResponse<T>>(this.buildUrl(path), { headers: this.buildHeaders() }); }
}
