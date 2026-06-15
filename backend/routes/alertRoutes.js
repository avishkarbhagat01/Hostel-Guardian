const express = require('express');
const { body } = require('express-validator');
const {
  createAlert,
  getAlerts,
  acknowledgeAlert,
} = require('../controllers/alertController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validatorMiddleware');

const router = express.Router();

router.use(protect);

router.route('/')
  .post(
    [
      body('type', 'Alert type must be medical, fire, intruder, or other').isIn([
        'medical',
        'fire',
        'intruder',
        'other',
      ]),
      body('description', 'Description is required').notEmpty(),
      body('location', 'Location is required').notEmpty(),
      validate,
    ],
    createAlert
  )
  .get(getAlerts);

router.route('/:id/acknowledge')
  .put(
    authorizeRoles('warden', 'admin'),
    [
      body('status', 'Status must be acknowledged or resolved').isIn(['acknowledged', 'resolved']),
      validate,
    ],
    acknowledgeAlert
  );

module.exports = router;
