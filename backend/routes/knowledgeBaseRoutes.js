import { Router } from 'express';
import { createArticle, deleteArticle, getArticle, listArticles, updateArticle } from '../controllers/knowledgeBaseController.js';
import { authenticate } from '../middleware/auth.js';
import { optionalAuthenticate } from '../middleware/optionalAuth.js';
import { authorizeRoles } from '../middleware/roleGuard.js';
import { validateObjectId } from '../middleware/validateObjectId.js';

const router = Router();
router.get('/', optionalAuthenticate, listArticles);
router.get('/:slug', optionalAuthenticate, getArticle);
router.post('/', authenticate, authorizeRoles('agent', 'manager'), createArticle);
router.patch('/:id', authenticate, authorizeRoles('agent', 'manager'), validateObjectId, updateArticle);
router.delete('/:id', authenticate, authorizeRoles('agent', 'manager'), validateObjectId, deleteArticle);

export default router;
