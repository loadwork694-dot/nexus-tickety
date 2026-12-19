import { z } from 'zod';
import KnowledgeBase from '../models/KnowledgeBase.js';
import { sanitizeRichText } from '../utils/sanitize.js';

const schema = z.object({
  title: z.string().trim().min(3).max(200),
  slug: z.string().trim().toLowerCase().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(200),
  content: z.string().min(1).max(50000),
  category: z.string().trim().max(80).default('General'),
  isPublished: z.boolean().default(false)
});

export async function listArticles(req, res, next) {
  try {
    const filter = req.user && ['agent', 'manager'].includes(req.user.role) ? {} : { isPublished: true };
    if (req.query.search) {
      const term = req.query.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').slice(0, 100);
      filter.$or = [{ title: new RegExp(term, 'i') }, { content: new RegExp(term, 'i') }, { category: new RegExp(term, 'i') }];
    }
    if (req.query.category) filter.category = req.query.category;
    return res.json({ articles: await KnowledgeBase.find(filter).populate('authorId', 'name').sort({ updatedAt: -1 }) });
  } catch (error) {
    return next(error);
  }
}

export async function getArticle(req, res, next) {
  try {
    const article = await KnowledgeBase.findOne({ slug: req.params.slug });
    if (!article || (!article.isPublished && !['agent', 'manager'].includes(req.user?.role))) {
      return res.status(404).json({ message: 'Article not found' });
    }
    return res.json({ article });
  } catch (error) {
    return next(error);
  }
}

export async function createArticle(req, res, next) {
  try {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: 'Validation failed', errors: parsed.error.issues });
    const article = await KnowledgeBase.create({
      ...parsed.data,
      content: sanitizeRichText(parsed.data.content),
      authorId: req.user._id
    });
    return res.status(201).json({ article });
  } catch (error) {
    return next(error);
  }
}

export async function updateArticle(req, res, next) {
  try {
    const parsed = schema.partial().safeParse(req.body);
    if (!parsed.success || !Object.keys(parsed.data || {}).length) return res.status(400).json({ message: 'Provide valid article fields' });
    if (parsed.data.content) parsed.data.content = sanitizeRichText(parsed.data.content);
    const article = await KnowledgeBase.findByIdAndUpdate(req.params.id, parsed.data, { new: true, runValidators: true });
    if (!article) return res.status(404).json({ message: 'Article not found' });
    return res.json({ article });
  } catch (error) {
    return next(error);
  }
}

export async function deleteArticle(req, res, next) {
  try {
    const article = await KnowledgeBase.findByIdAndDelete(req.params.id);
    if (!article) return res.status(404).json({ message: 'Article not found' });
    return res.json({ message: 'Article deleted' });
  } catch (error) {
    return next(error);
  }
}
