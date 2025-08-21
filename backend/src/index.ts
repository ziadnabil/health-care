import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import pinoHttp from 'pino-http';
import pino from 'pino';

// Routes
import authRoutes from '@/routes/authRoutes';
import visitRoutes from '@/routes/visitRoutes';
import financeRoutes from '@/routes/financeRoutes';

// Middleware
import { errorHandler } from '@/middleware/errorHandler';

// Swagger
import { setupSwagger } from '@/config/swagger';

const app = express();
const PORT = process.env.PORT || 3001;

// Logger setup
const logger = pino({
  level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
});

// Request logging
app.use(pinoHttp({
  logger,
  customLogLevel: function (_req, res, err) {
    if (res.statusCode >= 400 && res.statusCode < 500) {
      return 'warn'
    } else if (res.statusCode >= 500 || err) {
      return 'error'
    } else if (res.statusCode >= 300 && res.statusCode < 400) {
      return 'silent'
    }
    return 'info'
  },
  customSuccessMessage: function (req, _res, _responseTime) {
    if (req.url === '/health') return '';
    return `${req.method} ${req.url} completed`;
  },
  customErrorMessage: function (req, _res, _err) {
    return `${req.method} ${req.url} errored`;
  },
  serializers: {
    req: (req) => ({
      method: req.method,
      url: req.url,
      headers: {
        host: req.headers.host,
        'user-agent': req.headers['user-agent'],
        'content-length': req.headers['content-length']
      }
    }),
    res: (res) => ({
      statusCode: res.statusCode,
      headers: {
        'content-length': res.headers['content-length']
      }
    })
  }
}));

// Security middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' }
}));

// CORS configuration
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: process.env.NODE_ENV === 'production' ? 100 : 1000, // Limit each IP to 100 requests per windowMs
  message: {
    error: 'rate_limit_exceeded',
    message: 'Too many requests from this IP, please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

app.use(limiter);

// Stricter rate limiting for auth endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Limit each IP to 5 auth requests per windowMs
  message: {
    error: 'auth_rate_limit_exceeded',
    message: 'Too many authentication attempts, please try again later.'
  },
  skip: (req) => {
    // Skip rate limiting for token refresh and logout
    return req.path === '/api/auth/refresh' || req.path === '/api/auth/logout';
  }
});

app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health check endpoint
app.get('/health', (_req, res) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api', authRoutes); // For /me endpoints
app.use('/api', visitRoutes);
app.use('/api/finance', financeRoutes);
app.use('/api/dashboard', financeRoutes); // Dashboard stats route

// Swagger documentation
if (process.env.NODE_ENV !== 'production') {
  setupSwagger(app);
  logger.info(`📚 API Documentation available at http://localhost:${PORT}/api-docs`);
}

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'not_found',
    message: `Route ${req.method} ${req.originalUrl} not found`
  });
});

// Global error handler (must be last)
app.use(errorHandler);

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM signal received: closing HTTP server');
  process.exit(0);
});

process.on('SIGINT', () => {
  logger.info('SIGINT signal received: closing HTTP server');
  process.exit(0);
});

app.listen(PORT, () => {
  logger.info({
    port: PORT,
    environment: process.env.NODE_ENV || 'development',
    nodeVersion: process.version
  }, '🚀 Healthcare API Server started');
  
  if (process.env.NODE_ENV !== 'production') {
    logger.info(`📋 Health check: http://localhost:${PORT}/health`);
    logger.info(`📚 API Documentation: http://localhost:${PORT}/api-docs`);
  }
});