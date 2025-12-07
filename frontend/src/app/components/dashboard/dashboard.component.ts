import { Component, OnInit, OnDestroy, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatGridListModule } from '@angular/material/grid-list';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RouterModule } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { DashboardService } from '../../services/dashboard.service';
import { SocketService } from '../../services/socket.service';
import { AuthService } from '../../services/auth.service';
import { NotificationService } from '../../services/notification.service';
import { KPIs, Metric } from '../../models/metric.model';
import { ChartComponent } from '../chart/chart.component';
import { ActivityFeedComponent } from '../activity-feed/activity-feed.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatGridListModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatTooltipModule,
    RouterModule,
    ChartComponent,
    ActivityFeedComponent
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit, OnDestroy {
  kpis = signal<KPIs | null>(null);
  isLoading = signal(true);
  currentUser = signal(this.authService.getCurrentUser());
  private destroy$ = new Subject<void>();

  constructor(
    private dashboardService: DashboardService,
    private socketService: SocketService,
    private authService: AuthService,
    private notificationService: NotificationService
  ) {
    effect(() => {
      const user = this.currentUser();
      if (user) {
        this.socketService.trackActivity('page_view', `User ${user.name} viewed dashboard`);
      }
    });
  }

  ngOnInit(): void {
    this.loadKPIs();
    this.subscribeToRealTimeUpdates();
    this.notificationService.requestNotificationPermission();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadKPIs(): void {
    this.isLoading.set(true);
    this.dashboardService.getKPIs()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data) => {
          this.kpis.set(data);
          this.isLoading.set(false);
        },
        error: (error) => {
          this.notificationService.showError('Failed to load dashboard data');
          this.isLoading.set(false);
        }
      });
  }

  subscribeToRealTimeUpdates(): void {
    this.socketService.onMetricNew()
      .pipe(takeUntil(this.destroy$))
      .subscribe((metric: Metric) => {
        this.notificationService.showInfo(`New metric: ${metric.name} = ${metric.value}`);
        this.loadKPIs();
      });
  }

  logout(): void {
    this.authService.logout();
  }

  hasRole(role: string): boolean {
    return this.authService.hasRole(role);
  }
}

