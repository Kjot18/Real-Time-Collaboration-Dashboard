import { Component, OnInit, OnDestroy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatButtonModule } from '@angular/material/button';
import { Subject, takeUntil } from 'rxjs';
import { ActivityService } from '../../services/activity.service';
import { SocketService } from '../../services/socket.service';
import { Activity } from '../../models/activity.model';

@Component({
  selector: 'app-activity-feed',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatListModule,
    MatIconModule,
    MatChipsModule,
    MatProgressSpinnerModule,
    MatButtonModule
  ],
  templateUrl: './activity-feed.component.html',
  styleUrl: './activity-feed.component.scss'
})
export class ActivityFeedComponent implements OnInit, OnDestroy {
  activities = signal<Activity[]>([]);
  isLoading = signal(true);
  private destroy$ = new Subject<void>();

  constructor(
    private activityService: ActivityService,
    private socketService: SocketService
  ) {}

  ngOnInit(): void {
    this.loadActivities();
    this.subscribeToRealTimeUpdates();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadActivities(): void {
    this.isLoading.set(true);
    this.activityService.getActivities(20, 0)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          this.activities.set(response.activities);
          this.isLoading.set(false);
        },
        error: (error) => {
          console.error('Error loading activities:', error);
          this.isLoading.set(false);
        }
      });
  }

  subscribeToRealTimeUpdates(): void {
    this.socketService.onActivityNew()
      .pipe(takeUntil(this.destroy$))
      .subscribe((activity: Activity) => {
        const current = this.activities();
        this.activities.set([activity, ...current].slice(0, 20));
      });

    this.socketService.onActivityUpdate()
      .pipe(takeUntil(this.destroy$))
      .subscribe((activities: Activity[]) => {
        this.activities.set(activities);
      });
  }

  getEventIcon(eventType: string): string {
    const icons: Record<string, string> = {
      login: 'login',
      logout: 'logout',
      page_view: 'visibility',
      edit: 'edit',
      collaboration: 'people'
    };
    return icons[eventType] || 'info';
  }

  getEventColor(eventType: string): string {
    const colors: Record<string, string> = {
      login: 'primary',
      logout: 'warn',
      page_view: 'accent',
      edit: 'primary',
      collaboration: 'accent'
    };
    return colors[eventType] || '';
  }

  formatTimestamp(timestamp: Date | string): string {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
    if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    if (days < 7) return `${days} day${days > 1 ? 's' : ''} ago`;
    return date.toLocaleDateString();
  }
}

