import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { connectDB } from './config/db';
import { prepareAuthRateLimit } from './middleware/distributedAuthRateLimit';
import authRoutes from './routes/authRoutes';
import applicationRoutes from './routes/applicationRoutes';
import aiRoutes from './routes/aiRoutes';
import { errorHandler } from './middleware/errorHandler';
import { trustedProxyHops } from './utils/trustedProxyHops';

const app = express();
app.set('trust proxy', trustedProxyHops(process.env.TRUST_PROXY_HOPS));
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: (process.env.CLIENT_URL || 'http://localhost:5173').replace(/\/+$/, '') }));
app.use(helmet());
app.use(morgan('dev'));
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/ai', aiRoutes);

app.use(errorHandler);

const start = async () => {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) throw new Error('JWT_SECRET must contain at least 32 characters');
  await connectDB();
  await prepareAuthRateLimit();
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
};
start().catch((error: unknown) => {
  console.error('Server startup failed:', error instanceof Error ? error.name : 'Unknown error');
  process.exit(1);
});
