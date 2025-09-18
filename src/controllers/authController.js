const AuthService = require('../services/authService');
const logger = require('../config/logger');

class AuthController {
  constructor(db) {
    this.authService = new AuthService(db);
  }

  /**
   * Register a new user
   * POST /api/auth/register
   * Body: { name, email, password, role? }
   */
  async register(req, res) {
    try {
      const { name, email, password, role } = req.body;

      // Validate password strength
      const passwordValidation = this.authService.validatePassword(password);
      if (!passwordValidation.isValid) {
        return res.status(400).json({
          success: false,
          error: 'Password does not meet requirements',
          details: passwordValidation.errors,
        });
      }

      const result = await this.authService.register({
        name,
        email,
        password,
        role,
      });

      res.status(201).json({
        success: true,
        message: 'User registered successfully',
        data: {
          user: result.user,
          accessToken: result.accessToken,
          refreshToken: result.refreshToken,
          tokenType: result.tokenType,
          expiresIn: result.expiresIn,
        },
      });
    } catch (error) {
      logger.error('Controller error in register:', error);

      if (error.message === 'User with this email already exists') {
        return res.status(409).json({
          success: false,
          error: 'Email already exists',
          message: 'A user with this email address already exists',
        });
      }

      if (error.message.includes('Invalid role')) {
        return res.status(400).json({
          success: false,
          error: 'Invalid role',
          message: 'Role must be either "user" or "admin"',
        });
      }

      res.status(500).json({
        success: false,
        error: 'Registration failed',
        message: error.message,
      });
    }
  }

  /**
   * Login user
   * POST /api/auth/login
   * Body: { email, password }
   */
  async login(req, res) {
    try {
      const { email, password } = req.body;

      const result = await this.authService.login(email, password);

      res.json({
        success: true,
        message: 'Login successful',
        data: {
          user: result.user,
          accessToken: result.accessToken,
          refreshToken: result.refreshToken,
          tokenType: result.tokenType,
          expiresIn: result.expiresIn,
        },
      });
    } catch (error) {
      logger.error('Controller error in login:', error);

      if (error.message === 'Invalid email or password') {
        return res.status(401).json({
          success: false,
          error: 'Invalid credentials',
          message: 'The email or password you entered is incorrect',
        });
      }

      if (error.message.includes('Account is deactivated')) {
        return res.status(403).json({
          success: false,
          error: 'Account deactivated',
          message: 'Your account has been deactivated. Please contact support.',
        });
      }

      res.status(500).json({
        success: false,
        error: 'Login failed',
        message: 'An error occurred during login',
      });
    }
  }

  /**
   * Refresh access token
   * POST /api/auth/refresh
   * Body: { refreshToken }
   */
  async refreshToken(req, res) {
    try {
      const { refreshToken } = req.body;

      if (!refreshToken) {
        return res.status(400).json({
          success: false,
          error: 'Missing refresh token',
          message: 'Refresh token is required',
        });
      }

      const result = await this.authService.refreshToken(refreshToken);

      res.json({
        success: true,
        message: 'Token refreshed successfully',
        data: {
          user: result.user,
          accessToken: result.accessToken,
          refreshToken: result.refreshToken,
          tokenType: result.tokenType,
          expiresIn: result.expiresIn,
        },
      });
    } catch (error) {
      logger.error('Controller error in refreshToken:', error);

      if (error.message.includes('Invalid or expired')) {
        return res.status(401).json({
          success: false,
          error: 'Invalid refresh token',
          message: 'The refresh token is invalid or expired. Please login again.',
        });
      }

      res.status(500).json({
        success: false,
        error: 'Token refresh failed',
        message: error.message,
      });
    }
  }

