import express, { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import Activity from '../models/Activity';
import User from '../models/User';

const router = express.Router();

router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const { limit = 50, offset = 0, eventType, userId } = req.query;

    const query: any = {};
    if (eventType) {
      query.eventType = eventType;
    }
    if (userId) {
      query.userId = userId;
    }

    const activities = await Activity.find(query)
      .populate('userId', 'name email')
      .sort({ timestamp: -1 })
      .limit(parseInt(limit as string))
      .skip(parseInt(offset as string));

    const total = await Activity.countDocuments(query);

    res.json({
      activities,
      total,
      limit: parseInt(limit as string),
      offset: parseInt(offset as string)
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', async (req: AuthRequest, res: Response) => {
  try {
    const { eventType, description, metadata } = req.body;

    const activity = new Activity({
      userId: req.user?.userId,
      eventType,
      description,
      metadata: metadata || {}
    });

    await activity.save();

    const populatedActivity = await Activity.findById(activity._id)
      .populate('userId', 'name email');

    const { getIO } = require('../socket/socketHandler');
    const io = getIO();
    if (io) {
      io.emit('activity:new', populatedActivity);
    }

    res.status(201).json(populatedActivity);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/stats', async (req: AuthRequest, res: Response) => {
  try {
    const { days = 7 } = req.query;
    const startDate = new Date(Date.now() - parseInt(days as string) * 24 * 60 * 60 * 1000);

    const stats = await Activity.aggregate([
      {
        $match: {
          timestamp: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: '$eventType',
          count: { $sum: 1 }
        }
      }
    ]);

    const totalByUser = await Activity.aggregate([
      {
        $match: {
          timestamp: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: '$userId',
          count: { $sum: 1 }
        }
      },
      {
        $sort: { count: -1 }
      },
      {
        $limit: 10
      }
    ]);

    res.json({
      byEventType: stats,
      topUsers: totalByUser
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;

