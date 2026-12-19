import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import { createServer } from 'node:http';
import mongoose from 'mongoose';
import { env } from './config/env.js';
import { connectDatabase } from './config/db.js';
import { seedDefaults } from './config/seedDefaults.js';
import { startSlaMonitor } from './jobs/slaMonitor.js';
import authRoutes from './routes/authRoutes.js';
import ticketRoutes from './routes/ticketRoutes.js';
import knowledgeBaseRoutes from './routes/knowledgeBaseRoutes.js';
import cannedReplyRoutes from './routes/cannedReplyRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import { receiveInboundEmail } from './controllers/inboundEmailController.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

const app = express();
const server = createServer(app);

function isAllowedOrigin(origin) {
  if (!origin) return true;
  if (env.origins.includes(origin)) return true;
  try {
    const parsed = new URL(origin);
    return parsed.protocol === 'https:' && (parsed.hostname === 'vercel.app' || parsed.hostname.endsWith('.vercel.app'));
  } catch {
    return false;
  }
}

app.disable('x-powered-by');
app.set('trust proxy', env.isProduction ? 1 : false);
app.use('/api', rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { message: 'Too many requests. Try again later.' }
}));
app.use(helmet());
app.use(cors({
  origin(origin, callback) {
    if (isAllowedOrigin(origin)) return callback(null, true);
    return callback(Object.assign(new Error('Origin is not allowed by CORS'), { statusCode: 403 }));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Webhook-Signature']
}));
app.use(cookieParser());

app.post('/api/webhooks/email-inbound', express.raw({ type: 'application/json', limit: '1mb' }), receiveInboundEmail);
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: false, limit: '1mb' }));

app.get('/api/health', (_req, res) => res.json({ status: 'ok', service: 'nexus-tickety-api' }));
app.use('/api/auth', authRoutes);
app.use('/api/tickets', ticketRoutes);
app.use('/api/knowledge-base', knowledgeBaseRoutes);
app.use('/api/canned-replies', cannedReplyRoutes);
app.use('/api/admin', adminRoutes);
app.use(notFound);
app.use(errorHandler);

let slaMonitor;
async function start() {
  await connectDatabase();
  await seedDefaults();
  slaMonitor = startSlaMonitor();
  server.listen(env.PORT, () => console.info(`Nexus Tickety API listening on port ${env.PORT}`));
}

async function shutdown(signal) {
  console.info(`${signal} received; shutting down`);
  slaMonitor?.stop();
  server.close(async () => {
    await mongoose.disconnect();
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10000).unref();
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

start().catch((error) => {
  console.error('Server startup failed:', error);
  process.exitCode = 1;
});

export { app };
