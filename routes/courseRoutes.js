const express = require('express');
const router = express.Router();
const courseController = require('../controllers/courseController');

// Get all courses
router.get('/', courseController.getAllCourses);

// Get categories
router.get('/categories', courseController.getCategories);

// Search courses
router.get('/search', courseController.searchCourses);

// Get single course by ID
router.get('/:id', courseController.getCourseById);

module.exports = router;
