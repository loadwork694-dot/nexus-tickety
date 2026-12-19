import bcrypt from 'bcryptjs';
import { z } from 'zod';
import User from '../models/User.js';
import { createAccessToken } from '../utils/jwt.js';

const credentialsSchema = z.object({
  email: z.string().email().max(254).transform((value) => value.toLowerCase()),
  password: z.string().min(8).max(128)
});

export async function register(req, res, next) {
  try {
    const parsed = z.object({
      name: z.string().trim().min(2).max(100),
      email: z.string().email().max(254).transform((value) => value.toLowerCase()),
      password: z.string().min(8).max(128)
    }).safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: 'Validation failed', errors: parsed.error.issues });
    const { name, email, password } = parsed.data;
    if (await User.exists({ email })) return res.status(409).json({ message: 'An account with this email already exists' });
    const user = await User.create({ name, email, password: await bcrypt.hash(password, 12), role: 'customer' });
    return res.status(201).json({ user, token: createAccessToken(user) });
  } catch (error) {
    return next(error);
  }
}

export async function login(req, res, next) {
  try {
    const parsed = credentialsSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: 'Invalid email or password' });
    const user = await User.findOne({ email: parsed.data.email }).select('+password +tokenVersion');
    if (!user || !user.isActive || !(await bcrypt.compare(parsed.data.password, user.password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    return res.json({ user, token: createAccessToken(user) });
  } catch (error) {
    return next(error);
  }
}

export async function logout(req, res, next) {
  try {
    await User.updateOne({ _id: req.user._id }, { $inc: { tokenVersion: 1 } });
    return res.json({ message: 'Signed out successfully' });
  } catch (error) {
    return next(error);
  }
}

export function me(req, res) {
  return res.json({ user: req.user });
}
