const express = require('express');
const router = express.Router();
const enrollmentController = require('../controllers/enrollmentController');
const auth = require('../middleware/auth');

// All enrollment routes require authentication

// Enroll in a batch
router.post('/', auth, enrollmentController.enrollStudent);

// Get my batches
router.get('/my-batches', auth, enrollmentController.getMyBatches);

// Check enrollment status for a course
router.get('/check/:course_id', auth, enrollmentController.checkEnrollment);

// Get course modules & progress
router.get('/course/:course_id/modules', auth, enrollmentController.getCourseModules);

// Mark module complete/incomplete
router.post('/course/:course_id/modules/:module_id/toggle', auth, enrollmentController.toggleModuleProgress);

module.exports = router;
