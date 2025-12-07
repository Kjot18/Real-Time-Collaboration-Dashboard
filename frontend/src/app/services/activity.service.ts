import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Activity, ActivityResponse } from '../models/activity.model';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class ActivityService {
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

  getActivities(limit: number = 50, offset: number = 0, eventType?: string, userId?: string): Observable<ActivityResponse> {
    let params = new HttpParams()
      .set('limit', limit.toString())
      .set('offset', offset.toString());
    
    if (eventType) params = params.set('eventType', eventType);
    if (userId) params = params.set('userId', userId);

    return this.http.get<ActivityResponse>(`${this.apiUrl}/activity`, {
      headers: this.getHeaders(),
      params
    });
  }

  trackActivity(eventType: string, description: string, metadata?: any): Observable<Activity> {
    return this.http.post<Activity>(`${this.apiUrl}/activity`, {
      eventType,
      description,
      metadata
    }, { headers: this.getHeaders() });
  }

  getActivityStats(days: number = 7): Observable<any> {
    return this.http.get(`${this.apiUrl}/activity/stats?days=${days}`, {
      headers: this.getHeaders()
    });
  }
}

