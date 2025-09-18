const { posts, users } = require('../models/schema');
const { eq, desc } = require('drizzle-orm');
const logger = require('../config/logger');

class PostService {
  constructor(db) {
    this.db = db;
  }

  /**
   * Get all posts with optional filtering
   * @param {Object} filters - Filter options
   * @param {boolean} filters.published - Filter by published status
   * @returns {Promise<Array>} Array of posts with author information
   */
  async getAllPosts(filters = {}) {
    try {
      let query = this.db
        .select({
          id: posts.id,
          title: posts.title,
          content: posts.content,
          isPublished: posts.isPublished,
          createdAt: posts.createdAt,
          updatedAt: posts.updatedAt,
          author: {
            id: users.id,
            name: users.name,
            email: users.email,
          },
        })
        .from(posts)
        .leftJoin(users, eq(posts.authorId, users.id))
        .orderBy(desc(posts.createdAt));

      // Apply published filter if specified
      if (filters.published !== undefined) {
        query = query.where(eq(posts.isPublished, filters.published));
      }

      const result = await query;
      logger.info(`Retrieved ${result.length} posts`);
      return result;
    } catch (error) {
      logger.error('Error fetching posts:', error);
      throw new Error('Failed to fetch posts');
    }
  }

  /**
   * Get a single post by ID
   * @param {number} postId - The post ID
   * @returns {Promise<Object|null>} Post with author information or null if not found
   */
  async getPostById(postId) {
    try {
      const [post] = await this.db
        .select({
          id: posts.id,
          title: posts.title,
          content: posts.content,
          isPublished: posts.isPublished,
          createdAt: posts.createdAt,
          updatedAt: posts.updatedAt,
          author: {
            id: users.id,
            name: users.name,
            email: users.email,
          },
        })
        .from(posts)
        .leftJoin(users, eq(posts.authorId, users.id))
        .where(eq(posts.id, postId));

      if (post) {
        logger.info(`Retrieved post ${postId}`);
      } else {
        logger.warn(`Post ${postId} not found`);
      }

      return post || null;
    } catch (error) {
      logger.error(`Error fetching post ${postId}:`, error);
      throw new Error('Failed to fetch post');
    }
  }

  /**
   * Create a new post
   * @param {Object} postData - Post creation data
   * @param {string} postData.title - Post title
   * @param {string} postData.content - Post content
   * @param {number} postData.authorId - Author user ID
   * @param {boolean} postData.isPublished - Published status
   * @returns {Promise<Object>} Created post
   */
  async createPost(postData) {
    try {
      const { title, content, authorId, isPublished = false } = postData;

      // Validate required fields
      if (!title || !authorId) {
        throw new Error('Title and authorId are required');
      }

      // Check if author exists
      const authorExists = await this.validateAuthorExists(authorId);
      if (!authorExists) {
        throw new Error('Author not found');
      }

      // Create post
      const [newPost] = await this.db.insert(posts).values({
        title,
        content: content || null,
        authorId,
        isPublished,
      }).returning({
        id: posts.id,
        title: posts.title,
        content: posts.content,
        authorId: posts.authorId,
        isPublished: posts.isPublished,
        createdAt: posts.createdAt,
      });

      logger.info(`Post created with ID ${newPost.id}`, { postId: newPost.id, authorId });
      return newPost;
    } catch (error) {
      logger.error('Error creating post:', error);
      throw error;
    }
  }

  /**
   * Update an existing post
   * @param {number} postId - Post ID to update
   * @param {Object} updateData - Data to update
   * @returns {Promise<Object|null>} Updated post or null if not found
   */
  async updatePost(postId, updateData) {
    try {
      const { title, content, isPublished } = updateData;

      // Build update object with only provided fields
      const updates = { updatedAt: new Date() };
      if (title !== undefined) updates.title = title;
      if (content !== undefined) updates.content = content;
      if (isPublished !== undefined) updates.isPublished = isPublished;

      const [updatedPost] = await this.db
        .update(posts)
        .set(updates)
        .where(eq(posts.id, postId))
        .returning({
          id: posts.id,
          title: posts.title,
          content: posts.content,
          authorId: posts.authorId,
          isPublished: posts.isPublished,
          createdAt: posts.createdAt,
          updatedAt: posts.updatedAt,
        });

      if (updatedPost) {
        logger.info(`Post ${postId} updated successfully`);
      } else {
        logger.warn(`Post ${postId} not found for update`);
      }

      return updatedPost || null;
    } catch (error) {
      logger.error(`Error updating post ${postId}:`, error);
      throw new Error('Failed to update post');
    }
  }

  /**
   * Delete a post
   * @param {number} postId - Post ID to delete
   * @returns {Promise<Object|null>} Deleted post info or null if not found
   */
  async deletePost(postId) {
    try {
      const [deletedPost] = await this.db
        .delete(posts)
        .where(eq(posts.id, postId))
        .returning({ id: posts.id, title: posts.title });

      if (deletedPost) {
        logger.info(`Post ${postId} deleted successfully`);
      } else {
        logger.warn(`Post ${postId} not found for deletion`);
      }

      return deletedPost || null;
    } catch (error) {
      logger.error(`Error deleting post ${postId}:`, error);
      throw new Error('Failed to delete post');
    }
  }

  /**
   * Get posts by author
   * @param {number} authorId - Author user ID
   * @param {Object} filters - Additional filters
   * @returns {Promise<Array>} Array of posts by the author
   */
  async getPostsByAuthor(authorId, filters = {}) {
    try {
      let query = this.db
        .select({
          id: posts.id,
          title: posts.title,
          content: posts.content,
          isPublished: posts.isPublished,
          createdAt: posts.createdAt,
          updatedAt: posts.updatedAt,
        })
        .from(posts)
        .where(eq(posts.authorId, authorId))
        .orderBy(desc(posts.createdAt));

      // Apply published filter if specified
      if (filters.published !== undefined) {
        query = query.where(eq(posts.isPublished, filters.published));
      }

      const result = await query;
      logger.info(`Retrieved ${result.length} posts for author ${authorId}`);
      return result;
    } catch (error) {
      logger.error(`Error fetching posts for author ${authorId}:`, error);
      throw new Error('Failed to fetch posts by author');
    }
  }

  /**
   * Validate if an author exists
   * @param {number} authorId - Author user ID
   * @returns {Promise<boolean>} True if author exists
   */
  async validateAuthorExists(authorId) {
    try {
      const [author] = await this.db.select({ id: users.id }).from(users).where(eq(users.id, authorId));
      return !!author;
    } catch (error) {
      logger.error(`Error validating author ${authorId}:`, error);
      throw new Error('Failed to validate author');
    }
  }

  /**
   * Get post statistics
   * @returns {Promise<Object>} Post statistics
   */
  async getPostStats() {
    try {
      const allPosts = await this.db.select({ 
        id: posts.id, 
        isPublished: posts.isPublished 
      }).from(posts);

      const stats = {
        total: allPosts.length,
        published: allPosts.filter(p => p.isPublished).length,
        draft: allPosts.filter(p => !p.isPublished).length,
      };

      logger.info('Post statistics retrieved', stats);
      return stats;
    } catch (error) {
      logger.error('Error fetching post statistics:', error);
      throw new Error('Failed to fetch post statistics');
    }
  }
}

module.exports = PostService;