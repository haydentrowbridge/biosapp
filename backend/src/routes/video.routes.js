const express = require('express');
const router = express.Router();
const videoController = require('../controllers/video.controller');
const { authenticate, authorize, optionalAuth } = require('../middleware/auth.middleware');
const { body } = require('express-validator');

// Validation
const createVideoValidation = [
  body('title').trim().notEmpty(),
  body('description').trim().notEmpty(),
  body('videoUrl').trim().notEmpty(),
  body('duration').isInt({ min: 1 }),
  body('topics').isArray().optional(),
  body('scriptureRefs').isArray().optional()
];

// Public routes
router.get('/feed', optionalAuth, videoController.getFeed);
router.get('/:id', optionalAuth, videoController.getVideoById);

// Authenticated routes
router.post('/:id/view', authenticate, videoController.trackView);
router.post('/:id/like', authenticate, videoController.toggleLike);
router.post('/:id/comment', authenticate, videoController.addComment);

// Creator routes
router.post('/', authenticate, authorize('CREATOR', 'ADMIN'), createVideoValidation, videoController.createVideo);
router.put('/:id', authenticate, authorize('CREATOR', 'ADMIN'), videoController.updateVideo);
router.delete('/:id', authenticate, authorize('CREATOR', 'ADMIN'), videoController.deleteVideo);

// Admin routes
router.get('/pending/review', authenticate, authorize('ADMIN'), videoController.getPendingVideos);
router.put('/:id/approve', authenticate, authorize('ADMIN'), videoController.approveVideo);
router.put('/:id/reject', authenticate, authorize('ADMIN'), videoController.rejectVideo);

module.exports = router;
