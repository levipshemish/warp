const express = require('express');
const router = express.Router();
const PostController = require('../controllers/postController');

// Initialize controller with database
let postController;

// Middleware to ensure controller is initialized with database
router.use((req, res, next) => {
  if (!postController) {
    postController = new PostController(req.app.locals.db);
  }
  next();
});

// Get all posts with authors
router.get('/', (req, res) => postController.getAllPosts(req, res));

// Get post statistics (must come before /:id route)
router.get('/stats', (req, res) => postController.getPostStats(req, res));

// Get posts by author
router.get('/author/:authorId', (req, res) => postController.getPostsByAuthor(req, res));

// Get post by ID
router.get('/:id', (req, res) => postController.getPostById(req, res));

// Create new post
router.post('/', (req, res) => postController.createPost(req, res));

// Update post
router.put('/:id', (req, res) => postController.updatePost(req, res));

// Delete post
router.delete('/:id', (req, res) => postController.deletePost(req, res));

module.exports = router;