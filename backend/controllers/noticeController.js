const Notice = require('../models/Notice');

// @desc    Create a new notice
// @route   POST /api/v1/notices
// @access  Private (Warden/Admin only)
const createNotice = async (req, res, next) => {
  try {
    const { title, content, targetHostel } = req.body;

    const notice = await Notice.create({
      title,
      content,
      createdBy: req.user.id,
      targetHostel: targetHostel || 'All',
    });

    const populatedNotice = await Notice.findById(notice._id)
      .populate('createdBy', 'name role');

    res.status(201).json({
      success: true,
      data: populatedNotice,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get notices applicable to user
// @route   GET /api/v1/notices
// @access  Private
const getNotices = async (req, res, next) => {
  try {
    let query = {};

    // Students and wardens only see notices for 'All' or their specific hostel
    if (req.user.role !== 'admin') {
      query = {
        $or: [
          { targetHostel: 'All' },
          { targetHostel: req.user.hostelName },
        ],
      };
    }
    // Admin sees all notices

    const notices = await Notice.find(query)
      .populate('createdBy', 'name role')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: notices,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete notice
// @route   DELETE /api/v1/notices/:id
// @access  Private (Warden/Admin only)
const deleteNotice = async (req, res, next) => {
  try {
    const notice = await Notice.findById(req.params.id);

    if (!notice) {
      res.statusCode = 404;
      throw new Error('Notice not found');
    }

    // Auth check: Admin can delete anything. Warden can delete only if they created it.
    if (req.user.role === 'warden' && notice.createdBy.toString() !== req.user.id) {
      res.statusCode = 403;
      throw new Error('Not authorized to delete notices posted by others');
    }

    await notice.deleteOne();

    res.json({
      success: true,
      message: 'Notice deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createNotice,
  getNotices,
  deleteNotice,
};
