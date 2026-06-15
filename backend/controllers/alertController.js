const SafetyAlert = require('../models/SafetyAlert');
const User = require('../models/User');

// @desc    Trigger a safety alert (panic button)
// @route   POST /api/v1/alerts
// @access  Private
const createAlert = async (req, res, next) => {
  try {
    const { type, description, location } = req.body;

    const alert = await SafetyAlert.create({
      sender: req.user.id,
      type,
      description,
      location,
    });

    const populatedAlert = await SafetyAlert.findById(alert._id)
      .populate('sender', 'name roomNumber hostelName phone');

    res.status(201).json({
      success: true,
      data: populatedAlert,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get safety alerts based on role
// @route   GET /api/v1/alerts
// @access  Private
const getAlerts = async (req, res, next) => {
  try {
    let query = {};

    if (req.user.role === 'student') {
      // Students see active alerts in their own hostel
      const studentIds = await User.find({
        role: 'student',
        hostelName: req.user.hostelName,
      }).select('_id');

      query.sender = { $in: studentIds.map((s) => s._id) };
      query.status = 'active'; // active only for students
    } else if (req.user.role === 'warden') {
      // Wardens see alerts from students in their hostel (active/resolved)
      const studentIds = await User.find({
        hostelName: req.user.hostelName,
      }).select('_id');

      query.sender = { $in: studentIds.map((s) => s._id) };
    }
    // Admin sees all alerts

    const alerts = await SafetyAlert.find(query)
      .populate('sender', 'name roomNumber hostelName phone')
      .populate('acknowledgedBy', 'name role')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: alerts,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Acknowledge or Resolve safety alert
// @route   PUT /api/v1/alerts/:id/acknowledge
// @access  Private (Warden/Admin only)
const acknowledgeAlert = async (req, res, next) => {
  try {
    const { status } = req.body; // 'acknowledged' or 'resolved'
    let alert = await SafetyAlert.findById(req.params.id).populate('sender', 'hostelName');

    if (!alert) {
      res.statusCode = 404;
      throw new Error('Safety alert not found');
    }

    // Warden hostel validation check
    if (req.user.role === 'warden' && alert.sender.hostelName !== req.user.hostelName) {
      res.statusCode = 403;
      throw new Error('Not authorized to manage safety alerts of another hostel');
    }

    alert.status = status;
    alert.acknowledgedBy = req.user.id;
    await alert.save();

    alert = await SafetyAlert.findById(req.params.id)
      .populate('sender', 'name roomNumber hostelName phone')
      .populate('acknowledgedBy', 'name role');

    res.json({
      success: true,
      data: alert,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createAlert,
  getAlerts,
  acknowledgeAlert,
};
