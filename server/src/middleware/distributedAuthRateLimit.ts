import { createHash } from 'node:crypto';
import type { RequestHandler } from 'express';
import mongoose from 'mongoose';

const schema = new mongoose.Schema({
  _id: { type: String, required: true },
  count: { type: Number, required: true },
  expiresAt: { type: Date, required: true },
}, { versionKey: false });
schema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
const Counter = mongoose.model('AuthAttemptWindow', schema);

export async function prepareAuthRateLimit(): Promise<void> {
  await Counter.createIndexes();
}

export async function incrementAuthWindow(key: string, expiresAt: Date): Promise<number> {
  // _id uniquely identifies the IP/window. An upsert race is retried as an update.
  try {
    const doc = await Counter.findOneAndUpdate(
      { _id: key }, { $inc: { count: 1 }, $setOnInsert: { expiresAt } },
      { upsert: true, new: true, setDefaultsOnInsert: false },
    );
    if (!doc) throw new Error('Rate limit counter unavailable');
    return doc.count;
  } catch (error) {
    if ((error as { code?: number }).code !== 11000) throw error;
    const doc = await Counter.findOneAndUpdate({ _id: key }, { $inc: { count: 1 } }, { new: true });
    if (!doc) throw new Error('Rate limit counter unavailable');
    return doc.count;
  }
}

export function distributedAuthRateLimit(
  increment = incrementAuthWindow, max = 20, windowMs = 15 * 60_000, now = Date.now,
): RequestHandler {
  return async (req, res, next) => {
    const time = now();
    const end = (Math.floor(time / windowMs) + 1) * windowMs;
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const key = createHash('sha256').update(ip).update(':').update(String(end)).digest('hex');
    try {
      const count = await increment(key, new Date(end));
      if (count > max) {
        res.setHeader('Retry-After', String(Math.max(1, Math.ceil((end - time) / 1000))));
        res.status(429).json({ message: 'Too many authentication attempts. Try again later.' });
        return;
      }
      next();
    } catch {
      res.status(503).json({ message: 'Authentication temporarily unavailable' });
    }
  };
}
