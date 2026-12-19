import TicketCounter from '../models/TicketCounter.js';

export async function generateTicketId() {
  const counter = await TicketCounter.findOneAndUpdate(
    { _id: 'ticket' },
    { $inc: { sequence: 1 } },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );
  return `NXT-${counter.sequence}`;
}
