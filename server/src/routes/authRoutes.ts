import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User';
import { protect } from '../middleware/authMiddleware';
import { asyncHandler } from '../utils/asyncHandler';
import { credentials } from '../utils/validation';

import { distributedAuthRateLimit } from '../middleware/distributedAuthRateLimit';

const router = Router();
const limitAuth = distributedAuthRateLimit();

const signToken = (userId: string): string => {
  const secret = process.env.JWT_SECRET!;
  return jwt.sign({ userId }, secret, { expiresIn: '7d', algorithm: 'HS256' });
};

// POST /api/auth/register
router.post('/register', limitAuth, asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = credentials(req.body, true);
  const existing = await User.findOne({ email });
  if (existing) { res.status(409).json({ message: 'Email already in use' }); return; }
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ email, passwordHash });
  const token = signToken(user._id.toString());
  res.status(201).json({ token, user: { _id: user._id, email: user.email } });
}));

// POST /api/auth/login
router.post('/login', limitAuth, asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = credentials(req.body);
  const user = await User.findOne({ email });
  if (!user || !await bcrypt.compare(password, user.passwordHash)) {
    res.status(401).json({ message: 'Invalid credentials' });
    return;
  }
  const token = signToken(user._id.toString());
  res.json({ token, user: { _id: user._id, email: user.email } });
}));

// GET /api/auth/me
router.get('/me', protect, async (req: Request, res: Response): Promise<void> => {
  try {
    const user = await User.findById(req.userId).select('-passwordHash');
    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }
    res.json(user);
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
