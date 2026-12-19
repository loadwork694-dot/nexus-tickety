import { Router } from 'express';
import { addReply, createTicket, getTicket, listTickets, updateTicket } from '../controllers/ticketController.js';
import { authenticate } from '../middleware/auth.js';
import { validateObjectId } from '../middleware/validateObjectId.js';

const router = Router();
router.use(authenticate);
router.get('/', listTickets);
router.post('/', createTicket);
router.get('/:id', validateObjectId, getTicket);
router.post('/:id/messages', validateObjectId, addReply);
router.patch('/:id', validateObjectId, updateTicket);

export default router;
