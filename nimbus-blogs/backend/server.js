import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import authRoutes from './routes/auth.js';
import postRoutes from './routes/posts.js';
import userRoutes from './routes/users.js';
import bookmarkRoutes from './routes/bookmarks.js';
import adminRoutes from './routes/admin.js';
import contactRoutes from './routes/contact.js';
import geminiRoutes from './routes/gemini.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';
import { createAdminUser } from './utils/createAdmin.js';

dotenv.config();

const app = express();

// ✅ Check if we're in development mode
const isDevelopment = process.env.NODE_ENV !== 'production';

// CORS
app.use(
  cors({
    origin: isDevelopment
      ? ['http://localhost:5173', 'http://localhost:3000']
      : process.env.FRONTEND_URL,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// Security middleware
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    crossOriginOpenerPolicy: { policy: 'unsafe-none' },
    crossOriginEmbedderPolicy: false,
    contentSecurityPolicy: false,
  })
);

// ✅ SMART RATE LIMITING: Unlimited in development, secure in production

// 1. Authentication rate limiter (prevent brute force)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: isDevelopment ? 10000 : 5, // DEV: 10000, PROD: 5
  skipSuccessfulRequests: true,
  message: {
    error: 'Too many authentication attempts. Please try again after 15 minutes.',
    retryAfter: 15
  },
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => isDevelopment, // ✅ Skip in development
});

// 2. Write operations limiter
const writeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: isDevelopment ? 10000 : 100, // DEV: 10000, PROD: 100
  message: {
    error: 'Too many write requests. Please slow down.',
    retryAfter: 15
  },
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => isDevelopment || req.method === 'GET', // ✅ Skip in development
});

// 3. General API limiter
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: isDevelopment ? 100000 : 1000, // DEV: 100k, PROD: 1000
  message: {
    error: 'Too many requests. Please try again later.',
    retryAfter: 15
  },
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => isDevelopment || req.path === '/api/health', // ✅ Skip in development
});

// 4. Contact form limiter (anti-spam)
const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: isDevelopment ? 1000 : 3, // DEV: 1000, PROD: 3
  message: {
    error: 'Too many contact form submissions. Please try again after 1 hour.',
    retryAfter: 60
  },
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => isDevelopment, // ✅ Skip in development
});

// Body parser
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ✅ Database connection check middleware
const checkDBConnection = (req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    console.error('❌ Database not connected. State:', mongoose.connection.readyState);
    return res.status(503).json({ 
      error: 'Database connection unavailable. Please try again.',
      retryAfter: 5 
    });
  }
  next();
};

// Apply DB check to all API routes
app.use('/api', checkDBConnection);

// ✅ Apply rate limiters (automatically skipped in development)
app.use('/api', generalLimiter);

// Apply specific rate limiters to routes
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);
app.use('/api/auth/google', authLimiter);
app.use('/api/contact', contactLimiter);
app.use('/api/posts', writeLimiter);
app.use('/api/users', writeLimiter);
app.use('/api/bookmarks', writeLimiter);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/users', userRoutes);
app.use('/api/bookmarks', bookmarkRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/gemini', geminiRoutes);

// ✅ Health check endpoint (silent - no console log)
app.get('/api/health', (req, res) => {
  const dbState = mongoose.connection.readyState;
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting'
  };

  res.json({
    status: dbState === 1 ? 'healthy' : 'unhealthy',
    database: states[dbState],
    timestamp: new Date().toISOString(),
    uptime: Math.floor(process.uptime()),
    environment: isDevelopment ? 'development' : 'production',
    rateLimits: isDevelopment 
      ? { status: '✅ DISABLED - Development Mode' }
      : {
          general: '1000 requests per 15 minutes',
          authentication: '5 attempts per 15 minutes',
          writeOperations: '100 requests per 15 minutes',
          contactForm: '3 submissions per hour'
        }
  });
});

// Error handling
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

// ✅ Initialize database connection and admin user BEFORE starting server
const startServer = async () => {
  try {
    // Connect to MongoDB first
    await connectDB();
    
    // Create admin user after DB connection is ready
    await createAdminUser();
    
    // Start the server
    app.listen(PORT, () => {
      // ✅ CLEAN OUTPUT: Only show essential startup info
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`🔗 Health check: http://localhost:${PORT}/api/health`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error.message);
    process.exit(1);
  }
};

// Start the server
startServer();
