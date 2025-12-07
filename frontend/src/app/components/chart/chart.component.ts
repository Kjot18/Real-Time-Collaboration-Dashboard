import { Component, Input, OnInit, OnDestroy, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartData, ChartType } from 'chart.js';
import { Subject, takeUntil } from 'rxjs';
import { DashboardService } from '../../services/dashboard.service';
import { SocketService } from '../../services/socket.service';
import { ChartData as AppChartData, Metric } from '../../models/metric.model';

@Component({
  selector: 'app-chart',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatSelectModule,
    MatFormFieldModule,
    MatProgressSpinnerModule,
    BaseChartDirective
  ],
  templateUrl: './chart.component.html',
  styleUrl: './chart.component.scss'
})
export class ChartComponent implements OnInit, OnDestroy {
  @Input() category: string = 'performance';
  
  chartData = signal<ChartData<'line'>>({
    labels: [],
    datasets: []
  });
  
  chartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'top'
      },
      tooltip: {
        mode: 'index',
        intersect: false
      }
    },
    scales: {
      x: {
        display: true,
        title: {
          display: true,
          text: 'Time'
        }
      },
      y: {
        display: true,
        title: {
          display: true,
          text: 'Value'
        }
      }
    }
  };
  
  chartType: ChartType = 'line';
  isLoading = signal(true);
  hours = signal(24);
  private destroy$ = new Subject<void>();

  constructor(
    private dashboardService: DashboardService,
    private socketService: SocketService
  ) {
    effect(() => {
      this.loadChartData();
    });
  }

  ngOnInit(): void {
    this.loadChartData();
    this.subscribeToRealTimeUpdates();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.socketService.unsubscribeFromMetrics(this.category);
  }

  loadChartData(): void {
    this.isLoading.set(true);
    this.dashboardService.getChartData(this.category, this.hours())
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data: AppChartData) => {
          this.chartData.set({
            labels: data.labels.map(label => {
              const date = new Date(label);
              return date.toLocaleTimeString();
            }),
            datasets: [
              {
                data: data.values,
                label: this.category,
                borderColor: 'rgb(102, 126, 234)',
                backgroundColor: 'rgba(102, 126, 234, 0.1)',
                fill: true,
                tension: 0.4
              }
            ]
          });
          this.isLoading.set(false);
        },
        error: (error) => {
          console.error('Error loading chart data:', error);
          this.isLoading.set(false);
        }
      });
  }

  subscribeToRealTimeUpdates(): void {
    this.socketService.subscribeToMetrics(this.category);
    
    this.socketService.onMetricNew()
      .pipe(takeUntil(this.destroy$))
      .subscribe((metric: Metric) => {
        if (metric.category === this.category) {
          this.loadChartData();
        }
      });
  }

  onHoursChange(hours: number): void {
    this.hours.set(hours);
  }
}

