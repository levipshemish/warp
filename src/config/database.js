const { drizzle } = require('drizzle-orm/neon-serverless');
const { Pool, neonConfig } = require('@neondatabase/serverless');
const ws = require('ws');
const logger = require('./logger');
require('dotenv').config();

// Configure Neon for Node.js environment
neonConfig.webSocketConstructor = ws;

class Database {
  constructor() {
    this.pool = null;
    this.db = null;
    this.isConnected = false;
  }

  async connect() {
    try {
      if (this.isConnected) {
        logger.info('Database already connected');
        return this.db;
      }

      // Validate required environment variables
      if (!process.env.DATABASE_URL) {
        throw new Error('DATABASE_URL environment variable is required');
      }

      // Create connection pool
      this.pool = new Pool({
        connectionString: process.env.DATABASE_URL,
        ssl: true,
        max: 10, // Maximum number of connections in the pool
        idleTimeoutMillis: 30000, // Close connections after 30 seconds of inactivity
        connectionTimeoutMillis: 2000, // Return an error after 2 seconds if connection could not be established
      });

      // Initialize Drizzle ORM with the pool
      this.db = drizzle(this.pool);

      // Test the connection
      await this.testConnection();

      this.isConnected = true;
      logger.info('Successfully connected to Neon PostgreSQL database');
      
      return this.db;
    } catch (error) {
      logger.error('Failed to connect to database:', error);
      throw error;
    }
  }

  async testConnection() {
    try {
      // Simple query to test connection
      const result = await this.pool.query('SELECT NOW() as current_time');
      logger.info('Database connection test successful:', {
        currentTime: result.rows[0].current_time
      });
      return result;
    } catch (error) {
      logger.error('Database connection test failed:', error);
      throw error;
    }
  }

  async disconnect() {
    try {
      if (this.pool) {
        await this.pool.end();
        this.pool = null;
        this.db = null;
        this.isConnected = false;
        logger.info('Database connection closed');
      }
    } catch (error) {
      logger.error('Error closing database connection:', error);
      throw error;
    }
  }

  getDb() {
    if (!this.isConnected || !this.db) {
      throw new Error('Database not connected. Call connect() first.');
    }
    return this.db;
  }

  getPool() {
    if (!this.isConnected || !this.pool) {
      throw new Error('Database not connected. Call connect() first.');
    }
    return this.pool;
  }

  // Health check method
  async healthCheck() {
    try {
      if (!this.isConnected) {
        return { status: 'disconnected', healthy: false };
      }

      await this.testConnection();
      return { 
        status: 'connected', 
        healthy: true,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      logger.error('Database health check failed:', error);
      return { 
        status: 'error', 
        healthy: false, 
        error: error.message,
        timestamp: new Date().toISOString()
      };
    }
  }
}

// Create singleton instance
const database = new Database();

// Graceful shutdown handling
process.on('SIGINT', async () => {
  logger.info('Received SIGINT, closing database connection...');
  await database.disconnect();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  logger.info('Received SIGTERM, closing database connection...');
  await database.disconnect();
  process.exit(0);
});

module.exports = database;