import { Injectable } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';
import { Activity } from '../models/activity.model';
import { Metric } from '../models/metric.model';

@Injectable({
  providedIn: 'root'
})
export class SocketService {
  private socket: Socket | null = null;
  private socketUrl = 'http://localhost:3000';

  constructor(private authService: AuthService) {
    this.connect();
  }

  private connect(): void {
    const token = this.authService.getToken();
    if (token) {
      this.socket = io(this.socketUrl, {
        auth: { token },
        transports: ['websocket', 'polling']
      });

      this.socket.on('connect', () => {
        console.log('Socket connected');
      });

      this.socket.on('disconnect', () => {
        console.log('Socket disconnected');
      });

      this.socket.on('connect_error', (error) => {
        console.error('Socket connection error:', error);
      });
    }
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  onActivityNew(): Observable<Activity> {
    return new Observable(observer => {
      if (this.socket) {
        this.socket.on('activity:new', (data: Activity) => {
          observer.next(data);
        });
      }
    });
  }

  onActivityUpdate(): Observable<Activity[]> {
    return new Observable(observer => {
      if (this.socket) {
        this.socket.on('activity:update', (data: Activity[]) => {
          observer.next(data);
        });
      }
    });
  }

  onMetricNew(): Observable<Metric> {
    return new Observable(observer => {
      if (this.socket) {
        this.socket.on('metric:new', (data: Metric) => {
          observer.next(data);
        });
      }
    });
  }

  subscribeToMetrics(category: string): void {
    if (this.socket) {
      this.socket.emit('subscribe:metrics', category);
    }
  }

  unsubscribeFromMetrics(category: string): void {
    if (this.socket) {
      this.socket.emit('unsubscribe:metrics', category);
    }
  }

  trackActivity(eventType: string, description: string, metadata?: any): void {
    if (this.socket) {
      this.socket.emit('activity:track', { eventType, description, metadata });
    }
  }

  reconnect(): void {
    this.disconnect();
    this.connect();
  }
}

