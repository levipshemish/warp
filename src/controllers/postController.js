const PostService = require('../services/postService');
const logger = require('../config/logger');

class PostController {
  constructor(db) {
    this.postService = new PostService(db);
  }

  /**
   * Get all posts
   * GET /api/posts
   * Query params: published (true/false)
   */
  async getAllPosts(req, res) {
    try {
      const { published } = req.query;
      
      // Parse published filter
      const filters = {};
      if (published !== undefined) {
        filters.published = published === 'true';
      }

      const posts = await this.postService.getAllPosts(filters);

      res.json({
        success: true,
        data: posts,
        count: posts.length,
        filters: filters,
      });
    } catch (error) {
      logger.error('Controller error in getAllPosts:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch posts',
        message: error.message,
      });
    }
  }

  /**
   * Get post by ID
   * GET /api/posts/:id
   */
  async getPostById(req, res) {
    try {
      const postId = parseInt(req.params.id);

      // Validate post ID
      if (isNaN(postId) || postId <= 0) {
        return res.status(400).json({
          success: false,
          error: 'Invalid post ID',
          message: 'Post ID must be a positive integer',
        });
      }

      const post = await this.postService.getPostById(postId);

      if (!post) {
        return res.status(404).json({
          success: false,
          error: 'Post not found',
          postId,
        });
      }

      res.json({
        success: true,
        data: post,
      });
    } catch (error) {
      logger.error('Controller error in getPostById:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch post',
        message: error.message,
      });
    }
  }

  /**
   * Create new post
   * POST /api/posts
   * Body: { title, content, authorId, isPublished }
   */
  async createPost(req, res) {
    try {
      const { title, content, authorId, isPublished } = req.body;

      // Validate input
      const validation = this.validateCreatePostInput({ title, content, authorId, isPublished });
      if (!validation.isValid) {
        return res.status(400).json({
          success: false,
          error: 'Validation failed',
          details: validation.errors,
        });
      }

      const newPost = await this.postService.createPost({
        title: title.trim(),
        content: content ? content.trim() : null,
        authorId: parseInt(authorId),
        isPublished: isPublished || false,
      });

      res.status(201).json({
        success: true,
        data: newPost,
        message: 'Post created successfully',
      });
    } catch (error) {
      logger.error('Controller error in createPost:', error);

      // Handle specific service errors
      if (error.message === 'Author not found') {
        return res.status(400).json({
          success: false,
          error: 'Author not found',
          message: 'The specified author does not exist',
        });
      }

      if (error.message === 'Title and authorId are required') {
        return res.status(400).json({
          success: false,
          error: 'Missing required fields',
          message: error.message,
        });
      }

      res.status(500).json({
        success: false,
        error: 'Failed to create post',
        message: error.message,
      });
    }
  }

  /**
   * Update existing post
   * PUT /api/posts/:id
   * Body: { title?, content?, isPublished? }
   */
  async updatePost(req, res) {
    try {
      const postId = parseInt(req.params.id);
      const { title, content, isPublished } = req.body;

      // Validate post ID
      if (isNaN(postId) || postId <= 0) {
        return res.status(400).json({
          success: false,
          error: 'Invalid post ID',
          message: 'Post ID must be a positive integer',
        });
      }

      // Validate update input
      const validation = this.validateUpdatePostInput({ title, content, isPublished });
      if (!validation.isValid) {
        return res.status(400).json({
          success: false,
          error: 'Validation failed',
          details: validation.errors,
        });
      }

      // Prepare update data
      const updateData = {};
      if (title !== undefined) updateData.title = title.trim();
      if (content !== undefined) updateData.content = content ? content.trim() : null;
      if (isPublished !== undefined) updateData.isPublished = isPublished;

      const updatedPost = await this.postService.updatePost(postId, updateData);

      if (!updatedPost) {
        return res.status(404).json({
          success: false,
          error: 'Post not found',
          postId,
        });
      }

      res.json({
        success: true,
        data: updatedPost,
        message: 'Post updated successfully',
      });
    } catch (error) {
      logger.error('Controller error in updatePost:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to update post',
        message: error.message,
      });
    }
  }

  /**
   * Delete post
   * DELETE /api/posts/:id
   */
  async deletePost(req, res) {
    try {
      const postId = parseInt(req.params.id);

      // Validate post ID
      if (isNaN(postId) || postId <= 0) {
        return res.status(400).json({
          success: false,
          error: 'Invalid post ID',
          message: 'Post ID must be a positive integer',
        });
      }

      const deletedPost = await this.postService.deletePost(postId);

      if (!deletedPost) {
        return res.status(404).json({
          success: false,
          error: 'Post not found',
          postId,
        });
      }

      res.json({
        success: true,
        data: deletedPost,
        message: 'Post deleted successfully',
      });
    } catch (error) {
      logger.error('Controller error in deletePost:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to delete post',
        message: error.message,
      });
    }
  }

  /**
   * Get posts by author
   * GET /api/posts/author/:authorId
   */
  async getPostsByAuthor(req, res) {
    try {
      const authorId = parseInt(req.params.authorId);
      const { published } = req.query;

      // Validate author ID
      if (isNaN(authorId) || authorId <= 0) {
        return res.status(400).json({
          success: false,
          error: 'Invalid author ID',
          message: 'Author ID must be a positive integer',
        });
      }

      // Parse filters
      const filters = {};
      if (published !== undefined) {
        filters.published = published === 'true';
      }

      const posts = await this.postService.getPostsByAuthor(authorId, filters);

      res.json({
        success: true,
        data: posts,
        count: posts.length,
        authorId,
        filters,
      });
    } catch (error) {
      logger.error('Controller error in getPostsByAuthor:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch posts by author',
        message: error.message,
      });
    }
  }

  /**
   * Get post statistics
   * GET /api/posts/stats
   */
  async getPostStats(req, res) {
    try {
      const stats = await this.postService.getPostStats();

      res.json({
        success: true,
        data: stats,
        message: 'Post statistics retrieved successfully',
      });
    } catch (error) {
      logger.error('Controller error in getPostStats:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch post statistics',
        message: error.message,
      });
    }
  }

  /**
   * Validate create post input
   * @param {Object} data - Input data to validate
   * @returns {Object} Validation result
   */
  validateCreatePostInput(data) {
    const { title, content, authorId, isPublished } = data;
    const errors = [];

    // Required field validation
    if (!title || typeof title !== 'string' || title.trim().length === 0) {
      errors.push('Title is required and must be a non-empty string');
    }

    if (!authorId || !Number.isInteger(parseInt(authorId)) || parseInt(authorId) <= 0) {
      errors.push('AuthorId is required and must be a positive integer');
    }

    // Optional field validation
    if (content !== undefined && content !== null && typeof content !== 'string') {
      errors.push('Content must be a string or null');
    }

    if (isPublished !== undefined && typeof isPublished !== 'boolean') {
      errors.push('isPublished must be a boolean');
    }

    // Length validation
    if (title && title.trim().length > 255) {
      errors.push('Title must be 255 characters or less');
    }

    if (content && content.trim().length > 10000) {
      errors.push('Content must be 10,000 characters or less');
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  /**
   * Validate update post input
   * @param {Object} data - Input data to validate
   * @returns {Object} Validation result
   */
  validateUpdatePostInput(data) {
    const { title, content, isPublished } = data;
    const errors = [];

    // At least one field must be provided
    if (title === undefined && content === undefined && isPublished === undefined) {
      errors.push('At least one field must be provided for update');
    }

    // Field validation
    if (title !== undefined) {
      if (typeof title !== 'string' || title.trim().length === 0) {
        errors.push('Title must be a non-empty string');
      } else if (title.trim().length > 255) {
        errors.push('Title must be 255 characters or less');
      }
    }

    if (content !== undefined && content !== null && typeof content !== 'string') {
      errors.push('Content must be a string or null');
    }

    if (content && content.trim().length > 10000) {
      errors.push('Content must be 10,000 characters or less');
    }

    if (isPublished !== undefined && typeof isPublished !== 'boolean') {
      errors.push('isPublished must be a boolean');
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }
}

module.exports = PostController;