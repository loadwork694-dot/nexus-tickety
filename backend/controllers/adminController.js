import bcrypt from 'bcryptjs';
import { z } from 'zod';
import User from '../models/User.js';
import Ticket from '../models/Ticket.js';
import SlaPolicy from '../models/SlaPolicy.js';
import RoutingRule from '../models/RoutingRule.js';
import { serializeTickets } from '../utils/ticketSla.js';

export async function dashboard(_req, res, next) {
  try {
    const [ticketsByStatus, total, breached, agents, customers, recent] = await Promise.all([
      Ticket.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Ticket.countDocuments(),
      Ticket.countDocuments({ slaBreached: true, status: { $nin: ['resolved', 'closed'] } }),
      User.countDocuments({ role: 'agent', isActive: true }),
      User.countDocuments({ role: 'customer', isActive: true }),
      Ticket.find().populate('customerId', 'name').sort({ createdAt: -1 }).limit(8)
    ]);
    return res.json({ stats: { total, breached, agents, customers, byStatus: Object.fromEntries(ticketsByStatus.map((row) => [row._id, row.count])) }, recent: serializeTickets(recent) });
  } catch (error) {
    return next(error);
  }
}

export async function listUsers(req, res, next) {
  try {
    const filter = {};
    if (req.query.role && ['customer', 'agent', 'manager'].includes(req.query.role)) filter.role = req.query.role;
    return res.json({ users: await User.find(filter).select('-password').sort({ createdAt: -1 }).limit(200) });
  } catch (error) {
    return next(error);
  }
}

export async function createUser(req, res, next) {
  try {
    const parsed = z.object({
      name: z.string().trim().min(2).max(100),
      email: z.string().email().max(254).transform((value) => value.toLowerCase()),
      password: z.string().min(12).max(128),
      role: z.enum(['agent', 'manager']),
      department: z.string().trim().max(80).optional()
    }).safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: 'Validation failed', errors: parsed.error.issues });
    const user = await User.create({
      ...parsed.data,
      password: await bcrypt.hash(parsed.data.password, 12)
    });
    return res.status(201).json({ user });
  } catch (error) {
    return next(error);
  }
}

export async function updateUser(req, res, next) {
  try {
    const parsed = z.object({
      role: z.enum(['customer', 'agent', 'manager']).optional(),
      department: z.string().trim().max(80).optional(),
      isActive: z.boolean().optional()
    }).safeParse(req.body);
    if (!parsed.success || !Object.keys(parsed.data || {}).length) return res.status(400).json({ message: 'Provide valid account fields' });
    const user = await User.findByIdAndUpdate(req.params.id, parsed.data, { new: true, runValidators: true }).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    return res.json({ user });
  } catch (error) {
    return next(error);
  }
}

export async function getSlaPolicies(_req, res, next) {
  try {
    return res.json({ policies: await SlaPolicy.find().sort({ priority: 1 }) });
  } catch (error) {
    return next(error);
  }
}

export async function setSlaPolicy(req, res, next) {
  try {
    const parsed = z.object({
      priority: z.enum(['low', 'medium', 'high', 'urgent']),
      responseTimeMinutes: z.number().int().min(1).max(525600)
    }).safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: 'Validation failed', errors: parsed.error.issues });
    const policy = await SlaPolicy.findOneAndUpdate({ priority: parsed.data.priority }, parsed.data, { new: true, upsert: true, runValidators: true });
    return res.json({ policy });
  } catch (error) {
    return next(error);
  }
}

export async function deleteSlaPolicy(req, res, next) {
  try {
    const result = await SlaPolicy.findByIdAndDelete(req.params.id);
    if (!result) return res.status(404).json({ message: 'SLA policy not found' });
    return res.json({ message: 'SLA policy deleted' });
  } catch (error) {
    return next(error);
  }
}

export async function listRoutingRules(_req, res, next) {
  try {
    return res.json({ rules: await RoutingRule.find().populate('agentId', 'name email').sort({ createdAt: -1 }) });
  } catch (error) {
    return next(error);
  }
}

export async function createRoutingRule(req, res, next) {
  try {
    const parsed = z.object({
      category: z.string().trim().max(80).nullable().optional(),
      priority: z.enum(['low', 'medium', 'high', 'urgent']).nullable().optional(),
      department: z.string().trim().max(80).nullable().optional(),
      agentId: z.string().regex(/^[0-9a-fA-F]{24}$/).nullable().optional(),
      isActive: z.boolean().default(true)
    }).refine((value) => value.category || value.priority || value.department, 'At least one matching condition is required').safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: 'Validation failed', errors: parsed.error.issues });
    if (parsed.data.agentId) {
      const agent = await User.exists({ _id: parsed.data.agentId, role: { $in: ['agent', 'manager'] }, isActive: true });
      if (!agent) return res.status(400).json({ message: 'Routing target must be an active agent or manager' });
    }
    const rule = await RoutingRule.create({
      ...parsed.data,
      category: parsed.data.category?.toLowerCase() || null,
      department: parsed.data.department?.toLowerCase() || null
    });
    return res.status(201).json({ rule });
  } catch (error) {
    return next(error);
  }
}

export async function updateRoutingRule(req, res, next) {
  try {
    const parsed = z.object({
      category: z.string().trim().max(80).nullable().optional(),
      priority: z.enum(['low', 'medium', 'high', 'urgent']).nullable().optional(),
      department: z.string().trim().max(80).nullable().optional(),
      agentId: z.string().regex(/^[0-9a-fA-F]{24}$/).nullable().optional(),
      isActive: z.boolean().optional()
    }).safeParse(req.body);
    if (!parsed.success || !Object.keys(parsed.data || {}).length) return res.status(400).json({ message: 'Provide valid routing rule fields' });
    if (parsed.data.agentId) {
      const agent = await User.exists({ _id: parsed.data.agentId, role: { $in: ['agent', 'manager'] }, isActive: true });
      if (!agent) return res.status(400).json({ message: 'Routing target must be an active agent or manager' });
    }
    if (parsed.data.category) parsed.data.category = parsed.data.category.toLowerCase();
    if (parsed.data.department) parsed.data.department = parsed.data.department.toLowerCase();
    const rule = await RoutingRule.findByIdAndUpdate(req.params.id, parsed.data, { new: true, runValidators: true });
    if (!rule) return res.status(404).json({ message: 'Routing rule not found' });
    return res.json({ rule });
  } catch (error) {
    return next(error);
  }
}

export async function deleteRoutingRule(req, res, next) {
  try {
    const rule = await RoutingRule.findByIdAndDelete(req.params.id);
    if (!rule) return res.status(404).json({ message: 'Routing rule not found' });
    return res.json({ message: 'Routing rule deleted' });
  } catch (error) {
    return next(error);
  }
}
