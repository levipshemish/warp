/**
 * Utility functions for consistent API responses
 */

class ApiResponse {
  /**
   * Send a successful response
   * @param {Object} res - Express response object
   * @param {*} data - Response data
   * @param {string} message - Success message
   * @param {number} statusCode - HTTP status code (default: 200)
   * @param {Object} meta - Additional metadata
   */
  static success(res, data, message = 'Success', statusCode = 200, meta = {}) {
    const response = {
      success: true,
      message,
      data,
      ...meta,
      timestamp: new Date().toISOString(),
    };

    return res.status(statusCode).json(response);
  }

  /**
   * Send a created response (201)
   * @param {Object} res - Express response object
   * @param {*} data - Created resource data
   * @param {string} message - Success message
   */
  static created(res, data, message = 'Resource created successfully') {
    return this.success(res, data, message, 201);
  }

  /**
   * Send an error response
   * @param {Object} res - Express response object
   * @param {string} error - Error message
   * @param {number} statusCode - HTTP status code (default: 500)
   * @param {Object} details - Additional error details
   */
  static error(res, error, statusCode = 500, details = {}) {
    const response = {
      success: false,
      error,
      ...details,
      timestamp: new Date().toISOString(),
    };

    return res.status(statusCode).json(response);
  }

  /**
   * Send a validation error response (400)
   * @param {Object} res - Express response object
   * @param {string|Array} errors - Validation errors
   * @param {string} message - Error message
   */
  static validationError(res, errors, message = 'Validation failed') {
    return this.error(res, message, 400, {
      details: Array.isArray(errors) ? errors : [errors],
    });
  }

  /**
   * Send a not found response (404)
   * @param {Object} res - Express response object
   * @param {string} message - Not found message
   * @param {Object} details - Additional details
   */
  static notFound(res, message = 'Resource not found', details = {}) {
    return this.error(res, message, 404, details);
  }

  /**
   * Send an unauthorized response (401)
   * @param {Object} res - Express response object
   * @param {string} message - Unauthorized message
   */
  static unauthorized(res, message = 'Unauthorized') {
    return this.error(res, message, 401);
  }

  /**
   * Send a forbidden response (403)
   * @param {Object} res - Express response object
   * @param {string} message - Forbidden message
   */
  static forbidden(res, message = 'Forbidden') {
    return this.error(res, message, 403);
  }

  /**
   * Send a conflict response (409)
   * @param {Object} res - Express response object
   * @param {string} message - Conflict message
   * @param {Object} details - Additional details
   */
  static conflict(res, message = 'Conflict', details = {}) {
    return this.error(res, message, 409, details);
  }

  /**
   * Send a paginated response
   * @param {Object} res - Express response object
   * @param {Array} data - Array of items
   * @param {Object} pagination - Pagination metadata
   * @param {string} message - Success message
   */
  static paginated(res, data, pagination, message = 'Success') {
    return this.success(res, data, message, 200, { pagination });
  }
}

module.exports = ApiResponse;