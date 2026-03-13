const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const auth = require('../middleware/auth');

// All payment routes require authentication

// Create order
router.post('/create-order', auth, paymentController.createOrder);

// Verify payment
router.post('/verify', auth, paymentController.verifyPayment);

// Get order history
router.get('/orders', auth, paymentController.getOrderHistory);

module.exports = router;
