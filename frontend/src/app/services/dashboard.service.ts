import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { MetricsResponse, ChartData, KPIs, Metric } from '../models/metric.model';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  private apiUrl = 'http://localhost:3000/api';

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  private getHeaders(): HttpHeaders {
    const token = this.authService.getToken();
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
  }

  getMetrics(category?: string, startDate?: string, endDate?: string): Observable<MetricsResponse> {
    let url = `${this.apiUrl}/dashboard/metrics?`;
    if (category) url += `category=${category}&`;
    if (startDate) url += `startDate=${startDate}&`;
    if (endDate) url += `endDate=${endDate}&`;
    return this.http.get<MetricsResponse>(url, { headers: this.getHeaders() });
  }

  getKPIs(): Observable<KPIs> {
    return this.http.get<KPIs>(`${this.apiUrl}/dashboard/kpis`, { headers: this.getHeaders() });
  }

  getChartData(category: string, hours: number = 24): Observable<ChartData> {
    return this.http.get<ChartData>(`${this.apiUrl}/dashboard/chart-data/${category}?hours=${hours}`, {
      headers: this.getHeaders()
    });
  }

  createMetric(name: string, value: number, category: string, metadata?: any): Observable<Metric> {
    return this.http.post<Metric>(`${this.apiUrl}/dashboard/metrics`, {
      name,
      value,
      category,
      metadata
    }, { headers: this.getHeaders() });
  }
}

