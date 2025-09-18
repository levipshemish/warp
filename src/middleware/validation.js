const logger = require('../config/logger');

class ValidationMiddleware {
  /**
   * Validate request body middleware factory
   * @param {Object} schema - Validation schema object
   * @returns {Function} Express middleware function
   */
  static validateBody(schema) {
    return (req, res, next) => {
      const validation = this.validate(req.body, schema);
      
      if (!validation.isValid) {
        logger.warn('Request body validation failed:', validation.errors);
        return res.status(400).json({
          success: false,
          error: 'Validation failed',
          details: validation.errors,
        });
      }
      
      next();
    };
  }

  /**
   * Validate query parameters middleware factory
   * @param {Object} schema - Validation schema object
   * @returns {Function} Express middleware function
   */
  static validateQuery(schema) {
    return (req, res, next) => {
      const validation = this.validate(req.query, schema);
      
      if (!validation.isValid) {
        logger.warn('Query parameters validation failed:', validation.errors);
        return res.status(400).json({
          success: false,
          error: 'Invalid query parameters',
          details: validation.errors,
        });
      }
      
      next();
    };
  }

  /**
   * Validate route parameters middleware factory
   * @param {Object} schema - Validation schema object
   * @returns {Function} Express middleware function
   */
  static validateParams(schema) {
    return (req, res, next) => {
      const validation = this.validate(req.params, schema);
      
      if (!validation.isValid) {
        logger.warn('Route parameters validation failed:', validation.errors);
        return res.status(400).json({
          success: false,
          error: 'Invalid route parameters',
          details: validation.errors,
        });
      }
      
      next();
    };
  }

  /**
   * Generic validation function
   * @param {Object} data - Data to validate
   * @param {Object} schema - Validation schema
   * @returns {Object} Validation result
   */
  static validate(data, schema) {
    const errors = [];
    
    // Check required fields
    if (schema.required) {
      for (const field of schema.required) {
        if (data[field] === undefined || data[field] === null || data[field] === '') {
          errors.push(`${field} is required`);
        }
      }
    }

    // Check field types and constraints
    if (schema.fields) {
      for (const [fieldName, fieldSchema] of Object.entries(schema.fields)) {
        const value = data[fieldName];
        
        // Skip validation if field is not present and not required
        if (value === undefined || value === null) {
          continue;
        }

        // Type validation
        if (fieldSchema.type && typeof value !== fieldSchema.type) {
          errors.push(`${fieldName} must be of type ${fieldSchema.type}`);
          continue;
        }

        // String validations
        if (fieldSchema.type === 'string') {
          if (fieldSchema.minLength && value.length < fieldSchema.minLength) {
            errors.push(`${fieldName} must be at least ${fieldSchema.minLength} characters long`);
          }
          
          if (fieldSchema.maxLength && value.length > fieldSchema.maxLength) {
            errors.push(`${fieldName} must be no more than ${fieldSchema.maxLength} characters long`);
          }
          
          if (fieldSchema.pattern && !fieldSchema.pattern.test(value)) {
            errors.push(`${fieldName} format is invalid`);
          }
        }

        // Number validations
        if (fieldSchema.type === 'number') {
          if (fieldSchema.min !== undefined && value < fieldSchema.min) {
            errors.push(`${fieldName} must be at least ${fieldSchema.min}`);
          }
          
          if (fieldSchema.max !== undefined && value > fieldSchema.max) {
            errors.push(`${fieldName} must be no more than ${fieldSchema.max}`);
          }
        }

        // Enum validation
        if (fieldSchema.enum && !fieldSchema.enum.includes(value)) {
          errors.push(`${fieldName} must be one of: ${fieldSchema.enum.join(', ')}`);
        }

        // Custom validation function
        if (fieldSchema.validate) {
          const customResult = fieldSchema.validate(value);
          if (customResult !== true) {
            errors.push(customResult || `${fieldName} is invalid`);
          }
        }
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }
}

// Common validation schemas
ValidationMiddleware.schemas = {
  // Authentication schemas
  login: {
    required: ['email', 'password'],
    fields: {
      email: {
        type: 'string',
        pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      },
      password: {
        type: 'string',
        minLength: 6,
      },
    },
  },

  register: {
    required: ['name', 'email', 'password'],
    fields: {
      name: {
        type: 'string',
        minLength: 2,
        maxLength: 100,
      },
      email: {
        type: 'string',
        pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      },
      password: {
        type: 'string',
        minLength: 6,
        maxLength: 128,
      },
      role: {
        type: 'string',
        enum: ['user', 'admin'],
      },
    },
  },

  // User schemas
  updateUser: {
    fields: {
      name: {
        type: 'string',
        minLength: 2,
        maxLength: 100,
      },
      email: {
        type: 'string',
        pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      },
      isActive: {
        type: 'boolean',
      },
    },
  },

  // Post schemas
  createPost: {
    required: ['title', 'authorId'],
    fields: {
      title: {
        type: 'string',
        minLength: 1,
        maxLength: 255,
      },
      content: {
        type: 'string',
        maxLength: 10000,
      },
      authorId: {
        type: 'number',
        min: 1,
      },
      isPublished: {
        type: 'boolean',
      },
    },
  },

  updatePost: {
    fields: {
      title: {
        type: 'string',
        minLength: 1,
        maxLength: 255,
      },
      content: {
        type: 'string',
        maxLength: 10000,
      },
      isPublished: {
        type: 'boolean',
      },
    },
  },

  // Common parameter schemas
  idParam: {
    required: ['id'],
    fields: {
      id: {
        type: 'string',
        validate: (value) => {
          const num = parseInt(value);
          return !isNaN(num) && num > 0 ? true : 'ID must be a positive integer';
        },
      },
    },
  },
};

module.exports = ValidationMiddleware;