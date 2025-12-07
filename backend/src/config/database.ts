import mongoose from 'mongoose';
import { Pool } from 'pg';

let pgPool: Pool | null = null;

export const connectDatabase = async () => {
  const dbType = process.env.DB_TYPE || 'mongodb';
  
  if (dbType === 'mongodb') {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/dashboard';
    try {
      await mongoose.connect(mongoUri);
      console.log('MongoDB connected successfully');
    } catch (error) {
      console.error('MongoDB connection error:', error);
      throw error;
    }
  } else if (dbType === 'postgresql') {
    pgPool = new Pool({
      host: process.env.PG_HOST || 'localhost',
      port: parseInt(process.env.PG_PORT || '5432'),
      database: process.env.PG_DATABASE || 'dashboard',
      user: process.env.PG_USER || 'postgres',
      password: process.env.PG_PASSWORD || 'postgres',
    });
    
    try {
      await pgPool.query('SELECT NOW()');
      console.log('PostgreSQL connected successfully');
    } catch (error) {
      console.error('PostgreSQL connection error:', error);
      throw error;
    }
  }
};

export const getPostgresPool = () => {
  if (!pgPool) {
    throw new Error('PostgreSQL pool not initialized');
  }
  return pgPool;
};

