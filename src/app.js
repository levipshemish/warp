const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const database = require('./config/database');
const logger = require('./config/logger');
const { users, posts, comments } = require('./models/schema');
const { eq, desc } = require('drizzle-orm');

// Import routes
const usersRouter = require('./routes/users');
const postsRouter = require('./routes/posts');

class App {
  constructor() {
    this.db = null;
    this.server = null;
    this.app = express();
    this.port = process.env.PORT || 3000;
  }

  async initialize() {
    try {
      logger.info('Initializing application...');
      
      // Connect to database
      await database.connect();
      this.db = database.getDb();
      
      // Setup Express app
      this.setupMiddleware();
      this.setupRoutes();
      
      // Start server
      await this.startServer();
      
      logger.info('Application initialized successfully');
      
    } catch (error) {
      logger.error('Failed to initialize application:', error);
      throw error;
    }
  }

  setupMiddleware() {
    // Security middleware
    this.app.use(helmet());
    this.app.use(cors());
    
    // Body parsing middleware
    this.app.use(express.json({ limit: '10mb' }));
    this.app.use(express.urlencoded({ extended: true }));
    
    // Make database available to all routes
    this.app.locals.db = this.db;
    
    // Request logging
    this.app.use((req, res, next) => {
      logger.info(`${req.method} ${req.path}`, { 
        ip: req.ip,
        userAgent: req.get('User-Agent')
      });
      next();
    });
  }

  setupRoutes() {
    // Health check endpoint
    this.app.get('/health', async (req, res) => {
      try {
        const healthStatus = await database.healthCheck();
        res.json({
          success: true,
          message: 'Server is running',
          database: healthStatus,
          timestamp: new Date().toISOString(),
        });
      } catch (error) {
        logger.error('Health check failed:', error);
        res.status(500).json({
          success: false,
          message: 'Health check failed',
          error: error.message,
        });
      }
    });

    // API routes
    this.app.use('/api/users', usersRouter);
    this.app.use('/api/posts', postsRouter);

    // Root endpoint
    this.app.get('/', (req, res) => {
      res.json({
        success: true,
        message: 'Warp API Server',
        version: '1.0.0',
        endpoints: {
          health: '/health',
          users: '/api/users',
          posts: '/api/posts',
        },
      });
    });

    // 404 handler
    this.app.use((req, res) => {
      res.status(404).json({
        success: false,
        error: 'Endpoint not found',
        path: req.originalUrl,
      });
    });

    // Global error handler
    this.app.use((err, req, res, next) => {
      logger.error('Unhandled error:', err);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong',
      });
    });
  }

  async startServer() {
    return new Promise((resolve, reject) => {
      this.server = this.app.listen(this.port, (err) => {
        if (err) {
          reject(err);
        } else {
          logger.info(`Server running on port ${this.port}`);
          logger.info(`Health check: http://localhost:${this.port}/health`);
          logger.info(`API docs: http://localhost:${this.port}/`);
          resolve();
        }
      });
    });
  }

  getApp() {
    return this.app;
  }

  async shutdown() {
    logger.info('Shutting down application...');
    
    return new Promise(async (resolve) => {
      // Close HTTP server
      if (this.server) {
        this.server.close(async () => {
          logger.info('HTTP server closed');
          
          // Close database connection
          await database.disconnect();
          
          logger.info('Application shutdown complete');
          resolve();
        });
      } else {
        // Just close database if no server
        await database.disconnect();
        logger.info('Application shutdown complete');
        resolve();
      }
    });
  }
}

// Create and initialize the app
const app = new App();

// Handle graceful shutdown
process.on('SIGINT', async () => {
  await app.shutdown();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  await app.shutdown();
  process.exit(0);
});

// Start the application
app.initialize().catch((error) => {
  logger.error('Failed to start application:', error);
  process.exit(1);
});

module.exports = app;
