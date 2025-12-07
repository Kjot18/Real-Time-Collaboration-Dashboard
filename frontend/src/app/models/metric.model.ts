export interface Metric {
  _id: string;
  name: string;
  value: number;
  category: string;
  metadata?: Record<string, any>;
  timestamp: Date;
}

export interface MetricsResponse {
  metrics: Metric[];
  summary: {
    total: number;
    categories: string[];
    latest: Date;
  };
}

export interface ChartData {
  labels: string[];
  values: number[];
  data: Metric[];
}

export interface KPIs {
  totalUsers: number;
  totalActivities: number;
  recentActivities: number;
  metricsByCategory: Array<{
    _id: string;
    avgValue: number;
    maxValue: number;
    minValue: number;
    count: number;
  }>;
}

