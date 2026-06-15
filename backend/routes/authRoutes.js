const express = require('express');
const { body } = require('express-validator');
const {
  registerUser,
  loginUser,
  getMe,
  forgotPassword,
  resetPassword,
  updateProfile,
  changePassword,
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validatorMiddleware');

const router = express.Router();

router.post(
  '/register',
  [
    body('name', 'Name is required').notEmpty(),
    body('email', 'Please provide a valid email').isEmail(),
    body('password', 'Password must be at least 6 characters').isLength({ min: 6 }),
    body('phone', 'Phone number is required').notEmpty(),
    body('hostelName', 'Hostel name is required').notEmpty(),
    body('role', 'Role must be student, warden, or admin').optional().isIn(['student', 'warden', 'admin']),
    validate,
  ],
  registerUser
);

router.post(
  '/login',
  [
    body('email', 'Please provide a valid email').isEmail(),
    body('password', 'Password is required').notEmpty(),
    validate,
  ],
  loginUser
);

router.post(
  '/forgot-password',
  [
    body('email', 'Please provide a valid email').isEmail(),
    validate,
  ],
  forgotPassword
);

router.put(
  '/reset-password/:token',
  [
    body('password', 'Password must be at least 6 characters').isLength({ min: 6 }),
    validate,
  ],
  resetPassword
);

// Protected account routes
router.get('/me', protect, getMe);

router.put(
  '/profile',
  protect,
  [
    body('name', 'Name is required').notEmpty(),
    body('phone', 'Phone number is required').notEmpty(),
    validate,
  ],
  updateProfile
);

router.put(
  '/change-password',
  protect,
  [
    body('currentPassword', 'Current password is required').notEmpty(),
    body('newPassword', 'New password must be at least 6 characters').isLength({ min: 6 }),
    validate,
  ],
  changePassword
);

module.exports = router;
