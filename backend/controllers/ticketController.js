import { z } from 'zod';
import Ticket from '../models/Ticket.js';
import Message from '../models/Message.js';
import User from '../models/User.js';
import { resolveTicketDefaults } from '../utils/ticketService.js';
import { canAccessTicket } from '../utils/ticketAccess.js';
import { generateTicketId } from '../utils/generateTicketId.js';
import { sanitizeRichText } from '../utils/sanitize.js';
import { sendEmail } from '../config/mailer.js';
import { staffPriorityUpdateRequested } from '../utils/ticketUpdatePolicy.js';
import { getSlaStatus, serializeTicket, serializeTickets, setTicketStatus } from '../utils/ticketSla.js';

const priorities = ['low', 'medium', 'high', 'urgent'];
const prioritySchema = z.enum(priorities);
const ticketInput = z.object({
  subject: z.string().trim().min(3).max(200),
  description: z.string().min(1).max(20000),
  priority: prioritySchema.default('medium'),
  category: z.string().trim().min(1).max(80).default('general'),
  department: z.string().trim().min(1).max(80).default('general')
});
const replyInput = z.object({
  body: z.string().min(1).max(20000),
  isInternalNote: z.boolean().default(false)
});
const statuses = ['open', 'in_progress', 'pending', 'resolved', 'closed'];

export async function listTickets(req, res, next) {
  try {
    const filter = {};
    if (req.user.role === 'customer') filter.customerId = req.user._id;
    if (req.user.role === 'agent') {
      filter.$or = [{ assignedAgentId: req.user._id }];
      if (req.user.department) filter.$or.push({ department: new RegExp(`^${escapeRegex(req.user.department)}$`, 'i') });
    }
    if (statuses.includes(req.query.status)) filter.status = req.query.status;
    if (priorities.includes(req.query.priority)) filter.priority = req.query.priority;
    if (req.query.breached === 'true') filter.slaBreached = true;
    if (req.query.breached === 'false') filter.slaBreached = false;
    if (req.query.search) {
      const search = escapeRegex(req.query.search.slice(0, 100));
      filter.$and = [...(filter.$and || []), { $or: [{ subject: new RegExp(search, 'i') }, { ticketId: new RegExp(search, 'i') }] }];
    }
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 25));
    const [tickets, total] = await Promise.all([
      Ticket.find(filter).populate('customerId', 'name email').populate('assignedAgentId', 'name email')
        .sort({ updatedAt: -1 }).skip((page - 1) * limit).limit(limit),
      Ticket.countDocuments(filter)
    ]);
    return res.json({ tickets: serializeTickets(tickets), pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (error) {
    return next(error);
  }
}

export async function createTicket(req, res, next) {
  try {
    const parsed = ticketInput.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: 'Validation failed', errors: parsed.error.issues });
    const { subject, description, priority, category, department } = parsed.data;
    const defaults = await resolveTicketDefaults({ category, department, priority });
    const ticket = await Ticket.create({
      ticketId: await generateTicketId(),
      subject,
      description: sanitizeRichText(description),
      priority,
      category,
      customerId: req.user._id,
      ...defaults
    });
    ticket.slaStatus = getSlaStatus(ticket);
    await ticket.save();
    await Message.create({
      ticket: ticket._id,
      senderId: req.user._id,
      senderRole: req.user.role,
      body: sanitizeRichText(description)
    });
    const assigned = defaults.assignedAgentId ? await User.findById(defaults.assignedAgentId) : null;
    if (assigned) await sendEmail({
      to: assigned.email,
      subject: `New ticket ${ticket.ticketId}`,
      text: `${subject}\n\n${description}`
    });
    return res.status(201).json({ ticket: serializeTicket(ticket) });
  } catch (error) {
    return next(error);
  }
}

