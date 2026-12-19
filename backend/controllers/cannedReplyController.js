import { z } from 'zod';
import CannedReply from '../models/CannedReply.js';
import { sanitizeRichText } from '../utils/sanitize.js';

const schema = z.object({
  title: z.string().trim().min(2).max(120),
  shortcut: z.string().trim().toLowerCase().regex(/^\/[a-z0-9-]+$/),
  body: z.string().min(1).max(10000)
});

export async function listReplies(_req, res, next) {
  try {
    return res.json({ replies: await CannedReply.find().populate('createdBy', 'name').sort({ title: 1 }) });
  } catch (error) {
    return next(error);
  }
}

export async function createReply(req, res, next) {
  try {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: 'Validation failed', errors: parsed.error.issues });
    const reply = await CannedReply.create({ ...parsed.data, body: sanitizeRichText(parsed.data.body), createdBy: req.user._id });
    return res.status(201).json({ reply });
  } catch (error) {
    return next(error);
  }
}

export async function updateReply(req, res, next) {
  try {
    const parsed = schema.partial().safeParse(req.body);
    if (!parsed.success || !Object.keys(parsed.data || {}).length) return res.status(400).json({ message: 'Provide valid canned reply fields' });
    if (parsed.data.body) parsed.data.body = sanitizeRichText(parsed.data.body);
    const reply = await CannedReply.findByIdAndUpdate(req.params.id, parsed.data, { new: true, runValidators: true });
    if (!reply) return res.status(404).json({ message: 'Canned reply not found' });
    return res.json({ reply });
  } catch (error) {
    return next(error);
  }
}

export async function deleteReply(req, res, next) {
  try {
    const reply = await CannedReply.findByIdAndDelete(req.params.id);
    if (!reply) return res.status(404).json({ message: 'Canned reply not found' });
    return res.json({ message: 'Canned reply deleted' });
  } catch (error) {
    return next(error);
  }
}
