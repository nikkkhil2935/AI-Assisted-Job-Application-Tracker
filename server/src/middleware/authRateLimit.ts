import type { RequestHandler } from 'express';

// Per-process protection. Multi-instance deployments should use a shared store.
export function authRateLimit(max = 20, windowMs = 15 * 60_000, capacity = 10_000, now = Date.now): RequestHandler {
  const buckets = new Map<string, { count: number; expiresAt: number }>();
  let nextSweep = 0;
  return (req, res, next) => {
    const time = now();
    if (time >= nextSweep) {
      for (const [key, bucket] of buckets) if (bucket.expiresAt <= time) buckets.delete(key);
      nextSweep = time + Math.min(windowMs, 60_000);
    }
    const key = req.ip || req.socket.remoteAddress || 'unknown';
    let bucket = buckets.get(key);
    if (!bucket || bucket.expiresAt <= time) {
      if (!bucket && buckets.size >= capacity) {
        res.setHeader('Retry-After', String(Math.ceil(windowMs / 1000)));
        res.status(429).json({ message: 'Too many authentication attempts. Try again later.' });
        return;
      }
      bucket = { count: 0, expiresAt: time + windowMs };
      buckets.set(key, bucket);
    }
    if (bucket.count >= max) {
      res.setHeader('Retry-After', String(Math.max(1, Math.ceil((bucket.expiresAt - time) / 1000))));
      res.status(429).json({ message: 'Too many authentication attempts. Try again later.' });
      return;
    }
    bucket.count++;
    next();
  };
}
