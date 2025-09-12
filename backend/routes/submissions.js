const express = require('express');
const { body, validationResult, query } = require('express-validator');
const mongoose = require('mongoose');
const Assignment = require('../models/Assignment');
const Submission = require('../models/Submission');
const { protect, authorize } = require('../middleware/auth');
const { upload, createUploadForAssignment, handleUploadErrors, checkAssignmentFileConstraints, processUploadedFiles, deleteFiles } = require('../middleware/upload');
const { sendEmail, getFeedbackEmail, getGradingEmail } = require('../utils/sendEmail');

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

// Middleware to check assignment existence and add to request
const getAssignment = async (req, res, next) => {
  try {
    let assignmentId;
    
    // Get assignment ID from params or body
    if (req.params.assignmentId) {
      assignmentId = req.params.assignmentId;
    } else if (req.body.assignment) {
      assignmentId = req.body.assignment;
    } else {
      return res.status(400).json({
        success: false,
        message: 'Assignment ID is required'
      });
    }

    const assignment = await Assignment.findById(assignmentId);
    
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

    req.assignment = assignment;
    next();
  } catch (error) {
    console.error('Get assignment error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching assignment',
      error: error.message
    });
  }
};

// @route   GET /api/submissions
// @desc    Get all submissions (filtered by user role)
// @access  Private
router.get('/', protect, [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  query('status')
    .optional()
    .isIn(['draft', 'submitted', 'under_review', 'graded', 'returned'])
    .withMessage('Invalid status'),
  query('assignment')
    .optional()
    .isMongoId()
    .withMessage('Assignment ID must be valid')
], handleValidationErrors, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const { status, assignment: assignmentId } = req.query;

    // Build query based on user role
    let query = {};
    
    if (req.user.role === 'student') {
      // Students can only see their own submissions
      query.student = req.user._id;
    } else if (req.user.role === 'admin' || req.user.role === 'teacher') {
      // Admins and teachers can see all submissions
      // No additional filter needed
    }

    // Filter by status if provided
    if (status) {
      query.status = status;
    }

    // Filter by assignment if provided
    if (assignmentId) {
      query.assignment = assignmentId;
    }

    const submissions = await Submission.find(query)
      .populate('assignment', 'title subject dueDate maxMarks')
      .populate('student', 'name email studentId')
      .populate('grade.gradedBy', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Submission.countDocuments(query);
    const totalPages = Math.ceil(total / limit);

    res.status(200).json({
      success: true,
      count: submissions.length,
      total,
      totalPages,
      currentPage: page,
      submissions
    });
  } catch (error) {
    console.error('Get submissions error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching submissions',
      error: error.message
    });
  }
});

// @route   GET /api/submissions/:id/download/:filename
// @desc    Download submission attachment
// @access  Private
router.get('/:id/download/:filename', protect, async (req, res) => {
  try {
    const submission = await Submission.findById(req.params.id);
    
    if (!submission) {
      return res.status(404).json({
        success: false,
        message: 'Submission not found'
      });
    }
    
    // Check if user can access this submission
    if (req.user.role === 'student' && submission.student.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }
    
    // Find the attachment
    const attachment = submission.attachments.find(att => att.filename === req.params.filename);
    
    if (!attachment) {
      return res.status(404).json({
        success: false,
        message: 'File not found'
      });
    }
    
    const path = require('path');
    const fs = require('fs');
    const filePath = path.resolve(attachment.path);
    
    // Check if file exists
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        message: 'File not found on server'
      });
    }
    
    // Set headers for download
    res.setHeader('Content-Disposition', `attachment; filename="${attachment.originalName}"`);
    res.setHeader('Content-Type', attachment.mimetype);
    
    // Stream the file
    const fileStream = fs.createReadStream(filePath);
    fileStream.pipe(res);
    
  } catch (error) {
    console.error('Download file error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error downloading file',
      error: error.message
    });
  }
});

// @route   GET /api/submissions/:id
// @desc    Get single submission
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    let query = { _id: req.params.id };
    
    // Students can only see their own submissions
    if (req.user.role === 'student') {
      query.student = req.user._id;
    }

    const submission = await Submission.findOne(query)
      .populate('assignment')
      .populate('student', 'name email studentId')
      .populate('grade.gradedBy', 'name email')
      .populate('feedback.author', 'name email');

    if (!submission) {
      return res.status(404).json({
        success: false,
        message: 'Submission not found'
      });
    }

    res.status(200).json({
      success: true,
      submission
    });
  } catch (error) {
    console.error('Get submission error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching submission',
      error: error.message
    });
  }
});

