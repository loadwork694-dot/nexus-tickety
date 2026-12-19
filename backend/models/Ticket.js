import mongoose from 'mongoose';

const ticketSchema = new mongoose.Schema({
  ticketId: { type: String, unique: true, index: true },
  subject: { type: String, required: true, trim: true, maxlength: 200 },
  description: { type: String, required: true, maxlength: 20000 },
  status: { type: String, enum: ['open', 'in_progress', 'pending', 'resolved', 'closed'], default: 'open', index: true },
  priority: { type: String, enum: ['low', 'medium', 'high', 'urgent'], default: 'medium', index: true },
  category: { type: String, trim: true, maxlength: 80, default: 'general', index: true },
  department: { type: String, trim: true, maxlength: 80, default: 'general', index: true },
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  assignedAgentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
  source: { type: String, enum: ['web', 'email'], default: 'web' },
  slaDueAt: { type: Date, default: null, index: true },
  firstRespondedAt: { type: Date, default: null },
  resolvedAt: { type: Date, default: null },
  closedAt: { type: Date, default: null },
  slaStatus: { type: String, enum: ['no_sla', 'on_track', 'at_risk', 'met', 'breached'], default: 'no_sla', index: true },
  slaBreached: { type: Boolean, default: false, index: true },
  slaBreachedAt: { type: Date, default: null },
  escalationLevel: { type: Number, default: 0, min: 0 },
  inboundMessageIds: { type: [String], default: [] }
}, { timestamps: true });

ticketSchema.index({ status: 1, priority: 1, updatedAt: -1 });
ticketSchema.index({ customerId: 1, createdAt: -1 });

export default mongoose.model('Ticket', ticketSchema);