export async function getTicket(req, res, next) {
  try {
    const ticket = await Ticket.findById(req.params.id)
      .populate('customerId', 'name email')
      .populate('assignedAgentId', 'name email');
    if (!ticket) return res.status(404).json({ message: 'Ticket not found' });
    if (!canAccessTicket(req.user, ticket)) return res.status(403).json({ message: 'You cannot access this ticket' });
    const messageFilter = { ticket: ticket._id };
    if (req.user.role === 'customer') messageFilter.isInternalNote = false;
    const messages = await Message.find(messageFilter).populate('senderId', 'name role').sort({ createdAt: 1 });
    return res.json({ ticket: serializeTicket(ticket), messages });
  } catch (error) {
    return next(error);
  }
}

export async function addReply(req, res, next) {
  try {
    const parsed = replyInput.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: 'Validation failed', errors: parsed.error.issues });
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ message: 'Ticket not found' });
    if (!canAccessTicket(req.user, ticket)) return res.status(403).json({ message: 'You cannot reply to this ticket' });
    if (ticket.status === 'closed') return res.status(409).json({ message: 'Closed tickets cannot receive replies' });
    if (parsed.data.isInternalNote && req.user.role === 'customer') {
      return res.status(403).json({ message: 'Customers cannot add internal notes' });
    }
    const body = sanitizeRichText(parsed.data.body);
    const message = await Message.create({
      ticket: ticket._id,
      senderId: req.user._id,
      senderRole: req.user.role,
      body,
      isInternalNote: parsed.data.isInternalNote
    });
    if (!parsed.data.isInternalNote && ['agent', 'manager'].includes(req.user.role) && !ticket.firstRespondedAt) {
      ticket.firstRespondedAt = new Date();
    }
    if (req.user.role === 'customer' && ticket.status === 'resolved') setTicketStatus(ticket, 'open');
    ticket.updatedAt = new Date();
    ticket.slaStatus = getSlaStatus(ticket);
    await ticket.save();
    if (!parsed.data.isInternalNote) {
      const customer = await User.findById(ticket.customerId);
      if (customer && customer._id.toString() !== req.user._id.toString()) {
        await sendEmail({ to: customer.email, subject: `Update on ${ticket.ticketId}`, text: `${req.user.name} replied to your ticket.` });
      }
    }
    return res.status(201).json({ message });
  } catch (error) {
    return next(error);
  }
}

export async function updateTicket(req, res, next) {
  try {
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ message: 'Ticket not found' });
    if (!canAccessTicket(req.user, ticket)) return res.status(403).json({ message: 'You cannot update this ticket' });
    if (staffPriorityUpdateRequested(req.user, req.body)) {
      return res.status(403).json({ message: 'Only customers may set ticket priority when creating a ticket' });
    }
    if (req.user.role === 'customer') {
      const parsed = z.object({ status: z.enum(['resolved', 'open']) }).safeParse(req.body);
      if (!parsed.success) return res.status(403).json({ message: 'Customers may only resolve or reopen their tickets' });
      setTicketStatus(ticket, parsed.data.status);
    } else {
      if (req.user.role !== 'manager' && Object.hasOwn(req.body, 'assignedAgentId')) {
        return res.status(403).json({ message: 'Only managers can change ticket assignments' });
      }
      const parsed = z.object({
        status: z.enum(statuses).optional(),
        assignedAgentId: z.string().regex(/^[0-9a-fA-F]{24}$/).nullable().optional()
      }).safeParse(req.body);
      if (!parsed.success || Object.keys(parsed.data || {}).length === 0) {
        return res.status(400).json({ message: 'Provide a valid status, priority, or assignee update' });
      }
      if (parsed.data.assignedAgentId) {
        const agent = await User.findOne({ _id: parsed.data.assignedAgentId, role: { $in: ['agent', 'manager'] }, isActive: true });
        if (!agent) return res.status(400).json({ message: 'Assigned user must be an active agent or manager' });
        ticket.assignedAgentId = agent._id;
      } else if (parsed.data.assignedAgentId === null) ticket.assignedAgentId = null;
      if (parsed.data.status) {
        setTicketStatus(ticket, parsed.data.status);
      }
    }
    ticket.slaStatus = getSlaStatus(ticket);
    await ticket.save();
    return res.json({ ticket: serializeTicket(ticket) });
  } catch (error) {
    return next(error);
  }
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
