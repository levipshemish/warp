const UserService = require('../services/userService');
const logger = require('../config/logger');

class UserController {
  constructor(db) {
    this.userService = new UserService(db);
  }

  /**
   * Get all users
   * GET /api/users
   * Query params: active (true/false), page, limit
   */
  async getAllUsers(req, res) {
    try {
      const { active, page, limit } = req.query;
      
      // Parse query parameters
      const options = {};
      if (active !== undefined) {
        options.activeOnly = active === 'true';
      }
      
      // Handle pagination
      if (page || limit) {
        const paginationOptions = {
          page: page ? parseInt(page) : 1,
          limit: limit ? parseInt(limit) : 10,
          activeOnly: options.activeOnly,
        };

        const result = await this.userService.getPaginatedUsers(paginationOptions);
        return res.json({
          success: true,
          data: result.users,
          pagination: result.pagination,
        });
      }

      // Simple list without pagination
      const users = await this.userService.getAllUsers(options);

      res.json({
        success: true,
        data: users,
        count: users.length,
        filters: options,
      });
    } catch (error) {
      logger.error('Controller error in getAllUsers:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch users',
        message: error.message,
      });
    }
  }

  /**
   * Get user by ID
   * GET /api/users/:id
   */
  async getUserById(req, res) {
    try {
      const userId = parseInt(req.params.id);
      const { includeStats } = req.query;

      // Validate user ID
      if (isNaN(userId) || userId <= 0) {
        return res.status(400).json({
          success: false,
          error: 'Invalid user ID',
          message: 'User ID must be a positive integer',
        });
      }

      // Get user with or without stats
      const user = includeStats === 'true'
        ? await this.userService.getUserWithStats(userId)
        : await this.userService.getUserById(userId);

      if (!user) {
        return res.status(404).json({
          success: false,
          error: 'User not found',
          userId,
        });
      }

      res.json({
        success: true,
        data: user,
      });
    } catch (error) {
      logger.error('Controller error in getUserById:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch user',
        message: error.message,
      });
    }
  }

  /**
   * Create new user
   * POST /api/users
   * Body: { name, email, password?, isActive? }
   */
  async createUser(req, res) {
    try {
      const { name, email, password, isActive } = req.body;

      // Validate input
      const validation = this.validateCreateUserInput({ name, email, password, isActive });
      if (!validation.isValid) {
        return res.status(400).json({
          success: false,
          error: 'Validation failed',
          details: validation.errors,
        });
      }

      const newUser = await this.userService.createUser({
        name: name.trim(),
        email: email.trim(),
        password: password || null,
        isActive: isActive !== undefined ? isActive : true,
      });

      res.status(201).json({
        success: true,
        data: newUser,
        message: 'User created successfully',
      });
    } catch (error) {
      logger.error('Controller error in createUser:', error);

      // Handle specific service errors
      if (error.message === 'Email already exists') {
        return res.status(409).json({
          success: false,
          error: 'Email already exists',
          message: 'A user with this email address already exists',
        });
      }

      if (error.message === 'Invalid email format') {
        return res.status(400).json({
          success: false,
          error: 'Invalid email format',
          message: 'Please provide a valid email address',
        });
      }

      if (error.message === 'Name and email are required') {
        return res.status(400).json({
          success: false,
          error: 'Missing required fields',
          message: error.message,
        });
      }

      res.status(500).json({
        success: false,
        error: 'Failed to create user',
        message: error.message,
      });
    }
  }

  /**
   * Update existing user
   * PUT /api/users/:id
   * Body: { name?, email?, isActive? }
   */
  async updateUser(req, res) {
    try {
      const userId = parseInt(req.params.id);
      const { name, email, isActive } = req.body;

      // Validate user ID
      if (isNaN(userId) || userId <= 0) {
        return res.status(400).json({
          success: false,
          error: 'Invalid user ID',
          message: 'User ID must be a positive integer',
        });
      }

      // Validate update input
      const validation = this.validateUpdateUserInput({ name, email, isActive });
      if (!validation.isValid) {
        return res.status(400).json({
          success: false,
          error: 'Validation failed',
          details: validation.errors,
        });
      }

      // Prepare update data
      const updateData = {};
      if (name !== undefined) updateData.name = name.trim();
      if (email !== undefined) updateData.email = email.trim();
      if (isActive !== undefined) updateData.isActive = isActive;

      const updatedUser = await this.userService.updateUser(userId, updateData);

      if (!updatedUser) {
        return res.status(404).json({
          success: false,
          error: 'User not found',
          userId,
        });
      }

      res.json({
        success: true,
        data: updatedUser,
        message: 'User updated successfully',
      });
    } catch (error) {
      logger.error('Controller error in updateUser:', error);

      // Handle specific service errors
      if (error.message === 'Email already exists') {
        return res.status(409).json({
          success: false,
          error: 'Email already exists',
          message: 'A user with this email address already exists',
        });
      }

      if (error.message === 'Invalid email format') {
        return res.status(400).json({
          success: false,
          error: 'Invalid email format',
          message: 'Please provide a valid email address',
        });
      }

      res.status(500).json({
        success: false,
        error: 'Failed to update user',
        message: error.message,
      });
    }
  }

  /**
   * Delete user
   * DELETE /api/users/:id
   */
  async deleteUser(req, res) {
    try {
      const userId = parseInt(req.params.id);

      // Validate user ID
      if (isNaN(userId) || userId <= 0) {
        return res.status(400).json({
          success: false,
          error: 'Invalid user ID',
          message: 'User ID must be a positive integer',
        });
      }

      const deletedUser = await this.userService.deleteUser(userId);

      if (!deletedUser) {
        return res.status(404).json({
          success: false,
          error: 'User not found',
          userId,
        });
      }

      res.json({
        success: true,
        data: deletedUser,
        message: 'User deleted successfully',
      });
    } catch (error) {
      logger.error('Controller error in deleteUser:', error);

      // Handle specific service errors
      if (error.message.includes('Cannot delete user with existing posts')) {
        return res.status(409).json({
          success: false,
          error: 'Cannot delete user',
          message: 'User has existing posts. Please delete posts first or deactivate the user instead.',
        });
      }

      res.status(500).json({
        success: false,
        error: 'Failed to delete user',
        message: error.message,
      });
    }
  }

  /**
   * Search users
   * GET /api/users/search
   * Query params: q (search term), active (true/false), limit
   */
  async searchUsers(req, res) {
    try {
      const { q, active, limit } = req.query;

      // Validate search term
      if (!q || q.trim().length === 0) {
        return res.status(400).json({
          success: false,
          error: 'Missing search term',
          message: 'Please provide a search term using the "q" parameter',
        });
      }

      if (q.trim().length < 2) {
        return res.status(400).json({
          success: false,
          error: 'Search term too short',
          message: 'Search term must be at least 2 characters long',
        });
      }

      const options = {
        activeOnly: active === 'true',
        limit: limit ? parseInt(limit) : 50,
      };

      const users = await this.userService.searchUsers(q, options);

      res.json({
        success: true,
        data: users,
        count: users.length,
        searchTerm: q,
        options,
      });
    } catch (error) {
      logger.error('Controller error in searchUsers:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to search users',
        message: error.message,
      });
    }
  }

  /**
   * Get user statistics
   * GET /api/users/stats
   */
  async getUserStats(req, res) {
    try {
      const stats = await this.userService.getUserStats();

      res.json({
        success: true,
        data: stats,
        message: 'User statistics retrieved successfully',
      });
    } catch (error) {
      logger.error('Controller error in getUserStats:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch user statistics',
        message: error.message,
      });
    }
  }

  /**
   * Deactivate user
   * POST /api/users/:id/deactivate
   */
  async deactivateUser(req, res) {
    try {
      const userId = parseInt(req.params.id);

      // Validate user ID
      if (isNaN(userId) || userId <= 0) {
        return res.status(400).json({
          success: false,
          error: 'Invalid user ID',
          message: 'User ID must be a positive integer',
        });
      }

      const deactivatedUser = await this.userService.deactivateUser(userId);

      if (!deactivatedUser) {
        return res.status(404).json({
          success: false,
          error: 'User not found',
          userId,
        });
      }

      res.json({
        success: true,
        data: deactivatedUser,
        message: 'User deactivated successfully',
      });
    } catch (error) {
      logger.error('Controller error in deactivateUser:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to deactivate user',
        message: error.message,
      });
    }
  }

  /**
   * Activate user
   * POST /api/users/:id/activate
   */
  async activateUser(req, res) {
    try {
      const userId = parseInt(req.params.id);

      // Validate user ID
      if (isNaN(userId) || userId <= 0) {
        return res.status(400).json({
          success: false,
          error: 'Invalid user ID',
          message: 'User ID must be a positive integer',
        });
      }

      const activatedUser = await this.userService.activateUser(userId);

      if (!activatedUser) {
        return res.status(404).json({
          success: false,
          error: 'User not found',
          userId,
        });
      }

      res.json({
        success: true,
        data: activatedUser,
        message: 'User activated successfully',
      });
    } catch (error) {
      logger.error('Controller error in activateUser:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to activate user',
        message: error.message,
      });
    }
  }

  /**
   * Get user by email
   * GET /api/users/email/:email
   */
  async getUserByEmail(req, res) {
    try {
      const email = req.params.email;

      // Validate email
      if (!email || !this.userService.isValidEmail(email)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid email',
          message: 'Please provide a valid email address',
        });
      }

      const user = await this.userService.getUserByEmail(email);

      if (!user) {
        return res.status(404).json({
          success: false,
          error: 'User not found',
          email,
        });
      }

      res.json({
        success: true,
        data: user,
      });
    } catch (error) {
      logger.error('Controller error in getUserByEmail:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch user by email',
        message: error.message,
      });
    }
  }

  /**
   * Validate create user input
   * @param {Object} data - Input data to validate
   * @returns {Object} Validation result
   */
  validateCreateUserInput(data) {
    const { name, email, password, isActive } = data;
    const errors = [];

    // Required field validation
    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      errors.push('Name is required and must be a non-empty string');
    }

    if (!email || typeof email !== 'string' || email.trim().length === 0) {
      errors.push('Email is required and must be a non-empty string');
    }

    // Optional field validation
    if (password !== undefined && password !== null && typeof password !== 'string') {
      errors.push('Password must be a string or null');
    }

    if (isActive !== undefined && typeof isActive !== 'boolean') {
      errors.push('isActive must be a boolean');
    }

    // Length validation
    if (name && name.trim().length > 100) {
      errors.push('Name must be 100 characters or less');
    }

    if (email && email.trim().length > 255) {
      errors.push('Email must be 255 characters or less');
    }

    if (password && password.length < 6) {
      errors.push('Password must be at least 6 characters long');
    }

    // Email format validation (basic check)
    if (email && !email.includes('@')) {
      errors.push('Email must contain @ symbol');
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  /**
   * Validate update user input
   * @param {Object} data - Input data to validate
   * @returns {Object} Validation result
   */
  validateUpdateUserInput(data) {
    const { name, email, isActive } = data;
    const errors = [];

    // At least one field must be provided
    if (name === undefined && email === undefined && isActive === undefined) {
      errors.push('At least one field must be provided for update');
    }

    // Field validation
    if (name !== undefined) {
      if (typeof name !== 'string' || name.trim().length === 0) {
        errors.push('Name must be a non-empty string');
      } else if (name.trim().length > 100) {
        errors.push('Name must be 100 characters or less');
      }
    }

    if (email !== undefined) {
      if (typeof email !== 'string' || email.trim().length === 0) {
        errors.push('Email must be a non-empty string');
      } else if (email.trim().length > 255) {
        errors.push('Email must be 255 characters or less');
      } else if (!email.includes('@')) {
        errors.push('Email must contain @ symbol');
      }
    }

    if (isActive !== undefined && typeof isActive !== 'boolean') {
      errors.push('isActive must be a boolean');
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }
}

module.exports = UserController;