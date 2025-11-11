const express = require('express');
const router = express.Router();
const contentController = require('../controllers/content.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

// Scripture routes
router.get('/scripture/search', contentController.searchScripture);
router.get('/scripture/contextual', authenticate, contentController.getContextualScripture);

// Prayer prompts
router.get('/prayer/prompts', authenticate, contentController.getPrayerPrompts);

// Admin routes for managing content
router.post('/scripture', authenticate, authorize('ADMIN'), contentController.addScripture);
router.post('/prayer', authenticate, authorize('ADMIN'), contentController.addPrayerPrompt);
router.post('/topics', authenticate, authorize('ADMIN'), contentController.addTopicKeywords);

module.exports = router;
