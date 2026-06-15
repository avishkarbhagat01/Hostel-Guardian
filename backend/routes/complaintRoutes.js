const express = require('express');
const { body } = require('express-validator');
const {
  createComplaint,
  getComplaints,
  getComplaintById,
  updateComplaint,
  deleteComplaint,
  updateComplaintStatus,
  addComplaintComment,
} = require('../controllers/complaintController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validatorMiddleware');
const upload = require('../middleware/uploadMiddleware');

const router = express.Router();

router.use(protect);

router.route('/')
  .post(
    authorizeRoles('student'),
    upload.fields([
      { name: 'photo', maxCount: 1 },
      { name: 'video', maxCount: 1 },
    ]),
    [
      body('title', 'Title is required').notEmpty(),
      body('description', 'Description is required').notEmpty(),
      body('category', 'Category must be a valid option').isIn([
        'ragging',
        'bullying',
        'smoking',
        'alcohol',
        'drugs',
        'noise',
        'mess',
        'electrical',
        'water',
        'security',
        'damage',
      ]),
      body('severity', 'Severity must be low, medium, or high').isIn(['low', 'medium', 'high']),
      validate,
    ],
    createComplaint
  )
  .get(getComplaints);

router.route('/:id')
  .get(getComplaintById)
  .put(
    authorizeRoles('student'),
    upload.fields([
      { name: 'photo', maxCount: 1 },
      { name: 'video', maxCount: 1 },
    ]),
    [
      body('title', 'Title is required').optional().notEmpty(),
      body('description', 'Description is required').optional().notEmpty(),
      body('category', 'Category must be a valid option').optional().isIn([
        'ragging',
        'bullying',
        'smoking',
        'alcohol',
        'drugs',
        'noise',
        'mess',
        'electrical',
        'water',
        'security',
        'damage',
      ]),
      body('severity', 'Severity must be low, medium, or high').optional().isIn(['low', 'medium', 'high']),
      validate,
    ],
    updateComplaint
  )
  .delete(authorizeRoles('student'), deleteComplaint);

router.route('/:id/status')
  .put(
    authorizeRoles('warden', 'admin'),
    [
      body('status', 'Status must be submitted, under-review, assigned, action-taken, or closed').isIn([
        'submitted',
        'under-review',
        'assigned',
        'action-taken',
        'closed',
      ]),
      validate,
    ],
    updateComplaintStatus
  );

router.route('/:id/comments')
  .post(
    [
      body('message', 'Comment content is required').notEmpty(),
      validate,
    ],
    addComplaintComment
  );

module.exports = router;