  /**
   * Get current user profile
   * GET /api/auth/profile
   * Requires authentication
   */
  async getProfile(req, res) {
    try {
      // User info is already available from auth middleware
      res.json({
        success: true,
        data: req.user,
      });
    } catch (error) {
      logger.error('Controller error in getProfile:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch profile',
        message: error.message,
      });
    }
  }

  /**
   * Update current user profile
   * PUT /api/auth/profile
   * Body: { name?, email? }
   * Requires authentication
   */
  async updateProfile(req, res) {
    try {
      const { name, email } = req.body;
      const userId = req.user.id;

      // TODO: Implement profile update in UserService
      // For now, we'll use a simple approach
      
      res.status(501).json({
        success: false,
        error: 'Not implemented',
        message: 'Profile update feature is coming soon',
      });
    } catch (error) {
      logger.error('Controller error in updateProfile:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to update profile',
        message: error.message,
      });
    }
  }

  /**
   * Change password
   * POST /api/auth/change-password
   * Body: { currentPassword, newPassword }
   * Requires authentication
   */
  async changePassword(req, res) {
    try {
      const { currentPassword, newPassword } = req.body;
      const userId = req.user.id;

      if (!currentPassword || !newPassword) {
        return res.status(400).json({
          success: false,
          error: 'Missing required fields',
          message: 'Both current password and new password are required',
        });
      }

      // Validate new password strength
      const passwordValidation = this.authService.validatePassword(newPassword);
      if (!passwordValidation.isValid) {
        return res.status(400).json({
          success: false,
          error: 'New password does not meet requirements',
          details: passwordValidation.errors,
        });
      }

      await this.authService.changePassword(userId, currentPassword, newPassword);

      res.json({
        success: true,
        message: 'Password changed successfully',
      });
    } catch (error) {
      logger.error('Controller error in changePassword:', error);

      if (error.message === 'Current password is incorrect') {
        return res.status(400).json({
          success: false,
          error: 'Incorrect current password',
          message: 'The current password you entered is incorrect',
        });
      }

      res.status(500).json({
        success: false,
        error: 'Failed to change password',
        message: error.message,
      });
    }
  }

  /**
   * Request password reset
   * POST /api/auth/forgot-password
   * Body: { email }
   */
  async forgotPassword(req, res) {
    try {
      const { email } = req.body;

      if (!email) {
        return res.status(400).json({
          success: false,
          error: 'Missing email',
          message: 'Email address is required',
        });
      }

      await this.authService.generatePasswordResetToken(email);

      // Always return success to prevent email enumeration
      res.json({
        success: true,
        message: 'If an account with this email exists, a password reset link has been sent',
      });
    } catch (error) {
      logger.error('Controller error in forgotPassword:', error);
      
      // Always return success to prevent email enumeration
      res.json({
        success: true,
        message: 'If an account with this email exists, a password reset link has been sent',
      });
    }
  }

  /**
   * Reset password using reset token
   * POST /api/auth/reset-password
   * Body: { token, newPassword }
   */
  async resetPassword(req, res) {
    try {
      const { token, newPassword } = req.body;

      if (!token || !newPassword) {
        return res.status(400).json({
          success: false,
          error: 'Missing required fields',
          message: 'Reset token and new password are required',
        });
      }

      // Validate new password strength
      const passwordValidation = this.authService.validatePassword(newPassword);
      if (!passwordValidation.isValid) {
        return res.status(400).json({
          success: false,
          error: 'Password does not meet requirements',
          details: passwordValidation.errors,
        });
      }

      await this.authService.resetPassword(token, newPassword);

      res.json({
        success: true,
        message: 'Password reset successfully',
      });
    } catch (error) {
      logger.error('Controller error in resetPassword:', error);

      if (error.message.includes('Invalid or expired')) {
        return res.status(400).json({
          success: false,
          error: 'Invalid reset token',
          message: 'The reset token is invalid or expired. Please request a new one.',
        });
      }

      res.status(500).json({
        success: false,
        error: 'Failed to reset password',
        message: error.message,
      });
    }
  }

  /**
   * Logout user (client-side token removal)
   * POST /api/auth/logout
   * Requires authentication
   */
  async logout(req, res) {
    try {
      // In a JWT-based system, logout is typically handled client-side
      // by removing the token from storage. We can log the action here.
      logger.info(`User logged out: ${req.user.email}`);

      res.json({
        success: true,
        message: 'Logged out successfully',
      });
    } catch (error) {
      logger.error('Controller error in logout:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to logout',
        message: error.message,
      });
    }
  }
}

module.exports = AuthController;