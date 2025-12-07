import mongoose, { Document, Schema } from 'mongoose';

export interface IActivity extends Document {
  userId: mongoose.Types.ObjectId;
  eventType: 'login' | 'page_view' | 'edit' | 'collaboration' | 'logout';
  description: string;
  metadata?: Record<string, any>;
  timestamp: Date;
}

const ActivitySchema: Schema = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  eventType: {
    type: String,
    enum: ['login', 'page_view', 'edit', 'collaboration', 'logout'],
    required: true
  },
  description: {
    type: String,
    required: true
  },
  metadata: {
    type: Schema.Types.Mixed,
    default: {}
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

ActivitySchema.index({ userId: 1, timestamp: -1 });
ActivitySchema.index({ timestamp: -1 });

export default mongoose.model<IActivity>('Activity', ActivitySchema);

