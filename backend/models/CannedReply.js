import mongoose from 'mongoose';

const cannedReplySchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 120 },
  shortcut: { type: String, required: true, trim: true, lowercase: true, match: /^\/[a-z0-9-]+$/ },
  body: { type: String, required: true, maxlength: 10000 },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

cannedReplySchema.index({ shortcut: 1 }, { unique: true });
export default mongoose.model('CannedReply', cannedReplySchema);
