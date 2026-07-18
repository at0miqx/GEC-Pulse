import { Router, Request, Response } from 'express';
import Booking from '../models/Booking';

const router = Router();

// GET /api/bookings - List bookings with optional student/mentor filter
router.get('/', async (req: Request, res: Response) => {
  try {
    const { student, mentor } = req.query;
    const filter: Record<string, unknown> = {};
    if (student) filter.student = student;
    if (mentor) filter.mentor = mentor;

    const bookings = await Booking.find(filter)
      .populate('student', 'name empId avatarUrl stream')
      .populate('mentor', 'name empId avatarUrl stream karmaXp isFrontrunner')
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching bookings', error });
  }
});

// POST /api/bookings - Create a new booking
router.post('/', async (req: Request, res: Response) => {
  try {
    const { student, mentor, timeSlot, location } = req.body;
    const booking = await Booking.create({
      student,
      mentor,
      timeSlot,
      location,
      status: 'confirmed',
    });
    const populated = await booking.populate([
      { path: 'student', select: 'name empId avatarUrl stream' },
      { path: 'mentor', select: 'name empId avatarUrl stream karmaXp isFrontrunner' },
    ]);
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: 'Server error creating booking', error });
  }
});

export default router;
