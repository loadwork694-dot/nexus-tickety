import { Router } from 'express';
import {
  createRoutingRule,
  createUser,
  dashboard,
  deleteRoutingRule,
  deleteSlaPolicy,
  getSlaPolicies,
  listRoutingRules,
  listUsers,
  setSlaPolicy,
  updateRoutingRule,
  updateUser
} from '../controllers/adminController.js';
import { authenticate } from '../middleware/auth.js';
import { authorizeRoles } from '../middleware/roleGuard.js';
import { validateObjectId } from '../middleware/validateObjectId.js';

const router = Router();
router.use(authenticate, authorizeRoles('manager'));
router.get('/dashboard', dashboard);
router.get('/users', listUsers);
router.post('/users', createUser);
router.patch('/users/:id', validateObjectId, updateUser);
router.get('/sla-policies', getSlaPolicies);
router.put('/sla-policies', setSlaPolicy);
router.delete('/sla-policies/:id', validateObjectId, deleteSlaPolicy);
router.get('/routing-rules', listRoutingRules);
router.post('/routing-rules', createRoutingRule);
router.patch('/routing-rules/:id', validateObjectId, updateRoutingRule);
router.delete('/routing-rules/:id', validateObjectId, deleteRoutingRule);

export default router;
