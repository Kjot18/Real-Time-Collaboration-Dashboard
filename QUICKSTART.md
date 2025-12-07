# Quick Start Guide

## Prerequisites
- Node.js 20+ installed
- MongoDB running (or use Docker)
- npm or yarn package manager

## Step 1: Install Dependencies

```bash
# Install all dependencies (root, frontend, and backend)
npm run install:all
```

Or install separately:
```bash
npm install
cd backend && npm install
cd ../frontend && npm install
```

## Step 2: Set Up Environment Variables

Copy the example environment file:
```bash
cp backend/.env.example backend/.env
```

Edit `backend/.env` and update the JWT_SECRET:
```env
JWT_SECRET=your-super-secret-jwt-key-change-in-production
```

## Step 3: Start MongoDB

**Option A: Using Docker**
```bash
docker run -d -p 27017:27017 --name mongo mongo:7
```

**Option B: Using Homebrew (macOS)**
```bash
brew services start mongodb-community
```

**Option C: Using systemd (Linux)**
```bash
sudo systemctl start mongod
```

## Step 4: Start Development Servers

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm start
```

## Step 5: Access the Application

- Frontend: http://localhost:4200
- Backend API: http://localhost:3000
- Health Check: http://localhost:3000/api/health

## Step 6: Create Your First User

1. Navigate to http://localhost:4200
2. Click on the "Register" tab
3. Fill in:
   - Name: Your Name
   - Email: your@email.com
   - Password: (at least 6 characters)
4. Click "Register"

You'll be automatically logged in and redirected to the dashboard.

## Testing the Real-Time Features

1. Open the dashboard in two different browser windows
2. In one window, use the browser console to create a test metric:
   ```javascript
   fetch('http://localhost:3000/api/dashboard/metrics', {
     method: 'POST',
     headers: {
       'Content-Type': 'application/json',
       'Authorization': 'Bearer YOUR_TOKEN_HERE'
     },
     body: JSON.stringify({
       name: 'Test Metric',
       value: Math.random() * 100,
       category: 'performance'
     })
   })
   ```
3. Watch the dashboard update in real-time in both windows

## Docker Quick Start

If you prefer using Docker:

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

## Troubleshooting

### Backend won't start
- Check if MongoDB is running: `mongosh` or `mongo`
- Verify port 3000 is not in use
- Check `backend/.env` file exists

### Frontend won't start
- Verify Node.js version: `node --version` (should be 20+)
- Clear node_modules and reinstall: `rm -rf node_modules && npm install`
- Check if port 4200 is available

### WebSocket connection issues
- Verify backend is running on port 3000
- Check CORS settings in `backend/src/server.ts`
- Ensure FRONTEND_URL in `.env` matches your frontend URL

### Database connection errors
- Verify MongoDB is running
- Check MONGODB_URI in `backend/.env`
- Try connecting manually: `mongosh mongodb://localhost:27017/dashboard`

## Next Steps

- Read the full [README.md](README.md) for detailed documentation
- Explore the API endpoints
- Customize the dashboard components
- Add your own metrics and categories
- Configure Redis for caching (optional)