// @route   POST /api/submissions
// @desc    Create new submission
// @access  Private (Student only)
router.post('/', protect, authorize('student', 'teacher'), 
  upload.array('attachments', 5),
  handleUploadErrors,
  processUploadedFiles,
  [
    body('textContent')
      .optional()
      .trim()
      .isLength({ max: 10000 })
      .withMessage('Text content cannot exceed 10000 characters'),
    body('assignment')
      .isMongoId()
      .withMessage('Assignment ID must be valid')
  ], handleValidationErrors, async (req, res) => {
  try {
    console.log('Creating submission with data:', {
      textContent: req.body.textContent,
      assignment: req.body.assignment,
      uploadedFiles: req.uploadedFiles?.length || 0,
      user: req.user._id
    });
    
    const { textContent, assignment: assignmentId } = req.body;
    
    // Get assignment
    const assignment = await Assignment.findById(assignmentId);
    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: 'Assignment not found'
      });
    }
    
    // Check file constraints
    if (req.files && req.files.length > 0) {
      const maxSizeBytes = assignment.maxFileSize * 1024 * 1024;
      for (const file of req.files) {
        if (file.size > maxSizeBytes) {
          deleteFiles(req.files);
          return res.status(400).json({
            success: false,
            message: `File ${file.originalname} exceeds maximum size of ${assignment.maxFileSize}MB`
          });
        }
      }
    }
    
    // Check if assignment allows submissions
    const canSubmit = assignment.canSubmit();
    if (!canSubmit.canSubmit) {
      if (req.files && req.files.length > 0) {
        deleteFiles(req.files);
      }
      return res.status(400).json({
        success: false,
        message: canSubmit.reason
      });
    }

    // Check if user already has a submission for this assignment
    const existingSubmission = await Submission.findOne({
      assignment: assignmentId,
      student: req.user._id
    });

    if (existingSubmission) {
      // Delete uploaded files
      if (req.files && req.files.length > 0) {
        deleteFiles(req.files);
      }
      
      return res.status(400).json({
        success: false,
        message: 'You have already submitted this assignment. Use update endpoint to modify.'
      });
    }

    // Validate that at least text or files are provided
    if (!textContent?.trim() && (!req.uploadedFiles || req.uploadedFiles.length === 0)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide either text content or file attachments'
      });
    }

    // Create submission
    const submissionData = {
      assignment: assignmentId,
      student: req.user._id,
      textContent: textContent || '',
      attachments: req.uploadedFiles || [],
      status: 'submitted',
      submittedAt: new Date()
    };

    const submission = await Submission.create(submissionData);
    await submission.populate(['assignment', 'student']);

    res.status(201).json({
      success: true,
      message: 'Submission created successfully',
      submission
    });
  } catch (error) {
    console.error('Create submission error:', error);
    
    // Delete uploaded files on error
    if (req.files && req.files.length > 0) {
      deleteFiles(req.files);
    }
    
    res.status(500).json({
      success: false,
      message: 'Server error creating submission',
      error: error.message
    });
  }
});

// @route   POST /api/submissions/:id/grade
// @desc    Grade submission
// @access  Private (Admin only)
router.post('/:id/grade', protect, authorize('admin', 'teacher'), [
  body('marks')
    .isNumeric()
    .withMessage('Marks must be a number'),
  body('comments')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Comments cannot exceed 1000 characters')
], handleValidationErrors, async (req, res) => {
  try {
    const { marks, comments } = req.body;
    
    const submission = await Submission.findById(req.params.id)
      .populate('assignment');
    
    if (!submission) {
      return res.status(404).json({
        success: false,
        message: 'Submission not found'
      });
    }
    
    // Validate marks against assignment max marks
    if (marks > submission.assignment.maxMarks) {
      return res.status(400).json({
        success: false,
        message: `Marks cannot exceed ${submission.assignment.maxMarks}`
      });
    }
    
    // Update grade
    submission.grade = {
      marks: parseFloat(marks),
      percentage: (parseFloat(marks) / submission.assignment.maxMarks) * 100,
      gradedBy: req.user._id,
      gradedAt: new Date(),
      comments: comments || ''
    };
    
    submission.status = 'graded';
    await submission.save();
    
    await submission.populate(['student', 'assignment', 'grade.gradedBy']);
    
    res.status(200).json({
      success: true,
      message: 'Submission graded successfully',
      submission
    });
  } catch (error) {
    console.error('Grade submission error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error grading submission',
      error: error.message
    });
  }
});

