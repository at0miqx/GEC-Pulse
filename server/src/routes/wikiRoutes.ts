import { Router, Request, Response } from 'express';
import Wiki from '../models/Wiki';

const router = Router();

// GET /api/wiki - List articles with optional category and search filters
router.get('/', async (req: Request, res: Response) => {
  try {
    const { category, search } = req.query;
    const filter: Record<string, unknown> = {};

    if (category) {
      filter.category = category;
    }

    if (search) {
      filter.$or = [
        { title: { $regex: search as string, $options: 'i' } },
        { content: { $regex: search as string, $options: 'i' } },
      ];
    }

    const articles = await Wiki.find(filter)
      .populate('author', 'name empId avatarUrl karmaXp isFrontrunner')
      .sort({ upvotes: -1, createdAt: -1 });
    res.json(articles);
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching wiki articles', error });
  }
});

// POST /api/wiki - Create a new article
router.post('/', async (req: Request, res: Response) => {
  try {
    const { author, title, category, content } = req.body;
    const article = await Wiki.create({ author, title, category, content });
    const populated = await article.populate('author', 'name empId avatarUrl karmaXp isFrontrunner');
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: 'Server error creating article', error });
  }
});

export default router;
