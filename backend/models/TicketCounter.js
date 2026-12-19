import mongoose from 'mongoose';

const ticketCounterSchema = new mongoose.Schema({
  _id: { type: String, default: 'ticket' },
  sequence: { type: Number, default: 1000 }
});

export default mongoose.model('TicketCounter', ticketCounterSchema);