// @route   PUT /api/submissions/:id
// @desc    Update submission
// @access  Private (Student - own submissions only)
router.put('/:id', protect, 
  async (req, res, next) => {
    try {
      let query = { _id: req.params.id };
      if (req.user.role === 'student') {
        query.student = req.user._id;
      }
      const submission = await Submission.findOne(query).populate('assignment');
      if (submission) {
        const assignmentUpload = createUploadForAssignment(submission.assignment._id);
        assignmentUpload.array('attachments', 5)(req, res, next);
      } else {
        next();
      }
    } catch (error) {
      next(error);
    }
  },
  handleUploadErrors,
  processUploadedFiles,
  [
    body('textContent')
      .optional()
      .trim()
      .isLength({ max: 10000 })
      .withMessage('Text content cannot exceed 10000 characters'),
    body('status')
      .optional()
      .isIn(['draft', 'submitted'])
      .withMessage('Status can only be draft or submitted'),
    body('removeAttachments')
      .optional()
      .isArray()
      .withMessage('Remove attachments must be an array')
  ], handleValidationErrors, async (req, res) => {
  try {
    let query = { _id: req.params.id };
    
    // Students can only update their own submissions
    if (req.user.role === 'student') {
      query.student = req.user._id;
    }

    const submission = await Submission.findOne(query).populate('assignment');

    if (!submission) {
      // Delete uploaded files if submission not found
      if (req.files && req.files.length > 0) {
        deleteFiles(req.files);
      }
      
      return res.status(404).json({
        success: false,
        message: 'Submission not found'
      });
    }

    // Check if submission can be edited
    const canEdit = submission.canEdit();
    if (!canEdit.canEdit) {
      // Delete uploaded files if cannot edit
      if (req.files && req.files.length > 0) {
        deleteFiles(req.files);
      }
      
      return res.status(400).json({
        success: false,
        message: canEdit.reason
      });
    }

    // Check assignment file constraints for new files
    if (req.files && req.files.length > 0 && submission.assignment) {
      const maxSizeBytes = submission.assignment.maxFileSize * 1024 * 1024;
      
      for (const file of req.files) {
        if (file.size > maxSizeBytes) {
          deleteFiles(req.files);
          return res.status(400).json({
            success: false,
            message: `File ${file.originalname} exceeds maximum size of ${submission.assignment.maxFileSize}MB`
          });
        }
      }
    }

    // Save current version before updating
    submission.saveVersion();

    // Update text content if provided
    if (req.body.textContent !== undefined) {
      submission.textContent = req.body.textContent;
    }

    // Remove specified attachments
    if (req.body.removeAttachments && Array.isArray(req.body.removeAttachments)) {
      const filesToRemove = req.body.removeAttachments;
      submission.attachments = submission.attachments.filter(attachment => {
        if (filesToRemove.includes(attachment.filename)) {
          // Delete physical file
          try {
            const fs = require('fs');
            if (fs.existsSync(attachment.path)) {
              fs.unlinkSync(attachment.path);
            }
          } catch (error) {
            console.error('Error deleting file:', attachment.path, error);
          }
          return false;
        }
        return true;
      });
    }

    // Add new attachments
    if (req.uploadedFiles && req.uploadedFiles.length > 0) {
      submission.attachments.push(...req.uploadedFiles);
    }

    // Update status if provided
    if (req.body.status) {
      submission.status = req.body.status;
    }

    await submission.save();
    await submission.populate(['assignment', 'student']);

    res.status(200).json({
      success: true,
      message: 'Submission updated successfully',
      submission
    });
  } catch (error) {
    console.error('Update submission error:', error);
    
    // Delete uploaded files on error
    if (req.files && req.files.length > 0) {
      deleteFiles(req.files);
    }
    
    res.status(500).json({
      success: false,
      message: 'Server error updating submission',
      error: error.message
    });
  }
});

// @route   DELETE /api/submissions/:id
// @desc    Delete submission
// @access  Private (Student - own submissions only, Admin - all)
router.delete('/:id', protect, async (req, res) => {
  try {
    let query = { _id: req.params.id };
    
    // Students can only delete their own submissions
    if (req.user.role === 'student') {
      query.student = req.user._id;
    }

    const submission = await Submission.findOne(query);

    if (!submission) {
      return res.status(404).json({
        success: false,
        message: 'Submission not found'
      });
    }

    // Students can only delete draft submissions or within edit window
    if (req.user.role === 'student') {
      const canEdit = submission.canEdit();
      if (!canEdit.canEdit) {
        return res.status(400).json({
          success: false,
          message: canEdit.reason + ' Cannot delete submission.'
        });
      }
    }

    // Delete associated files
    if (submission.attachments && submission.attachments.length > 0) {
      deleteFiles(submission.attachments);
    }

    // Delete previous version files
    if (submission.previousVersions && submission.previousVersions.length > 0) {
      submission.previousVersions.forEach(version => {
        if (version.attachments && version.attachments.length > 0) {
          deleteFiles(version.attachments);
        }
      });
    }

    await Submission.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Submission deleted successfully'
    });
  } catch (error) {
    console.error('Delete submission error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error deleting submission',
      error: error.message
    });
  }
});

