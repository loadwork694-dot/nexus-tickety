import mongoose from 'mongoose';

const routingRuleSchema = new mongoose.Schema({
  category: { type: String, trim: true, lowercase: true, default: null },
  priority: { type: String, enum: ['low', 'medium', 'high', 'urgent'], default: null },
  department: { type: String, trim: true, default: null },
  agentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

export default mongoose.model('RoutingRule', routingRuleSchema);
