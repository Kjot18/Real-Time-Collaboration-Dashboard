# Real-Time Collaboration Dashboard

Enterprise-grade web dashboard that provides live analytics, notifications, and user activity tracking for multiple applications. Designed to give stakeholders and team members real-time insights, task monitoring, and actionable alerts across devices.

## Tech Stack

### Frontend
- **Angular** (latest version) - Modern web framework
- **RxJS** - Reactive programming
- **Angular Material** - UI component library
- **Chart.js** - Interactive data visualizations
- **Socket.io Client** - Real-time WebSocket communication

### Backend
- **Node.js** with **Express.js** - RESTful API server
- **Socket.io** - WebSocket server for real-time communication
- **TypeScript** - Type-safe development

### Database
- **MongoDB** - Primary database for user data, activity logs, and metrics
- **PostgreSQL** - Optional alternative database (configured but not default)

### Authentication & Security
- **JWT** (JSON Web Tokens) - Stateless authentication
- **Role-Based Access Control (RBAC)** - Admin, Manager, User roles
- **Helmet** - Security headers
- **CORS** - Cross-origin resource sharing

### Other Tools
- **Docker** - Containerization
- **NGINX** - Reverse proxy and load balancing
- **Redis** - Optional caching for real-time metrics

## Features

### Real-Time Data Visualization
- Live charts, graphs, and KPIs that update automatically using WebSockets
- Drill-down capability to explore metrics in detail
- Customizable dashboards per user or team role
- Multiple time range options (6 hours to 7 days)

### User Activity Tracking
- Monitors logins, page views, edits, and collaboration events
- Activity feed with timestamps, user info, and event type
- Real-time activity updates via WebSocket
- Activity statistics and analytics

### Role-Based Views and Permissions
- Different dashboards for admins, managers, and regular users
- Access control at component level (e.g., some charts only visible to managers)
- Route guards for protected pages
- Permission-based API access

### Push Notifications and Alerts
- Desktop/browser notifications for critical updates or workflow changes
- Real-time badge counters and alert banners
- Toast notifications for user actions
- WebSocket-based alert system

### Responsive Design
- Fully mobile and tablet optimized using Angular Material
- Dynamic layout that adjusts charts and tables for small screens
- CSS Grid and Flexbox for responsive layouts

### Scalability & Performance
- Efficient WebSocket architecture supporting multiple simultaneous users
- Optimized data fetching with RxJS operators
- Redis caching for frequently accessed metrics (optional)
- Virtual scrolling ready for large datasets

## Getting Started

### Prerequisites
- Node.js 20+ and npm
- MongoDB (or PostgreSQL)
- Docker and Docker Compose (optional, for containerized deployment)

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd Real-Time-Collaboration-Dashboard
```

2. Install dependencies:
```bash
npm run install:all
```

Or install separately:
```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

3. Configure environment variables:

Backend (create `backend/.env`):
```env
PORT=3000
NODE_ENV=development
FRONTEND_URL=http://localhost:4200
JWT_SECRET=your-super-secret-jwt-key-change-in-production
DB_TYPE=mongodb
MONGODB_URI=mongodb://localhost:27017/dashboard
REDIS_ENABLED=false
REDIS_URL=redis://localhost:6379
```

4. Start MongoDB (if not using Docker):
```bash
# macOS
brew services start mongodb-community

# Linux
sudo systemctl start mongod

# Or use Docker
docker run -d -p 27017:27017 --name mongo mongo:7
```

5. Start the development servers:

Terminal 1 - Backend:
```bash
cd backend
npm run dev
```

Terminal 2 - Frontend:
```bash
cd frontend
npm start
```

6. Access the application:
- Frontend: http://localhost:4200
- Backend API: http://localhost:3000
- API Health Check: http://localhost:3000/api/health

### Docker Deployment

1. Build and start all services:
```bash
docker-compose up -d
```

2. Access the application:
- Frontend: http://localhost:4200
- Backend API: http://localhost:3000
- NGINX (if configured): http://localhost

3. Stop services:
```bash
docker-compose down
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user

### Dashboard
- `GET /api/dashboard/metrics` - Get metrics (query params: category, startDate, endDate)
- `GET /api/dashboard/kpis` - Get KPI summary
- `GET /api/dashboard/chart-data/:category` - Get chart data for a category
- `POST /api/dashboard/metrics` - Create new metric (admin/manager only)

### Activity
- `GET /api/activity` - Get activities (query params: limit, offset, eventType, userId)
- `POST /api/activity` - Track new activity
- `GET /api/activity/stats` - Get activity statistics

### WebSocket Events

#### Client to Server
- `subscribe:metrics` - Subscribe to metric updates for a category
- `unsubscribe:metrics` - Unsubscribe from metric updates
- `activity:track` - Track a new activity event

#### Server to Client
- `metric:new` - New metric created
- `activity:new` - New activity logged
- `activity:update` - Activity feed update

## Project Structure

```
Real-Time-Collaboration-Dashboard/
├── backend/
│   ├── src/
│   │   ├── config/          # Database and Redis configuration
│   │   ├── middleware/      # Auth and error handling middleware
│   │   ├── models/           # Database models (User, Activity, Metric)
│   │   ├── routes/          # API route handlers
│   │   ├── socket/          # WebSocket handlers
│   │   └── server.ts         # Express server setup
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── components/  # Angular components
│   │   │   ├── guards/     # Route guards
│   │   │   ├── interceptors/# HTTP interceptors
│   │   │   ├── models/      # TypeScript interfaces
│   │   │   └── services/    # Angular services
│   │   └── styles.scss      # Global styles
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml
├── nginx.conf
└── README.md
```

## User Roles

- **Admin**: Full access to all features, can create metrics, view all data
- **Manager**: Can view advanced metrics, create metrics, limited admin features
- **User**: Standard user with basic dashboard access and activity tracking

## Development

### Backend Development
```bash
cd backend
npm run dev  # Uses nodemon for auto-reload
```

### Frontend Development
```bash
cd frontend
npm start  # Angular dev server with hot reload
```

### Building for Production

Backend:
```bash
cd backend
npm run build
npm start
```

Frontend:
```bash
cd frontend
npm run build
# Output in dist/frontend/
```

## Future Extensions

- Integration with third-party analytics APIs (e.g., Jira, Confluence, internal APIs)
- Export dashboard data to PDF/Excel for reporting
- Advanced filtering and search capabilities
- Custom dashboard widget builder
- Multi-tenant support
- Advanced analytics and machine learning insights

## Security Considerations

- Change `JWT_SECRET` in production
- Use HTTPS in production
- Implement rate limiting
- Add input validation and sanitization
- Regular security audits
- Keep dependencies updated

## License

MIT

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## Support

For issues and questions, please open an issue on the repository.

