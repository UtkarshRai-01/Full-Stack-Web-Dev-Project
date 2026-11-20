import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import mongoose from 'mongoose';

export const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      // ✅ Check database connection first
      if (mongoose.connection.readyState !== 1) {
        return res.status(503).json({ 
          message: 'Database temporarily unavailable. Please try again.',
          error: 'DATABASE_UNAVAILABLE'
        });
      }

      token = req.headers.authorization.split(' ')[1];
      
      // Verify JWT token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Get user from database
      req.user = await User.findById(decoded.id).select('-password');
      
      // ✅ Check if user exists
      if (!req.user) {
        return res.status(401).json({ 
          message: 'User not found. Please login again.',
          error: 'USER_NOT_FOUND'
        });
      }
      
      // CHECK IF USER ACCOUNT IS ACTIVE
      if (!req.user.isActive) {
        return res.status(403).json({ 
          message: 'Your account has been deactivated for violating our Terms of Service. Please contact support if you believe this is an error.',
          isActive: false,
          error: 'ACCOUNT_DEACTIVATED'
        });
      }
      
      next();
    } catch (error) {
      console.error('Auth middleware error:', error.message);
      
      // ✅ Handle specific error types
      if (error.name === 'JsonWebTokenError') {
        return res.status(401).json({ 
          message: 'Invalid token. Please login again.',
          error: 'INVALID_TOKEN'
        });
      }
      
      if (error.name === 'TokenExpiredError') {
        return res.status(401).json({ 
          message: 'Token expired. Please login again.',
          error: 'TOKEN_EXPIRED'
        });
      }

      // Generic auth error
      return res.status(401).json({ 
        message: 'Not authorized, token failed',
        error: 'AUTH_FAILED'
      });
    }
  } else {
    return res.status(401).json({ 
      message: 'Not authorized, no token',
      error: 'NO_TOKEN'
    });
  }
};
