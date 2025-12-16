const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { protect, admin } = require('../middleware/authMiddleware');

// Authentication routes (public)
router.post('/register', userController.registerUser);
router.post('/login', userController.authUser);

// Protected and Admin routes
router.get('/', protect, admin, userController.getAllUsers); // Admin only
router.get('/:id', protect, userController.getUserById); // Protected, user can get their own details
router.put('/:id', protect, userController.updateUser); // Protected, user can update their own details
router.delete('/:id', protect, admin, userController.deleteUser); // Admin only

module.exports = router;