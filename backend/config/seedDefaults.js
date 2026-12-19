import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import SlaPolicy from '../models/SlaPolicy.js';
import TicketCounter from '../models/TicketCounter.js';
import { env } from './env.js';

const defaultPolicies = [
  { priority: 'low', responseTimeMinutes: 4320 },
  { priority: 'medium', responseTimeMinutes: 1440 },
  { priority: 'high', responseTimeMinutes: 240 },
  { priority: 'urgent', responseTimeMinutes: 60 }
];

export async function seedDefaults() {
  await TicketCounter.updateOne({ _id: 'ticket' }, { $setOnInsert: { sequence: 1000 } }, { upsert: true });
  await SlaPolicy.bulkWrite(defaultPolicies.map((policy) => ({
    updateOne: {
      filter: { priority: policy.priority },
      update: { $setOnInsert: policy },
      upsert: true
    }
  })));

  if (!env.BOOTSTRAP_ADMIN_EMAIL) return;
  const existing = await User.findOne({ email: env.BOOTSTRAP_ADMIN_EMAIL.toLowerCase() });
  if (existing) {
    if (existing.role !== 'manager') throw new Error('Bootstrap admin email already belongs to a non-manager account');
    return;
  }
  await User.create({
    name: env.BOOTSTRAP_ADMIN_NAME,
    email: env.BOOTSTRAP_ADMIN_EMAIL,
    password: await bcrypt.hash(env.BOOTSTRAP_ADMIN_PASSWORD, 12),
    role: 'manager'
  });
  console.info('Created bootstrap manager account');
}
