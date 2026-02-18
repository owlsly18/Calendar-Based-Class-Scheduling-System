import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { errorHandler, notFound } from './middlewares/error.middleware';
import instructorRoutes from './routes/instructor.routes';
import roomRoutes from './routes/room.routes';
import classScheduleRoutes from './routes/classSchedule.routes';
import { logger } from './config/logger';

const app = express();

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  message: { title: 'Too Many Requests', message: 'Too many requests, please try again later' },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api', limiter);

// Request parsing
app.use(compression());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// HTTP logging
app.use(morgan('combined', {
  stream: { write: (message) => logger.http(message.trim()) },
}));

// Health check
app.get('/health', (_req, res) => {
  res.status(200).json({
    title: 'Health Check',
    message: 'Server is running',
    data: { status: 'ok', timestamp: new Date().toISOString() },
  });
});

// API routes
app.use('/api/v1/instructors', instructorRoutes);
app.use('/api/v1/rooms', roomRoutes);
app.use('/api/v1/schedules', classScheduleRoutes);

// Error handlers
app.use(notFound);
app.use(errorHandler);

export default app;
