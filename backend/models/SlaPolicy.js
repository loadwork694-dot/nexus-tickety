import mongoose from 'mongoose';

const slaPolicySchema = new mongoose.Schema({
  priority: { type: String, enum: ['low', 'medium', 'high', 'urgent'], required: true, unique: true },
  responseTimeMinutes: { type: Number, required: true, min: 1, max: 525600 }
}, { timestamps: true });

export default mongoose.model('SlaPolicy', slaPolicySchema);
