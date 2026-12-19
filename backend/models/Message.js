import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema({
  ticket: { type: mongoose.Schema.Types.ObjectId, ref: 'Ticket', required: true, index: true },
  senderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  senderRole: { type: String, enum: ['customer', 'agent', 'manager', 'system'], required: true },
  body: { type: String, required: true, maxlength: 20000 },
  isInternalNote: { type: Boolean, default: false },
  inboundMessageId: { type: String, default: null }
}, { timestamps: { createdAt: true, updatedAt: false } });

messageSchema.index({ ticket: 1, createdAt: 1 });
export default mongoose.model('Message', messageSchema);
