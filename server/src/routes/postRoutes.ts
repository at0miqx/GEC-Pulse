import { Router, Request, Response } from 'express';
import Post from '../models/Post';

const router = Router();

// GET /api/posts - List all posts with optional tag/author/type filters
router.get('/', async (req: Request, res: Response) => {
  try {
    const { tag, author, type } = req.query;
    const filter: Record<string, unknown> = {};
    if (tag && tag !== '#all' && tag !== 'all') {
      filter.streamTag = tag as string;
    }
    if (author) {
      filter.author = author as string;
    }
    if (type) {
      filter.type = type as string;
    }
    const posts = await Post.find(filter)
      .populate('author', 'name empId avatarUrl stream phase karmaXp isFrontrunner aggregateScore assignmentsCompleted totalAssignments')
      .populate('comments.author', 'name avatarUrl')
      .sort({ createdAt: -1 });
    res.json(posts);
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching posts', error });
  }
});

// POST /api/posts - Create a new post
router.post('/', async (req: Request, res: Response) => {
  try {
    const { author, type, text, streamTag } = req.body;
    const post = await Post.create({ author, type, text, streamTag: streamTag || '#all' });
    const populated = await post.populate('author', 'name empId avatarUrl stream phase karmaXp isFrontrunner aggregateScore assignmentsCompleted totalAssignments');
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: 'Server error creating post', error });
  }
});

// PATCH /api/posts/:id/upvote - Toggle upvote
router.patch('/:id/upvote', async (req: Request, res: Response) => {
  try {
    const { userId } = req.body;
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    const alreadyUpvoted = post.upvotedBy.some(
      (id) => id.toString() === userId
    );

    if (alreadyUpvoted) {
      post.upvotedBy = post.upvotedBy.filter(
        (id) => id.toString() !== userId
      );
      post.upvotes = Math.max(0, post.upvotes - 1);
    } else {
      post.upvotedBy.push(userId);
      post.upvotes += 1;
    }

    await post.save();
    const populated = await post.populate('author', 'name empId avatarUrl stream phase karmaXp isFrontrunner aggregateScore assignmentsCompleted totalAssignments');
    res.json(populated);
  } catch (error) {
    res.status(500).json({ message: 'Server error toggling upvote', error });
  }
});

// POST /api/posts/:id/comments - Add a comment
router.post('/:id/comments', async (req: Request, res: Response) => {
  try {
    const { author, text } = req.body;
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    post.comments.push({ author, text, createdAt: new Date() });
    await post.save();
    const populated = await post.populate([
      { path: 'author', select: 'name empId avatarUrl stream phase karmaXp isFrontrunner aggregateScore assignmentsCompleted totalAssignments' },
      { path: 'comments.author', select: 'name avatarUrl' },
    ]);
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: 'Server error adding comment', error });
  }
});

export default router;
