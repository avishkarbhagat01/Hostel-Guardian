const express = require('express');
const { body } = require('express-validator');
const {
  createNotice,
  getNotices,
  deleteNotice,
} = require('../controllers/noticeController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validatorMiddleware');

const router = express.Router();

router.use(protect);

router.route('/')
  .post(
    authorizeRoles('warden', 'admin'),
    [
      body('title', 'Title is required').notEmpty(),
      body('content', 'Content is required').notEmpty(),
      body('targetHostel', 'Target hostel is required').notEmpty(),
      validate,
    ],
    createNotice
  )
  .get(getNotices);

router.route('/:id')
  .delete(authorizeRoles('warden', 'admin'), deleteNotice);

module.exports = router;
