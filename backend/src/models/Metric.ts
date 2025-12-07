import mongoose, { Document, Schema } from 'mongoose';

export interface IMetric extends Document {
  name: string;
  value: number;
  category: string;
  timestamp: Date;
  metadata?: Record<string, any>;
}

const MetricSchema: Schema = new Schema({
  name: {
    type: String,
    required: true,
    index: true
  },
  value: {
    type: Number,
    required: true
  },
  category: {
    type: String,
    required: true,
    index: true
  },
  metadata: {
    type: Schema.Types.Mixed,
    default: {}
  },
  timestamp: {
    type: Date,
    default: Date.now,
    index: true
  }
}, {
  timestamps: true
});

MetricSchema.index({ category: 1, timestamp: -1 });

export default mongoose.model<IMetric>('Metric', MetricSchema);