// @route   POST /api/submissions/:id/grade
// @desc    Grade submission
// @access  Private (Admin only)
router.post('/:id/grade', protect, authorize('admin', 'teacher'), [
  body('marks')
    .isFloat({ min: 0 })
    .withMessage('Marks must be a positive number'),
  body('comments')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Comments cannot exceed 1000 characters')
], handleValidationErrors, async (req, res) => {
  try {
    const { marks, comments } = req.body;
    
    const submission = await Submission.findById(req.params.id)
      .populate('assignment', 'title maxMarks')
      .populate('student', 'name email');

    if (!submission) {
      return res.status(404).json({
        success: false,
        message: 'Submission not found'
      });
    }

    // Validate marks against assignment max marks
    if (marks > submission.assignment.maxMarks) {
      return res.status(400).json({
        success: false,
        message: `Marks cannot exceed maximum marks of ${submission.assignment.maxMarks}`
      });
    }

    // Update grade
    submission.grade = {
      marks,
      comments: comments || '',
      gradedBy: req.user._id,
      gradedAt: new Date()
    };
    
    submission.status = 'graded';

    await submission.save();
    await submission.populate(['grade.gradedBy']);

    // Send email notification to student
    try {
      const loginUrl = `${process.env.CLIENT_URL}/dashboard`;
      const gradingHtml = getGradingEmail(
        submission.student.name,
        submission.assignment.title,
        marks,
        submission.assignment.maxMarks,
        comments,
        req.user.name,
        loginUrl
      );
      
      await sendEmail({
        email: submission.student.email,
        subject: `Assignment Graded: ${submission.assignment.title}`,
        html: gradingHtml
      });
    } catch (emailError) {
      console.error('Failed to send grading email:', emailError);
      // Don't fail the request if email fails
    }

    res.status(200).json({
      success: true,
      message: 'Submission graded successfully',
      submission
    });
  } catch (error) {
    console.error('Grade submission error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error grading submission',
      error: error.message
    });
  }
});

// @route   POST /api/submissions/:id/feedback
// @desc    Add feedback to submission
// @access  Private (Admin/Teacher only)
router.post('/:id/feedback', protect, authorize('admin', 'teacher'), [
  body('message')
    .trim()
    .notEmpty()
    .withMessage('Feedback message is required')
    .isLength({ max: 1000 })
    .withMessage('Feedback message cannot exceed 1000 characters'),
  body('isPrivate')
    .optional()
    .isBoolean()
    .withMessage('isPrivate must be boolean')
], handleValidationErrors, async (req, res) => {
  try {
    const { message, isPrivate = false } = req.body;
    
    const submission = await Submission.findById(req.params.id)
      .populate('student', 'name email')
      .populate('assignment', 'title');

    if (!submission) {
      return res.status(404).json({
        success: false,
        message: 'Submission not found'
      });
    }

    // Add feedback
    submission.feedback.push({
      message,
      author: req.user._id,
      isPrivate,
      createdAt: new Date()
    });

    await submission.save();
    await submission.populate(['feedback.author']);

    // Send email notification to student
    try {
      const loginUrl = `${process.env.CLIENT_URL}/dashboard`;
      const feedbackHtml = getFeedbackEmail(
        submission.student.name,
        submission.assignment.title,
        message,
        req.user.name,
        loginUrl
      );
      
      await sendEmail({
        email: submission.student.email,
        subject: `New Feedback: ${submission.assignment.title}`,
        html: feedbackHtml
      });
    } catch (emailError) {
      console.error('Failed to send feedback email:', emailError);
      // Don't fail the request if email fails
    }

    res.status(200).json({
      success: true,
      message: 'Feedback added successfully',
      feedback: submission.feedback[submission.feedback.length - 1]
    });
  } catch (error) {
    console.error('Add feedback error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error adding feedback',
      error: error.message
    });
  }
});

// @route   PUT /api/submissions/:id/status
// @desc    Update submission status
// @access  Private (Admin/Teacher only)
router.put('/:id/status', protect, authorize('admin', 'teacher'), [
  body('status')
    .isIn(['draft', 'submitted', 'under_review', 'graded', 'returned'])
    .withMessage('Invalid status')
], handleValidationErrors, async (req, res) => {
  try {
    const { status } = req.body;
    
    const submission = await Submission.findById(req.params.id);

    if (!submission) {
      return res.status(404).json({
        success: false,
        message: 'Submission not found'
      });
    }

    submission.status = status;
    await submission.save();

    res.status(200).json({
      success: true,
      message: 'Submission status updated successfully',
      submission
    });
  } catch (error) {
    console.error('Update status error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating submission status',
      error: error.message
    });
  }
});

module.exports = router;
