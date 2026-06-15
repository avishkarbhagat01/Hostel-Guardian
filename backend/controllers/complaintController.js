const Complaint = require('../models/Complaint');
const User = require('../models/User');

// Helper to mask anonymous student identity details
const maskAnonymous = (complaint, currentUserId) => {
  if (!complaint) return null;
  const compObj = complaint.toObject ? complaint.toObject() : complaint;
  
  if (
    compObj.isAnonymous &&
    compObj.student &&
    compObj.student._id &&
    compObj.student._id.toString() !== currentUserId
  ) {
    compObj.student.name = 'Anonymous Student';
    compObj.student.email = 'N/A';
    compObj.student.phone = 'N/A';
    compObj.student.roomNumber = 'N/A';
  }
  return compObj;
};

// @desc    Create a new complaint
// @route   POST /api/v1/complaints
// @access  Private (Student only)
const createComplaint = async (req, res, next) => {
  try {
    const { title, description, category, severity, isAnonymous } = req.body;

    let photoEvidence = undefined;
    let videoEvidence = undefined;

    if (req.files) {
      if (req.files.photo && req.files.photo[0]) {
        photoEvidence = `/uploads/${req.files.photo[0].filename}`;
      }
      if (req.files.video && req.files.video[0]) {
        videoEvidence = `/uploads/${req.files.video[0].filename}`;
      }
    }

    const complaint = await Complaint.create({
      student: req.user.id,
      title,
      description,
      category,
      severity,
      isAnonymous: isAnonymous === 'true' || isAnonymous === true,
      photoEvidence,
      videoEvidence,
    });

    res.status(201).json({
      success: true,
      data: complaint,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get complaints based on role
// @route   GET /api/v1/complaints
// @access  Private
const getComplaints = async (req, res, next) => {
  try {
    let query = {};

    // RBAC Query Filter
    if (req.user.role === 'student') {
      // Students only see their own complaints
      query.student = req.user.id;
    } else if (req.user.role === 'warden') {
      // Wardens see complaints from students in their hostel
      // We first find all students in the warden's hostel
      const studentIds = await User.find({
        role: 'student',
        hostelName: req.user.hostelName,
      }).select('_id');

      query.student = { $in: studentIds.map((student) => student._id) };
    }
    // Admin sees all, so query remains empty for Admin

    const complaints = await Complaint.find(query)
      .populate('student', 'name email roomNumber hostelName phone')
      .populate('assignedTo', 'name role')
      .sort({ createdAt: -1 });

    // Apply anonymous masking
    const maskedComplaints = complaints.map((c) => maskAnonymous(c, req.user.id));

    res.json({
      success: true,
      data: maskedComplaints,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get a single complaint details by ID
// @route   GET /api/v1/complaints/:id
// @access  Private
const getComplaintById = async (req, res, next) => {
  try {
    const complaint = await Complaint.findById(req.params.id)
      .populate('student', 'name email roomNumber hostelName phone')
      .populate('assignedTo', 'name role')
      .populate('comments.sender', 'name role');

    if (!complaint) {
      res.statusCode = 404;
      throw new Error('Complaint not found');
    }

    // Access authorization check
    if (req.user.role === 'student' && complaint.student._id.toString() !== req.user.id) {
      res.statusCode = 403;
      throw new Error('Not authorized to access this complaint');
    }

    if (req.user.role === 'warden' && complaint.student.hostelName !== req.user.hostelName) {
      res.statusCode = 403;
      throw new Error('Not authorized to access complaints of another hostel');
    }

    const maskedComplaint = maskAnonymous(complaint, req.user.id);

    res.json({
      success: true,
      data: maskedComplaint,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update complaint details (Edit)
// @route   PUT /api/v1/complaints/:id
// @access  Private (Student only, only if status is submitted)
const updateComplaint = async (req, res, next) => {
  try {
    let complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      res.statusCode = 404;
      throw new Error('Complaint not found');
    }

    // User check
    if (complaint.student.toString() !== req.user.id) {
      res.statusCode = 403;
      throw new Error('Not authorized to modify this complaint');
    }

    // Status check
    if (complaint.status !== 'submitted') {
      res.statusCode = 400;
      throw new Error('Tickets can only be modified in the submitted status');
    }

    const { title, description, category, severity, isAnonymous } = req.body;

    complaint.title = title || complaint.title;
    complaint.description = description || complaint.description;
    complaint.category = category || complaint.category;
    complaint.severity = severity || complaint.severity;
    if (isAnonymous !== undefined) {
      complaint.isAnonymous = isAnonymous === 'true' || isAnonymous === true;
    }

    if (req.files) {
      if (req.files.photo && req.files.photo[0]) {
        complaint.photoEvidence = `/uploads/${req.files.photo[0].filename}`;
      }
      if (req.files.video && req.files.video[0]) {
        complaint.videoEvidence = `/uploads/${req.files.video[0].filename}`;
      }
    }

    await complaint.save();

    complaint = await Complaint.findById(req.params.id)
      .populate('student', 'name email roomNumber hostelName phone')
      .populate('assignedTo', 'name role');

    res.json({
      success: true,
      data: complaint,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a complaint ticket
// @route   DELETE /api/v1/complaints/:id
// @access  Private (Student only, only if status is submitted)
const deleteComplaint = async (req, res, next) => {
  try {
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      res.statusCode = 404;
      throw new Error('Complaint not found');
    }

    // User check
    if (complaint.student.toString() !== req.user.id) {
      res.statusCode = 403;
      throw new Error('Not authorized to delete this complaint');
    }

    // Status check
    if (complaint.status !== 'submitted') {
      res.statusCode = 400;
      throw new Error('Tickets can only be deleted in the submitted status');
    }

    await complaint.deleteOne();

    res.json({
      success: true,
      message: 'Complaint ticket deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update complaint status
// @route   PUT /api/v1/complaints/:id/status
// @access  Private (Warden/Admin only)
const updateComplaintStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    let complaint = await Complaint.findById(req.params.id).populate('student', 'hostelName');

    if (!complaint) {
      res.statusCode = 404;
      throw new Error('Complaint not found');
    }

    // Warden authorization check for hostel matching
    if (req.user.role === 'warden' && complaint.student.hostelName !== req.user.hostelName) {
      res.statusCode = 403;
      throw new Error('Not authorized to manage complaints of another hostel');
    }

    complaint.status = status;
    complaint.assignedTo = req.user.id;

    if (status === 'closed') {
      complaint.resolvedAt = Date.now();
    } else {
      complaint.resolvedAt = undefined;
    }

    await complaint.save();

    // Re-populate for sending back
    complaint = await Complaint.findById(req.params.id)
      .populate('student', 'name email roomNumber hostelName phone')
      .populate('assignedTo', 'name role')
      .populate('comments.sender', 'name role');

    const maskedComplaint = maskAnonymous(complaint, req.user.id);

    res.json({
      success: true,
      data: maskedComplaint,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add comment to complaint
// @route   POST /api/v1/complaints/:id/comments
// @access  Private
const addComplaintComment = async (req, res, next) => {
  try {
    const { message } = req.body;
    let complaint = await Complaint.findById(req.params.id).populate('student', 'hostelName');

    if (!complaint) {
      res.statusCode = 404;
      throw new Error('Complaint not found');
    }

    // Access authorization check
    if (req.user.role === 'student' && complaint.student._id.toString() !== req.user.id) {
      res.statusCode = 403;
      throw new Error('Not authorized to comment on this complaint');
    }

    if (req.user.role === 'warden' && complaint.student.hostelName !== req.user.hostelName) {
      res.statusCode = 403;
      throw new Error('Not authorized to comment on complaints of another hostel');
    }

    const newComment = {
      sender: req.user.id,
      message,
    };

    complaint.comments.push(newComment);
    await complaint.save();

    // Re-populate and send
    complaint = await Complaint.findById(req.params.id)
      .populate('student', 'name email roomNumber hostelName phone')
      .populate('assignedTo', 'name role')
      .populate('comments.sender', 'name role');

    res.json({
      success: true,
      data: complaint.comments,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createComplaint,
  getComplaints,
  getComplaintById,
  updateComplaint,
  deleteComplaint,
  updateComplaintStatus,
  addComplaintComment,
};
