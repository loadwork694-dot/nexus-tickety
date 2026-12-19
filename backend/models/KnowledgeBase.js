import mongoose from 'mongoose';

const knowledgeBaseSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 200 },
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
  content: { type: String, required: true, maxlength: 50000 },
  category: { type: String, trim: true, maxlength: 80, default: 'General' },
  isPublished: { type: Boolean, default: false },
  authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

export default mongoose.model('KnowledgeBase', knowledgeBaseSchema);
