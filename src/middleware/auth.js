const jwt = require('jsonwebtoken');
const logger = require('../config/logger');

class AuthMiddleware {
  /**
   * Verify JWT token middleware
   * Extracts and verifies JWT token from Authorization header
   */
  static verifyToken(req, res, next) {
    try {
      const authHeader = req.headers.authorization;

      if (!authHeader) {
        return res.status(401).json({
          success: false,
          error: 'Access denied',
          message: 'No token provided',
        });
      }

      const token = authHeader.split(' ')[1]; // Extract token from "Bearer <token>"

      if (!token) {
        return res.status(401).json({
          success: false,
          error: 'Access denied',
          message: 'Invalid token format. Use: Bearer <token>',
        });
      }

      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
      
      // Add user info to request object
      req.user = {
        id: decoded.userId,
        email: decoded.email,
        role: decoded.role,
        name: decoded.name,
      };

      logger.info(`Authenticated user: ${decoded.email} (${decoded.role})`);
      next();
    } catch (error) {
      logger.warn('Token verification failed:', error.message);
      
      if (error.name === 'TokenExpiredError') {
        return res.status(401).json({
          success: false,
          error: 'Token expired',
          message: 'Please login again',
        });
      }

      if (error.name === 'JsonWebTokenError') {
        return res.status(401).json({
          success: false,
          error: 'Invalid token',
          message: 'Token is malformed or invalid',
        });
      }

      return res.status(401).json({
        success: false,
        error: 'Token verification failed',
        message: 'Could not verify token',
      });
    }
  }

  /**
   * Require admin role middleware
   * Must be used after verifyToken middleware
   */
  static requireAdmin(req, res, next) {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required',
        message: 'Please authenticate first',
      });
    }

    if (req.user.role !== 'admin') {
      logger.warn(`Access denied for user ${req.user.email} (${req.user.role}) - admin required`);
      return res.status(403).json({
        success: false,
        error: 'Access denied',
        message: 'Admin privileges required',
      });
    }

    logger.info(`Admin access granted to: ${req.user.email}`);
    next();
  }

  /**
   * Require user to own resource or be admin
   * Checks if user ID in request params matches authenticated user or user is admin
   */
  static requireOwnershipOrAdmin(req, res, next) {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required',
        message: 'Please authenticate first',
      });
    }

    const resourceUserId = parseInt(req.params.id);
    const authenticatedUserId = req.user.id;

    // Allow if user owns the resource or is admin
    if (authenticatedUserId === resourceUserId || req.user.role === 'admin') {
      next();
    } else {
      logger.warn(`Access denied for user ${req.user.email} - not resource owner or admin`);
      return res.status(403).json({
        success: false,
        error: 'Access denied',
        message: 'You can only access your own resources',
      });
    }
  }

  /**
   * Optional authentication middleware
   * Adds user info if token is present but doesn't require it
   */
  static optionalAuth(req, res, next) {
    try {
      const authHeader = req.headers.authorization;
      
      if (!authHeader) {
        return next(); // No token, continue without user info
      }

      const token = authHeader.split(' ')[1];
      
      if (!token) {
        return next(); // No token, continue without user info
      }

      // Try to verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
      
      req.user = {
        id: decoded.userId,
        email: decoded.email,
        role: decoded.role,
        name: decoded.name,
      };

      logger.info(`Optional auth successful for: ${decoded.email}`);
    } catch (error) {
      // Token is invalid, but we don't block the request
      logger.info('Optional auth failed, continuing without user context');
    }
    
    next();
  }

  /**
   * Rate limiting by user
   * Simple in-memory rate limiting (in production, use Redis)
   */
  static rateLimitByUser() {
    const attempts = new Map();
    
    return (req, res, next) => {
      if (!req.user) {
        return next();
      }

      const userId = req.user.id;
      const now = Date.now();
      const windowMs = 15 * 60 * 1000; // 15 minutes
      const maxAttempts = 100; // Max requests per window

      if (!attempts.has(userId)) {
        attempts.set(userId, { count: 1, resetTime: now + windowMs });
        return next();
      }

      const userAttempts = attempts.get(userId);

      if (now > userAttempts.resetTime) {
        // Reset window
        attempts.set(userId, { count: 1, resetTime: now + windowMs });
        return next();
      }

      if (userAttempts.count >= maxAttempts) {
        return res.status(429).json({
          success: false,
          error: 'Rate limit exceeded',
          message: 'Too many requests. Try again later.',
          retryAfter: Math.ceil((userAttempts.resetTime - now) / 1000),
        });
      }

      userAttempts.count++;
      next();
    };
  }
}

module.exports = AuthMiddleware;