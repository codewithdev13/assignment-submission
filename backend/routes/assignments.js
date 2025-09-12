const express = require('express');
const { body, validationResult, query } = require('express-validator');
const Assignment = require('../models/Assignment');
const Submission = require('../models/Submission');
const { protect, authorize } = require('../middleware/auth');
const { upload, handleUploadErrors, processUploadedFiles, deleteFile } = require('../middleware/upload');
const path = require('path');

const router = express.Router();

// Validation middleware
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation errors',
      errors: errors.array()
    });
  }
  next();
};

// @route   GET /api/assignments
// @desc    Get all assignments
// @access  Private
router.get('/', protect, (req, res, next) => {
  console.log('GET /assignments - User:', req.user?.email, 'Role:', req.user?.role);
  next();
}, [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  query('subject')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Subject filter cannot be empty'),
  query('status')
    .optional()
    .isIn(['active', 'inactive', 'all'])
    .withMessage('Status must be active, inactive, or all')
], handleValidationErrors, async (req, res) => {
  try {
    console.log('Processing assignments request for user:', req.user?.email);
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const { subject, status = 'active', search } = req.query;

    // Build query
    let query = {};
    
    // Filter by status
    if (status !== 'all') {
      query.isActive = status === 'active';
    }
    
    // Filter by subject
    if (subject) {
      query.subject = new RegExp(subject, 'i');
    }
    
    // Search functionality
    if (search) {
      query.$or = [
        { title: new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') },
        { subject: new RegExp(search, 'i') }
      ];
    }
    
    // For students, only show active assignments
    if (req.user && req.user.role === 'student') {
      query.isActive = true;
    }

    const assignments = await Assignment.find(query)
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Assignment.countDocuments(query);
    const totalPages = Math.ceil(total / limit);

    // Add submission metadata for students
    const assignmentsWithMeta = await Promise.all(assignments.map(async assignment => {
      const assignmentObj = assignment.toObject();
      
      if (req.user.role === 'student') {
        // Check if student has submitted this assignment
        const userSubmission = await Submission.findOne({
          assignment: assignment._id,
          student: req.user._id
        });
        
        assignmentObj.userSubmission = userSubmission;
        assignmentObj.hasSubmitted = !!userSubmission;
        assignmentObj.submissionStatus = userSubmission ? userSubmission.status : null;
      }
      
      return assignmentObj;
    }));

    res.status(200).json({
      success: true,
      count: assignments.length,
      total,
      totalPages,
      currentPage: page,
      assignments: assignmentsWithMeta
    });
  } catch (error) {
    console.error('Get assignments error:', error);
    console.error('Error stack:', error.stack);
    res.status(500).json({
      success: false,
      message: 'Server error fetching assignments',
      error: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// @route   GET /api/assignments/:id/download
// @desc    Download assignment question file
// @access  Private
router.get('/:id/download', protect, async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id);
    
    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: 'Assignment not found'
      });
    }
    
    // Students can only access active assignments
    if (req.user.role === 'student' && !assignment.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Assignment not found'
      });
    }
    
    if (!assignment.questionFile || !assignment.questionFile.path) {
      return res.status(404).json({
        success: false,
        message: 'No question file available for this assignment'
      });
    }
    
    const fs = require('fs');
    let filePath;
    
    // Handle both absolute and relative paths
    if (path.isAbsolute(assignment.questionFile.path)) {
      filePath = assignment.questionFile.path;
    } else {
      filePath = path.join(__dirname, '..', assignment.questionFile.path);
    }
    
    console.log('Attempting to download file from:', filePath);
    
    // Check if file exists
    if (!fs.existsSync(filePath)) {
      console.log('File not found at path:', filePath);
      return res.status(404).json({
        success: false,
        message: 'Question file not found on server'
      });
    }
    
    // Set headers for download
    res.setHeader('Content-Disposition', `attachment; filename="${assignment.questionFile.originalName || 'question.pdf'}"`);
    res.setHeader('Content-Type', 'application/pdf');
    
    // Stream the file
    const fileStream = fs.createReadStream(filePath);
    fileStream.on('error', (err) => {
      console.error('File stream error:', err);
      if (!res.headersSent) {
        res.status(500).json({
          success: false,
          message: 'Error reading file'
        });
      }
    });
    
    fileStream.pipe(res);
    
  } catch (error) {
    console.error('Download assignment file error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error downloading file',
      error: error.message
    });
  }
});

// @route   GET /api/assignments/:id
// @desc    Get single assignment
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id)
      .populate('createdBy', 'name email');

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: 'Assignment not found'
      });
    }

    // Students can only see active assignments
    if (req.user.role === 'student' && !assignment.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Assignment not found'
      });
    }

    const assignmentObj = assignment.toObject();
    
    if (req.user.role === 'student') {
      // Check if student has submitted this assignment
      const userSubmission = await Submission.findOne({
        assignment: assignment._id,
        student: req.user._id
      });
      
      assignmentObj.userSubmission = userSubmission;
      assignmentObj.hasSubmitted = !!userSubmission;
      assignmentObj.submissionStatus = userSubmission ? userSubmission.status : null;
    }

    res.status(200).json({
      success: true,
      assignment: assignmentObj
    });
  } catch (error) {
    console.error('Get assignment error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching assignment',
      error: error.message
    });
  }
});

