import { Server, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import Activity from '../models/Activity';

interface AuthenticatedSocket extends Socket {
  userId?: string;
  userRole?: string;
}

let ioInstance: Server | null = null;

export const initializeSocketIO = (io: Server) => {
  ioInstance = io;
  io.use((socket: AuthenticatedSocket, next) => {
    const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.split(' ')[1];

    if (!token) {
      return next(new Error('Authentication error'));
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key') as any;
      socket.userId = decoded.userId;
      socket.userRole = decoded.role;
      next();
    } catch (error) {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', (socket: AuthenticatedSocket) => {
    console.log(`User connected: ${socket.userId}`);

    socket.join(`user:${socket.userId}`);
    if (socket.userRole === 'admin' || socket.userRole === 'manager') {
      socket.join('admin');
    }

    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.userId}`);
    });

    socket.on('subscribe:metrics', (category: string) => {
      socket.join(`metrics:${category}`);
    });

    socket.on('unsubscribe:metrics', (category: string) => {
      socket.leave(`metrics:${category}`);
    });

    socket.on('activity:track', async (data: { eventType: string; description: string; metadata?: any }) => {
      try {
        const activity = new Activity({
          userId: socket.userId,
          eventType: data.eventType,
          description: data.description,
          metadata: data.metadata || {}
        });

        await activity.save();

        const populatedActivity = await Activity.findById(activity._id)
          .populate('userId', 'name email');

        io.emit('activity:new', populatedActivity);
      } catch (error) {
        console.error('Error tracking activity:', error);
      }
    });
  });

  setInterval(async () => {
    if (ioInstance) {
      const recentActivities = await Activity.find()
        .sort({ timestamp: -1 })
        .limit(10)
        .populate('userId', 'name email');

      ioInstance.emit('activity:update', recentActivities);
    }
  }, 5000);
};

export const getIO = (): Server | null => {
  return ioInstance;
};

