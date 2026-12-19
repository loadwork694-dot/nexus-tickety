import mongoose from 'mongoose';
import { connectDatabase } from '../config/db.js';
import Ticket from '../models/Ticket.js';
import { getSlaStatus, terminalTicketStatuses } from '../utils/ticketSla.js';

const batchSize = 500;

async function backfillSlaStatus() {
  await connectDatabase();
  let operations = [];
  let updated = 0;
  const cursor = Ticket.find({ status: { $in: terminalTicketStatuses } })
    .select('_id status slaDueAt dueAt resolvedAt updatedAt slaBreached createdAt')
    .lean()
    .cursor();

  for await (const ticket of cursor) {
    operations.push({
      updateOne: {
        filter: { _id: ticket._id, status: { $in: terminalTicketStatuses } },
        update: { $set: { slaStatus: getSlaStatus(ticket) } }
      }
    });
    if (operations.length >= batchSize) {
      const result = await Ticket.bulkWrite(operations, { ordered: false });
      updated += result.modifiedCount;
      operations = [];
    }
  }

  if (operations.length) {
    const result = await Ticket.bulkWrite(operations, { ordered: false });
    updated += result.modifiedCount;
  }
  console.info(`SLA status backfill complete. Updated ${updated} terminal ticket(s).`);
}

backfillSlaStatus()
  .catch((error) => {
    console.error('SLA status backfill failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
