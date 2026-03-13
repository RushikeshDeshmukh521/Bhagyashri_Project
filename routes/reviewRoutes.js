const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/reviewController');
const auth = require('../middleware/auth');

// Submit review (protected)
router.post('/', auth, reviewController.submitReview);

// Get approved reviews for a course (public)
router.get('/:course_id', reviewController.getApprovedReviews);

module.exports = router;