// @route   POST /api/assignments
// @desc    Create new assignment
// @access  Private (Admin/Teacher only)
router.post('/', protect, authorize('admin', 'teacher'), upload.single('questionFile'), (req, res, next) => {
  // Parse allowedFileTypes before validation
  if (req.body.allowedFileTypes && typeof req.body.allowedFileTypes === 'string') {
    try {
      req.body.allowedFileTypes = JSON.parse(req.body.allowedFileTypes);
    } catch {
      req.body.allowedFileTypes = req.body.allowedFileTypes.split(',').map(type => type.trim());
    }
  }
  next();
}, [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Title is required')
    .isLength({ max: 100 })
    .withMessage('Title cannot exceed 100 characters'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Description is required')
    .isLength({ max: 2000 })
    .withMessage('Description cannot exceed 2000 characters'),
  body('instructions')
    .trim()
    .notEmpty()
    .withMessage('Instructions are required')
    .isLength({ max: 5000 })
    .withMessage('Instructions cannot exceed 5000 characters'),
  body('subject')
    .trim()
    .notEmpty()
    .withMessage('Subject is required')
    .isLength({ max: 50 })
    .withMessage('Subject cannot exceed 50 characters'),
  body('maxMarks')
    .isInt({ min: 1, max: 1000 })
    .withMessage('Max marks must be between 1 and 1000'),
  body('dueDate')
    .isISO8601()
    .withMessage('Due date must be a valid date')
    .custom((value) => {
      if (new Date(value) <= new Date()) {
        throw new Error('Due date must be in the future');
      }
      return true;
    }),
  body('allowedFileTypes')
    .optional()
    .isArray()
    .withMessage('Allowed file types must be an array'),
  body('maxFileSize')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Max file size must be between 1 and 100 MB'),
  body('allowLateSubmissions')
    .optional()
    .isBoolean()
    .withMessage('Allow late submissions must be boolean'),
  body('lateSubmissionPenalty')
    .optional()
    .isInt({ min: 0, max: 100 })
    .withMessage('Late submission penalty must be between 0 and 100')
], handleValidationErrors, handleUploadErrors, processUploadedFiles, async (req, res) => {
  try {
    const assignmentData = {
      ...req.body,
      createdBy: req.user._id,
      dueDate: new Date(req.body.dueDate)
    };

    // Add question file if uploaded
    if (req.file) {
      assignmentData.questionFile = {
        filename: req.file.filename,
        originalName: req.file.originalname,
        path: req.file.path,
        size: req.file.size,
        uploadDate: new Date()
      };
    }

    const assignment = await Assignment.create(assignmentData);
    
    await assignment.populate('createdBy', 'name email');

    res.status(201).json({
      success: true,
      message: 'Assignment created successfully',
      assignment
    });
  } catch (error) {
    // Clean up uploaded file on error
    if (req.file && req.file.path) {
      deleteFile(req.file.path);
    }
    console.error('Create assignment error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error creating assignment',
      error: error.message
    });
  }
});

// @route   PUT /api/assignments/:id
// @desc    Update assignment
// @access  Private (Admin/Teacher only)
router.put('/:id', protect, authorize('admin', 'teacher'), upload.single('questionFile'), (req, res, next) => {
  // Parse allowedFileTypes before validation
  if (req.body.allowedFileTypes && typeof req.body.allowedFileTypes === 'string') {
    try {
      req.body.allowedFileTypes = JSON.parse(req.body.allowedFileTypes);
    } catch {
      req.body.allowedFileTypes = req.body.allowedFileTypes.split(',').map(type => type.trim());
    }
  }
  next();
}, [
  body('title')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Title cannot be empty')
    .isLength({ max: 100 })
    .withMessage('Title cannot exceed 100 characters'),
  body('description')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Description cannot be empty')
    .isLength({ max: 2000 })
    .withMessage('Description cannot exceed 2000 characters'),
  body('instructions')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Instructions cannot be empty')
    .isLength({ max: 5000 })
    .withMessage('Instructions cannot exceed 5000 characters'),
  body('subject')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Subject cannot be empty')
    .isLength({ max: 50 })
    .withMessage('Subject cannot exceed 50 characters'),
  body('maxMarks')
    .optional()
    .isInt({ min: 1, max: 1000 })
    .withMessage('Max marks must be between 1 and 1000'),
  body('dueDate')
    .optional()
    .isISO8601()
    .withMessage('Due date must be a valid date'),
  body('allowedFileTypes')
    .optional()
    .isArray()
    .withMessage('Allowed file types must be an array'),
  body('maxFileSize')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Max file size must be between 1 and 100 MB'),
  body('isActive')
    .optional()
    .isBoolean()
    .withMessage('isActive must be boolean')
], handleValidationErrors, async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id);
    
    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: 'Assignment not found'
      });
    }

    // Only teachers are restricted to their own assignments, admin can edit any
    if (req.user.role === 'teacher' && assignment.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to edit this assignment'
      });
    }

    // Update assignment
    Object.keys(req.body).forEach(key => {
      if (req.body[key] !== undefined) {
        if (key === 'dueDate') {
          assignment[key] = new Date(req.body[key]);
        } else {
          assignment[key] = req.body[key];
        }
      }
    });

    await assignment.save();
    await assignment.populate('createdBy', 'name email');

    res.status(200).json({
      success: true,
      message: 'Assignment updated successfully',
      assignment
    });
  } catch (error) {
    console.error('Update assignment error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating assignment',
      error: error.message
    });
  }
});

// @route   DELETE /api/assignments/:id
// @desc    Delete assignment
// @access  Private (Admin/Teacher only)
router.delete('/:id', protect, authorize('admin', 'teacher'), async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id);
    
    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: 'Assignment not found'
      });
    }

    // Only teachers are restricted to their own assignments, admin can delete any
    if (req.user.role === 'teacher' && assignment.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this assignment'
      });
    }

    await Assignment.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Assignment deleted successfully'
    });
  } catch (error) {
    console.error('Delete assignment error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error deleting assignment',
      error: error.message
    });
  }
});

module.exports = router;
