import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { env } from '../config/env.js';

export async function authenticate(req, res, next) {
  const token = req.get('authorization')?.replace(/^Bearer\s+/i, '');
  if (!token) return res.status(401).json({ message: 'Authentication required' });

  try {
    const payload = jwt.verify(token, env.JWT_SECRET);
    const user = await User.findById(payload.sub).select('-password +tokenVersion');
    if (!user || !user.isActive) return res.status(401).json({ message: 'Account is unavailable' });
    if (Number(payload.ver || 0) !== user.tokenVersion) return res.status(401).json({ message: 'Access token has been revoked' });
    req.user = user;
    return next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Invalid or expired access token' });
    }
    return next(error);
  }
}
