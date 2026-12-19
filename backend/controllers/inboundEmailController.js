import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { env } from '../config/env.js';
import User from '../models/User.js';
import Ticket from '../models/Ticket.js';
import Message from '../models/Message.js';
import { generateTicketId } from '../utils/generateTicketId.js';
import { resolveTicketDefaults } from '../utils/ticketService.js';
import { sanitizeRichText } from '../utils/sanitize.js';
import { sendEmail } from '../config/mailer.js';

export async function receiveInboundEmail(req, res, next) {
  try {
    const raw = req.body;
    if (!Buffer.isBuffer(raw)) return res.status(400).json({ message: 'Expected a raw JSON request body' });
    const signature = req.get('x-webhook-signature') || '';
    const expected = crypto.createHmac('sha256', env.INBOUND_EMAIL_SECRET).update(raw).digest('hex');
    const suppliedBytes = Buffer.from(signature.replace(/^sha256=/, ''), 'hex');
    const expectedBytes = Buffer.from(expected, 'hex');
    if (suppliedBytes.length !== expectedBytes.length || !crypto.timingSafeEqual(suppliedBytes, expectedBytes)) {
      return res.status(401).json({ message: 'Invalid webhook signature' });
    }

    let payload;
    try {
      payload = JSON.parse(raw.toString('utf8'));
    } catch {
      return res.status(400).json({ message: 'Webhook body must be valid JSON' });
    }
    const email = String(payload.from?.email || payload.from || '').trim().toLowerCase();
    const subject = String(payload.subject || '').trim().slice(0, 200);
    const text = String(payload.text || payload.html || '').trim();
    const messageId = String(payload.messageId || '').trim().slice(0, 500);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !subject || !text || !messageId) {
      return res.status(400).json({ message: 'Email must include a valid from, subject, text/html, and messageId' });
    }
    if (await Message.exists({ inboundMessageId: messageId })) return res.json({ accepted: true, duplicate: true });

    let customer = await User.findOne({ email });
    if (customer && customer.role !== 'customer') {
      return res.status(409).json({ message: 'Inbound sender email belongs to a non-customer account' });
    }
    if (!customer) {
      const randomPassword = crypto.randomBytes(32).toString('hex');
      customer = await User.create({
        name: String(payload.from?.name || email.split('@')[0]).slice(0, 100),
        email,
        password: await bcrypt.hash(randomPassword, 12),
        role: 'customer'
      });
    }

    const referencedId = subject.match(/\bNXT-\d+\b/i)?.[0]?.toUpperCase();
    let ticket = referencedId ? await Ticket.findOne({ ticketId: referencedId, customerId: customer._id }) : null;
    if (ticket) {
      await Message.create({
        ticket: ticket._id,
        senderRole: 'customer',
        body: sanitizeRichText(text),
        inboundMessageId: messageId
      });
      ticket.updatedAt = new Date();
      if (ticket.status === 'resolved') ticket.status = 'open';
      await ticket.save();
    } else {
      const category = 'general';
      const priority = 'medium';
      const defaults = await resolveTicketDefaults({ category, priority });
      ticket = await Ticket.create({
        ticketId: await generateTicketId(),
        subject: subject.replace(/\s*\bNXT-\d+\b\s*/ig, ' ').trim() || subject,
        description: sanitizeRichText(text),
        category,
        priority,
        customerId: customer._id,
        source: 'email',
        inboundMessageIds: [messageId],
        ...defaults
      });
      await Message.create({
        ticket: ticket._id,
        senderRole: 'customer',
        body: sanitizeRichText(text),
        inboundMessageId: messageId
      });
      await sendEmail({
        to: email,
        subject: `We received your request (${ticket.ticketId})`,
        text: `Your support request has been created. Reply to this email to continue the conversation. Reference: ${ticket.ticketId}`
      });
    }
    return res.status(202).json({ accepted: true, ticketId: ticket.ticketId });
  } catch (error) {
    return next(error);
  }
}
