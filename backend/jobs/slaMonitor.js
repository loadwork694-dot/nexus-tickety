import cron from 'node-cron';
import Ticket from '../models/Ticket.js';
import { sendManagerAlert } from '../config/mailer.js';

export function startSlaMonitor() {
  return cron.schedule('* * * * *', async () => {
    const now = new Date();
    try {
      const breached = await Ticket.find({
        slaDueAt: { $lt: now },
        status: { $nin: ['resolved', 'closed'] },
        slaBreached: false
      }).select('_id ticketId subject priority assignedAgentId');

      for (const candidate of breached) {
        const updated = await Ticket.findOneAndUpdate(
          { _id: candidate._id, slaDueAt: { $lt: now }, status: { $nin: ['resolved', 'closed'] }, slaBreached: false },
          { $set: { slaBreached: true, slaBreachedAt: now, slaStatus: 'breached' }, $inc: { escalationLevel: 1 } },
          { new: true }
        );
        if (!updated) continue;
        try {
          await sendManagerAlert(
            `SLA breached: ${updated.ticketId}`,
            `Ticket ${updated.ticketId} (${updated.subject}) with ${updated.priority} priority has breached its SLA. Escalation level: ${updated.escalationLevel}.`
          );
        } catch (error) {
          console.error(`Failed to email SLA breach alert for ${updated.ticketId}:`, error);
        }
      }
    } catch (error) {
      console.error('SLA monitor failed:', error);
    }
  }, { timezone: 'UTC' });
}
