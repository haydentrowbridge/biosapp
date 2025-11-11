const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

// User routes
router.get('/profile', authenticate, userController.getProfile);
router.put('/profile', authenticate, userController.updateProfile);

// Admin routes
router.get('/pending', authenticate, authorize('ADMIN'), userController.getPendingUsers);
router.put('/:id/approve', authenticate, authorize('ADMIN'), userController.approveUser);
router.put('/:id/reject', authenticate, authorize('ADMIN'), userController.rejectUser);
router.put('/:id/suspend', authenticate, authorize('ADMIN'), userController.suspendUser);

module.exports = router;
