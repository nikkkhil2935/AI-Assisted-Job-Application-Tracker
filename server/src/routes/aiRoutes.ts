import { Router, Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { objectBody, RequestValidationError } from '../utils/validation';
import { protect } from '../middleware/authMiddleware';
import { parseJobDescription } from '../services/aiService';

const router = Router();
router.use(protect);

// POST /api/ai/parse
router.post('/parse', asyncHandler(async (req: Request, res: Response) => {
  const { jobDescription } = objectBody(req.body);
  if (typeof jobDescription !== 'string' || !jobDescription.trim()) throw new RequestValidationError('jobDescription is required');
  if (!process.env.GROQ_API_KEY) { res.status(503).json({ message: 'AI parsing is not configured' }); return; }
  try { res.json(await parseJobDescription(jobDescription)); }
  catch { res.status(502).json({ message: 'AI parsing failed. Please try again or enter details manually.' }); }
}));

export default router;
