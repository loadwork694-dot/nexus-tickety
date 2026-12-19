import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
  password: { type: String, required: true, select: false },
  role: { type: String, enum: ['customer', 'agent', 'manager'], default: 'customer', required: true },
  department: { type: String, trim: true, maxlength: 80, default: '' },
  isActive: { type: Boolean, default: true },
  tokenVersion: { type: Number, default: 0, select: false }
}, { timestamps: true });

userSchema.set('toJSON', {
  transform(_document, result) {
    delete result.password;
    delete result.__v;
    delete result.tokenVersion;
    return result;
  }
});

export default mongoose.model('User', userSchema);
