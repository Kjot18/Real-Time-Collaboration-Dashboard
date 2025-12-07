import express, { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { requireRole } from '../middleware/auth';
import Metric from '../models/Metric';
import Activity from '../models/Activity';
import User from '../models/User';
import { getRedisClient } from '../config/redis';

const router = express.Router();

router.get('/metrics', async (req: AuthRequest, res: Response) => {
  try {
    const { category, startDate, endDate } = req.query;
    const cacheKey = `metrics:${category}:${startDate}:${endDate}`;
    const redis = getRedisClient();

    if (redis) {
      const cached = await redis.get(cacheKey);
      if (cached) {
        return res.json(JSON.parse(cached));
      }
    }

    const query: any = {};
    if (category) {
      query.category = category;
    }
    if (startDate || endDate) {
      query.timestamp = {};
      if (startDate) query.timestamp.$gte = new Date(startDate as string);
      if (endDate) query.timestamp.$lte = new Date(endDate as string);
    }

    const metrics = await Metric.find(query)
      .sort({ timestamp: -1 })
      .limit(1000);

    const result = {
      metrics,
      summary: {
        total: metrics.length,
        categories: [...new Set(metrics.map(m => m.category))],
        latest: metrics[0]?.timestamp
      }
    };

    if (redis) {
      await redis.setEx(cacheKey, 60, JSON.stringify(result));
    }

    res.json(result);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/kpis', async (req: AuthRequest, res: Response) => {
  try {
    const redis = getRedisClient();
    const cacheKey = 'kpis:summary';

    if (redis) {
      const cached = await redis.get(cacheKey);
      if (cached) {
        return res.json(JSON.parse(cached));
      }
    }

    const totalUsers = await User.countDocuments();
    const totalActivities = await Activity.countDocuments();
    const recentActivities = await Activity.countDocuments({
      timestamp: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }
    });

    const metrics = await Metric.aggregate([
      {
        $group: {
          _id: '$category',
          avgValue: { $avg: '$value' },
          maxValue: { $max: '$value' },
          minValue: { $min: '$value' },
          count: { $sum: 1 }
        }
      }
    ]);

    const kpis = {
      totalUsers,
      totalActivities,
      recentActivities,
      metricsByCategory: metrics
    };

    if (redis) {
      await redis.setEx(cacheKey, 30, JSON.stringify(kpis));
    }

    res.json(kpis);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/metrics', requireRole('admin', 'manager'), async (req: AuthRequest, res: Response) => {
  try {
    const { name, value, category, metadata } = req.body;

    const metric = new Metric({
      name,
      value,
      category,
      metadata: metadata || {}
    });

    await metric.save();

    const redis = getRedisClient();
    if (redis) {
      await redis.del('kpis:summary');
      await redis.del('metrics:*');
    }

    const { getIO } = require('../socket/socketHandler');
    const io = getIO();
    if (io) {
      io.emit('metric:new', metric);
    }

    res.status(201).json(metric);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/chart-data/:category', async (req: AuthRequest, res: Response) => {
  try {
    const { category } = req.params;
    const { hours = 24 } = req.query;

    const startDate = new Date(Date.now() - parseInt(hours as string) * 60 * 60 * 1000);

    const metrics = await Metric.find({
      category,
      timestamp: { $gte: startDate }
    })
      .sort({ timestamp: 1 })
      .limit(1000);

    const chartData = {
      labels: metrics.map(m => m.timestamp.toISOString()),
      values: metrics.map(m => m.value),
      data: metrics
    };

    res.json(chartData);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;

