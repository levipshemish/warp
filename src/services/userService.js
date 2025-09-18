const { users, posts } = require('../models/schema');
const { eq, like, and, desc, count } = require('drizzle-orm');
const logger = require('../config/logger');

class UserService {
  constructor(db) {
    this.db = db;
  }

  /**
   * Get all users with optional filtering and pagination
   * @param {Object} options - Query options
   * @param {boolean} options.activeOnly - Filter for active users only
   * @param {number} options.limit - Limit number of results
   * @param {number} options.offset - Offset for pagination
   * @returns {Promise<Array>} Array of users
   */
  async getAllUsers(options = {}) {
    try {
      const { activeOnly, limit, offset } = options;

      let query = this.db
        .select({
          id: users.id,
          name: users.name,
          email: users.email,
          isActive: users.isActive,
          createdAt: users.createdAt,
          updatedAt: users.updatedAt,
        })
        .from(users)
        .orderBy(desc(users.createdAt));

      // Apply active filter if specified
      if (activeOnly) {
        query = query.where(eq(users.isActive, true));
      }

      // Apply pagination if specified
      if (limit) {
        query = query.limit(limit);
      }
      if (offset) {
        query = query.offset(offset);
      }

      const result = await query;
      logger.info(`Retrieved ${result.length} users`);
      return result;
    } catch (error) {
      logger.error('Error fetching users:', error);
      throw new Error('Failed to fetch users');
    }
  }

  /**
   * Get a single user by ID
   * @param {number} userId - The user ID
   * @returns {Promise<Object|null>} User object or null if not found
   */
  async getUserById(userId) {
    try {
      const [user] = await this.db
        .select({
          id: users.id,
          name: users.name,
          email: users.email,
          isActive: users.isActive,
          createdAt: users.createdAt,
          updatedAt: users.updatedAt,
        })
        .from(users)
        .where(eq(users.id, userId));

      if (user) {
        logger.info(`Retrieved user ${userId}`);
      } else {
        logger.warn(`User ${userId} not found`);
      }

      return user || null;
    } catch (error) {
      logger.error(`Error fetching user ${userId}:`, error);
      throw new Error('Failed to fetch user');
    }
  }

  /**
   * Get user with their posts count
   * @param {number} userId - The user ID
   * @returns {Promise<Object|null>} User with posts count or null if not found
   */
  async getUserWithStats(userId) {
    try {
      const [userWithStats] = await this.db
        .select({
          id: users.id,
          name: users.name,
          email: users.email,
          isActive: users.isActive,
          createdAt: users.createdAt,
          updatedAt: users.updatedAt,
          postsCount: count(posts.id),
        })
        .from(users)
        .leftJoin(posts, eq(users.id, posts.authorId))
        .where(eq(users.id, userId))
        .groupBy(users.id);

      if (userWithStats) {
        logger.info(`Retrieved user ${userId} with statistics`);
      } else {
        logger.warn(`User ${userId} not found for stats`);
      }

      return userWithStats || null;
    } catch (error) {
      logger.error(`Error fetching user stats for ${userId}:`, error);
      throw new Error('Failed to fetch user with statistics');
    }
  }

  /**
   * Create a new user
   * @param {Object} userData - User creation data
   * @param {string} userData.name - User name
   * @param {string} userData.email - User email
   * @param {string} userData.password - User password (optional)
   * @param {boolean} userData.isActive - Active status (optional, defaults to true)
   * @returns {Promise<Object>} Created user
   */
  async createUser(userData) {
    try {
      const { name, email, password, isActive = true } = userData;

      // Validate required fields
      if (!name || !email) {
        throw new Error('Name and email are required');
      }

      // Validate email format
      if (!this.isValidEmail(email)) {
        throw new Error('Invalid email format');
      }

      // Check if email already exists
      const existingUser = await this.getUserByEmail(email);
      if (existingUser) {
        throw new Error('Email already exists');
      }

      // Create user
      const [newUser] = await this.db.insert(users).values({
        name: name.trim(),
        email: email.toLowerCase().trim(),
        password: password || null,
        isActive,
      }).returning({
        id: users.id,
        name: users.name,
        email: users.email,
        isActive: users.isActive,
        createdAt: users.createdAt,
      });

      logger.info(`User created with ID ${newUser.id}`, { userId: newUser.id, email });
      return newUser;
    } catch (error) {
      logger.error('Error creating user:', error);
      throw error;
    }
  }

  /**
   * Update an existing user
   * @param {number} userId - User ID to update
   * @param {Object} updateData - Data to update
   * @returns {Promise<Object|null>} Updated user or null if not found
   */
  async updateUser(userId, updateData) {
    try {
      const { name, email, isActive } = updateData;

      // Build update object with only provided fields
      const updates = { updatedAt: new Date() };
      if (name !== undefined) updates.name = name.trim();
      if (email !== undefined) {
        // Validate email format
        if (!this.isValidEmail(email)) {
          throw new Error('Invalid email format');
        }
        
        // Check if new email already exists (excluding current user)
        const existingUser = await this.getUserByEmail(email);
        if (existingUser && existingUser.id !== userId) {
          throw new Error('Email already exists');
        }
        
        updates.email = email.toLowerCase().trim();
      }
      if (isActive !== undefined) updates.isActive = isActive;

      const [updatedUser] = await this.db
        .update(users)
        .set(updates)
        .where(eq(users.id, userId))
        .returning({
          id: users.id,
          name: users.name,
          email: users.email,
          isActive: users.isActive,
          createdAt: users.createdAt,
          updatedAt: users.updatedAt,
        });

      if (updatedUser) {
        logger.info(`User ${userId} updated successfully`);
      } else {
        logger.warn(`User ${userId} not found for update`);
      }

      return updatedUser || null;
    } catch (error) {
      logger.error(`Error updating user ${userId}:`, error);
      throw error;
    }
  }

