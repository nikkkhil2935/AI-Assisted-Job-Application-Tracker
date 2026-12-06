import { Request, Response, NextFunction } from 'express';
import { RequestValidationError } from '../utils/validation';
export const errorHandler = (err: Error & { status?: number; code?: number }, _req: Request, res: Response, next: NextFunction): void => {
  if (res.headersSent) { next(err); return; }
  if (err instanceof RequestValidationError) { res.status(400).json({ message: err.message }); return; }
  if (err.status === 413) { res.status(413).json({ message: 'Request body is too large' }); return; }
  if (err.status === 400 || err.name === 'CastError' || err.name === 'ValidationError') { res.status(400).json({ message: 'Invalid request data' }); return; }
  if (err.code === 11000) { res.status(409).json({ message: 'A record with those details already exists' }); return; }
  console.error('Request failed:', err.name);
  res.status(500).json({ message: 'Internal server error' });
};
