const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const authController = require('../controllers/authController');
const auth = require('../middleware/auth');

// Register
router.post(
    '/register',
    [
        body('name').trim().notEmpty().withMessage('Name is required'),
        body('email').isEmail().withMessage('Valid email is required'),
        body('password')
            .isLength({ min: 6 })
            .withMessage('Password must be at least 6 characters')
    ],
    authController.register
);

// Login
router.post('/login', authController.login);

// Get profile (protected)
router.get('/profile', auth, authController.getProfile);

// Update profile (protected)
router.put(
    '/profile',
    auth,
    [
        body('name').trim().notEmpty().withMessage('Name is required'),
        body('email').isEmail().withMessage('Valid email is required')
    ],
    authController.updateProfile
);

// Update password (protected)
router.put(
    '/password',
    auth,
    [
        body('currentPassword').notEmpty().withMessage('Current password is required'),
        body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters')
    ],
    authController.updatePassword
);

module.exports = router;
