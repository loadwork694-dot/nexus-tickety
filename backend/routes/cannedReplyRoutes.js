import { Router } from 'express';
import { createReply, deleteReply, listReplies, updateReply } from '../controllers/cannedReplyController.js';
import { authenticate } from '../middleware/auth.js';
import { authorizeRoles } from '../middleware/roleGuard.js';
import { validateObjectId } from '../middleware/validateObjectId.js';

const router = Router();
router.use(authenticate, authorizeRoles('agent', 'manager'));
router.get('/', listReplies);
router.post('/', createReply);
router.patch('/:id', validateObjectId, updateReply);
router.delete('/:id', validateObjectId, deleteReply);

export default router;
