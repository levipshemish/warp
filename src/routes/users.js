const express = require('express');
const router = express.Router();
const UserController = require('../controllers/userController');

// Initialize controller with database
let userController;

// Middleware to ensure controller is initialized with database
router.use((req, res, next) => {
  if (!userController) {
    userController = new UserController(req.app.locals.db);
  }
  next();
});

// Get all users (supports pagination and filtering)
router.get('/', (req, res) => userController.getAllUsers(req, res));

// Get user statistics (must come before /:id route)
router.get('/stats', (req, res) => userController.getUserStats(req, res));

// Search users
router.get('/search', (req, res) => userController.searchUsers(req, res));

// Get user by email
router.get('/email/:email', (req, res) => userController.getUserByEmail(req, res));

// Get user by ID (supports includeStats query param)
router.get('/:id', (req, res) => userController.getUserById(req, res));

// Create new user
router.post('/', (req, res) => userController.createUser(req, res));

// Update user
router.put('/:id', (req, res) => userController.updateUser(req, res));

// Delete user
router.delete('/:id', (req, res) => userController.deleteUser(req, res));

// User activation/deactivation routes
router.post('/:id/activate', (req, res) => userController.activateUser(req, res));
router.post('/:id/deactivate', (req, res) => userController.deactivateUser(req, res));

module.exports = router;