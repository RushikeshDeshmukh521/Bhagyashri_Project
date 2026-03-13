const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const auth = require('../middleware/auth');
const isAdmin = require('../middleware/isAdmin');
const { uploadThumbnail, uploadPDF } = require('../middleware/upload');

// All admin routes require authentication and admin privileges
router.use(auth);
router.use(isAdmin);

// Dashboard overview
router.get('/dashboard', adminController.getDashboardOverview);

// ==================== COURSE MANAGEMENT ====================
router.get('/courses', adminController.getAllCoursesAdmin);
router.post('/courses', uploadThumbnail.single('thumbnail'), adminController.addCourse);
router.put('/courses/:id', uploadThumbnail.single('thumbnail'), adminController.updateCourse);
router.delete('/courses/:id', adminController.deleteCourse);

// Course Modules Management
router.get('/courses/:id/modules', adminController.getCourseModulesAdmin);
router.post('/courses/:id/modules', adminController.addCourseModule);
router.put('/courses/modules/:moduleId', adminController.updateCourseModule);
router.delete('/courses/modules/:moduleId', adminController.deleteCourseModule);

// ==================== BATCH MANAGEMENT ====================
router.get('/batches', adminController.getAllBatches);
router.post('/batches', uploadPDF.single('pdf'), adminController.addBatch);
router.put('/batches/:id', uploadPDF.single('pdf'), adminController.updateBatch);
router.delete('/batches/:id', adminController.deleteBatch);

// ==================== REVIEW MODERATION ====================
router.get('/reviews', adminController.getAllReviews);
router.get('/reviews/pending', adminController.getPendingReviews);
router.patch('/reviews/:id/approve', adminController.approveReview);
router.patch('/reviews/:id/reject', adminController.rejectReview);
router.post('/reviews/:id/reply', adminController.replyToReview);

// ==================== SALES & ANALYTICS ====================
router.get('/sales', adminController.getSalesStats);
router.get('/students', adminController.getAllStudents);
router.delete('/students/:id', adminController.deleteStudent);
router.get('/enrollments', adminController.getAllEnrollments);
router.delete('/enrollments/:id', adminController.deleteEnrollment);
router.get('/orders', adminController.getAllOrders);
router.get('/revenue-details', adminController.getRevenueDetails);

module.exports = router;
