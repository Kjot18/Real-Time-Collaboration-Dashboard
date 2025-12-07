export interface Activity {
  _id: string;
  userId: {
    _id: string;
    name: string;
    email: string;
  };
  eventType: 'login' | 'page_view' | 'edit' | 'collaboration' | 'logout';
  description: string;
  metadata?: Record<string, any>;
  timestamp: Date;
}

export interface ActivityResponse {
  activities: Activity[];
  total: number;
  limit: number;
  offset: number;
}