  /**
   * Delete a user
   * @param {number} userId - User ID to delete
   * @returns {Promise<Object|null>} Deleted user info or null if not found
   */
  async deleteUser(userId) {
    try {
      // Check if user has posts
      const userPosts = await this.db
        .select({ id: posts.id })
        .from(posts)
        .where(eq(posts.authorId, userId));

      if (userPosts.length > 0) {
        throw new Error('Cannot delete user with existing posts. Please delete posts first.');
      }

      const [deletedUser] = await this.db
        .delete(users)
        .where(eq(users.id, userId))
        .returning({ id: users.id, name: users.name, email: users.email });

      if (deletedUser) {
        logger.info(`User ${userId} deleted successfully`);
      } else {
        logger.warn(`User ${userId} not found for deletion`);
      }

      return deletedUser || null;
    } catch (error) {
      logger.error(`Error deleting user ${userId}:`, error);
      throw error;
    }
  }

  /**
   * Search users by name or email
   * @param {string} searchTerm - Search term
   * @param {Object} options - Search options
   * @returns {Promise<Array>} Array of matching users
   */
  async searchUsers(searchTerm, options = {}) {
    try {
      const { activeOnly, limit = 50 } = options;
      
      if (!searchTerm || searchTerm.trim().length === 0) {
        throw new Error('Search term is required');
      }

      const searchPattern = `%${searchTerm.trim()}%`;

      let query = this.db
        .select({
          id: users.id,
          name: users.name,
          email: users.email,
          isActive: users.isActive,
          createdAt: users.createdAt,
        })
        .from(users)
        .where(
          and(
            activeOnly ? eq(users.isActive, true) : undefined,
            // Search in name or email
            like(users.name, searchPattern) || like(users.email, searchPattern)
          )
        )
        .orderBy(desc(users.createdAt))
        .limit(limit);

      const result = await query;
      logger.info(`Found ${result.length} users matching search term: ${searchTerm}`);
      return result;
    } catch (error) {
      logger.error(`Error searching users with term "${searchTerm}":`, error);
      throw error;
    }
  }

  /**
   * Get user by email
   * @param {string} email - User email
   * @returns {Promise<Object|null>} User object or null if not found
   */
  async getUserByEmail(email) {
    try {
      const [user] = await this.db
        .select({
          id: users.id,
          name: users.name,
          email: users.email,
          isActive: users.isActive,
          createdAt: users.createdAt,
          updatedAt: users.updatedAt,
        })
        .from(users)
        .where(eq(users.email, email.toLowerCase().trim()));

      return user || null;
    } catch (error) {
      logger.error(`Error fetching user by email ${email}:`, error);
      throw new Error('Failed to fetch user by email');
    }
  }

  /**
   * Get user statistics
   * @returns {Promise<Object>} User statistics
   */
  async getUserStats() {
    try {
      const allUsers = await this.db.select({ 
        id: users.id, 
        isActive: users.isActive,
        createdAt: users.createdAt,
      }).from(users);

      const now = new Date();
      const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
      const lastWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

      const stats = {
        total: allUsers.length,
        active: allUsers.filter(u => u.isActive).length,
        inactive: allUsers.filter(u => !u.isActive).length,
        recentlyCreated: {
          lastWeek: allUsers.filter(u => new Date(u.createdAt) >= lastWeek).length,
          lastMonth: allUsers.filter(u => new Date(u.createdAt) >= lastMonth).length,
        },
      };

      logger.info('User statistics retrieved', stats);
      return stats;
    } catch (error) {
      logger.error('Error fetching user statistics:', error);
      throw new Error('Failed to fetch user statistics');
    }
  }

  /**
   * Deactivate user (soft delete)
   * @param {number} userId - User ID to deactivate
   * @returns {Promise<Object|null>} Updated user or null if not found
   */
  async deactivateUser(userId) {
    try {
      return await this.updateUser(userId, { isActive: false });
    } catch (error) {
      logger.error(`Error deactivating user ${userId}:`, error);
      throw new Error('Failed to deactivate user');
    }
  }

  /**
   * Activate user
   * @param {number} userId - User ID to activate
   * @returns {Promise<Object|null>} Updated user or null if not found
   */
  async activateUser(userId) {
    try {
      return await this.updateUser(userId, { isActive: true });
    } catch (error) {
      logger.error(`Error activating user ${userId}:`, error);
      throw new Error('Failed to activate user');
    }
  }

  /**
   * Validate email format
   * @param {string} email - Email to validate
   * @returns {boolean} True if valid email format
   */
  isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  /**
   * Get users with pagination info
   * @param {Object} options - Pagination options
   * @returns {Promise<Object>} Paginated users with metadata
   */
  async getPaginatedUsers(options = {}) {
    try {
      const { page = 1, limit = 10, activeOnly } = options;
      const offset = (page - 1) * limit;

      // Get total count
      let countQuery = this.db.select({ count: count(users.id) }).from(users);
      if (activeOnly) {
        countQuery = countQuery.where(eq(users.isActive, true));
      }
      const [{ count: totalCount }] = await countQuery;

      // Get users for current page
      const usersData = await this.getAllUsers({ activeOnly, limit, offset });

      const totalPages = Math.ceil(totalCount / limit);

      return {
        users: usersData,
        pagination: {
          currentPage: page,
          totalPages,
          totalCount,
          hasNext: page < totalPages,
          hasPrev: page > 1,
          limit,
          offset,
        },
      };
    } catch (error) {
      logger.error('Error fetching paginated users:', error);
      throw new Error('Failed to fetch paginated users');
    }
  }
}

module.exports = UserService;