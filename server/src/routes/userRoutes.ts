import { Router, Request, Response } from 'express';
import User from '../models/User';

const router = Router();

// GET /api/users - List all users
router.get('/', async (_req: Request, res: Response) => {
  try {
    const users = await User.find().sort({ name: 1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching users', error });
  }
});

// GET /api/users/frontrunners - List frontrunner users only
router.get('/frontrunners', async (_req: Request, res: Response) => {
  try {
    const frontrunners = await User.find({ isFrontrunner: true }).sort({ karmaXp: -1 });
    res.json(frontrunners);
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching frontrunners', error });
  }
});

// GET /api/users/:id - Get single user
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching user', error });
  }
});

export default router;
