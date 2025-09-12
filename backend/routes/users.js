const express = require('express');
const { body, validationResult, query } = require('express-validator');
const User = require('../models/User');
const Assignment = require('../models/Assignment');
const Submission = require('../models/Submission');
const { protect, authorize } = require('../middleware/auth');
const { sendEmail, getWelcomeEmail } = require('../utils/sendEmail');
const { upload } = require('../middleware/upload');
const csv = require('csv-parser');
const fs = require('fs');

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

// @route   GET /api/users
// @desc    Get all users with pagination and filtering
// @access  Private (Admin/Teacher only)
router.get('/', protect, authorize('admin', 'teacher'), [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  query('role')
    .optional()
    .custom((value) => {
      if (value && !['admin', 'teacher', 'student', 'all'].includes(value)) {
        throw new Error('Role must be admin, teacher, student, or all');
      }
      return true;
    }),
  query('status')
    .optional()
    .isIn(['active', 'inactive', 'all'])
    .withMessage('Status must be active, inactive, or all')
], handleValidationErrors, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const { role, status = 'all', search } = req.query;

    // Build query
    let query = {};
    
    // Filter by role
    if (role && role !== 'all') {
      query.role = role;
    }
    
    // Filter by status
    if (status !== 'all') {
      query.isActive = status === 'active';
    }
    
    // Search functionality
    if (search) {
      query.$or = [
        { name: new RegExp(search, 'i') },
        { email: new RegExp(search, 'i') },
        { studentId: new RegExp(search, 'i') }
      ];
    }

    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await User.countDocuments(query);
    const totalPages = Math.ceil(total / limit);

    // Get user statistics
    const stats = await User.getUserStats();

    res.status(200).json({
      success: true,
      count: users.length,
      total,
      totalPages,
      currentPage: page,
      stats,
      users
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching users',
      error: error.message
    });
  }
});

// @route   GET /api/users/:id
// @desc    Get single user by ID
// @access  Private (Admin only or own profile)
router.get('/:id', protect, async (req, res) => {
  try {
    // Admin and teacher can view any user, students can only view their own profile
    if (req.user.role !== 'admin' && req.user.role !== 'teacher' && req.user._id.toString() !== req.params.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this user profile'
      });
    }

    const user = await User.findById(req.params.id).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Get user's submission stats if student
    let submissionStats = null;
    if (user.role === 'student') {
      submissionStats = await Submission.getSubmissionStats({ student: user._id });
    }

    // Get assignment stats if admin or teacher
    let assignmentStats = null;
    if (user.role === 'admin' || user.role === 'teacher') {
      assignmentStats = await Assignment.getAssignmentStats(user._id);
    }

    res.status(200).json({
      success: true,
      user,
      stats: {
        submissions: submissionStats,
        assignments: assignmentStats
      }
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching user',
      error: error.message
    });
  }
});

// @route   POST /api/users
// @desc    Create new user (Admin only)
// @access  Private (Admin only)
router.post('/', protect, authorize('admin'), [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ max: 50 })
    .withMessage('Name cannot exceed 50 characters'),
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
  body('role')
    .isIn(['admin', 'teacher', 'student'])
    .withMessage('Role must be admin, teacher, or student'),
  body('studentId')
    .optional()
    .trim(),
  body('department')
    .optional()
    .trim(),
  body('branch')
    .optional()
    .trim()
], handleValidationErrors, async (req, res) => {
  try {
    const { name, email, password, role, studentId } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email'
      });
    }

    // Check if studentId is provided for student role and is unique
    if (role === 'student' && studentId) {
      const existingStudent = await User.findOne({ studentId });
      if (existingStudent) {
        return res.status(400).json({
          success: false,
          message: 'Student ID already exists'
        });
      }
    }

    // Create user
    const userData = {
      name,
      email,
      password,
      role
    };
    
    // Add role-specific fields
    if (role === 'student') {
      if (studentId) userData.studentId = studentId;
      if (req.body.department) userData.department = req.body.department;
      if (req.body.branch) userData.branch = req.body.branch;
    } else if (role === 'teacher') {
      if (req.body.department) userData.department = req.body.department;
    }

    const user = await User.create(userData);

    // Send welcome email
    try {
      const loginUrl = `${process.env.CLIENT_URL}/login`;
      const welcomeHtml = getWelcomeEmail(name, role, loginUrl);
      
      await sendEmail({
        email,
        subject: 'Welcome to Assignment Submission System',
        html: welcomeHtml
      });
    } catch (error) {
      console.error('Failed to send welcome email:', error);
    }

    // Remove password from response
    user.password = undefined;

    res.status(201).json({
      success: true,
      message: 'User created successfully',
      user
    });
  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error creating user',
      error: error.message
    });
  }
});

// @route   PUT /api/users/:id
// @desc    Update user (Admin only)
// @access  Private (Admin only)
router.put('/:id', protect, authorize('admin'), [
  body('name')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Name cannot be empty')
    .isLength({ max: 50 })
    .withMessage('Name cannot exceed 50 characters'),
  body('email')
    .optional()
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),
  body('role')
    .optional()
    .isIn(['admin', 'teacher', 'student'])
    .withMessage('Role must be admin, teacher, or student'),
  body('studentId')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Student ID cannot be empty if provided'),
  body('isActive')
    .optional()
    .isBoolean()
    .withMessage('isActive must be boolean')
], handleValidationErrors, async (req, res) => {
  try {
    const { name, email, role, studentId, isActive } = req.body;
    const userId = req.params.id;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if email is already taken by another user
    if (email && email !== user.email) {
      const existingUser = await User.findOne({ 
        email, 
        _id: { $ne: userId } 
      });
      
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: 'Email is already taken'
        });
      }
    }

    // Check if studentId is already taken by another user
    if (studentId && studentId !== user.studentId) {
      const existingStudent = await User.findOne({ 
        studentId, 
        _id: { $ne: userId } 
      });
      
      if (existingStudent) {
        return res.status(400).json({
          success: false,
          message: 'Student ID is already taken'
        });
      }
    }

    // Update user fields
    if (name !== undefined) user.name = name;
    if (email !== undefined) user.email = email;
    if (role !== undefined) user.role = role;
    if (studentId !== undefined) user.studentId = studentId;
    if (isActive !== undefined) user.isActive = isActive;

    await user.save();

    res.status(200).json({
      success: true,
      message: 'User updated successfully',
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        studentId: user.studentId,
        isActive: user.isActive,
        emailVerified: user.emailVerified,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      }
    });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating user',
      error: error.message
    });
  }
});

// @route   PUT /api/users/:id/password
// @desc    Update user password (Admin only)
// @access  Private (Admin only)
router.put('/:id/password', protect, authorize('admin'), [
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
  body('confirmPassword')
    .custom((value, { req }) => {
      if (value !== req.body.password) {
        throw new Error('Password confirmation does not match password');
      }
      return true;
    })
], handleValidationErrors, async (req, res) => {
  try {
    const { password } = req.body;
    const userId = req.params.id;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Update password
    user.password = password;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password updated successfully'
    });
  } catch (error) {
    console.error('Update password error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating password',
      error: error.message
    });
  }
});

// @route   PUT /api/users/:id/reset-password
// @desc    Reset user password (Admin only)
// @access  Private (Admin only)
router.put('/:id/reset-password', protect, authorize('admin'), [
  body('newPassword')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long')
], handleValidationErrors, async (req, res) => {
  try {
    const { newPassword } = req.body;
    const userId = req.params.id;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    user.password = newPassword;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password reset successfully'
    });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error resetting password',
      error: error.message
    });
  }
});

// @route   PUT /api/users/:id/toggle-status
// @desc    Toggle user active status
// @access  Private (Admin only)
router.put('/:id/toggle-status', protect, authorize('admin'), async (req, res) => {
  try {
    const userId = req.params.id;

    // Prevent admin from deactivating themselves
    if (userId === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot deactivate your own account'
      });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Toggle status
    user.isActive = !user.isActive;
    await user.save();

    res.status(200).json({
      success: true,
      message: `User ${user.isActive ? 'activated' : 'deactivated'} successfully`,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isActive: user.isActive
      }
    });
  } catch (error) {
    console.error('Toggle status error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error toggling user status',
      error: error.message
    });
  }
});

// @route   DELETE /api/users/:id
// @desc    Delete user
// @access  Private (Admin only)
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    console.log('Delete user request:', {
      requestUserId: req.params.id,
      currentUser: {
        id: req.user._id,
        role: req.user.role,
        email: req.user.email
      }
    });
    
    const userId = req.params.id;

    // Prevent admin from deleting themselves
    if (userId === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot delete your own account'
      });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check for dependencies
    if (user.role === 'admin' || user.role === 'teacher') {
      const assignmentCount = await Assignment.countDocuments({ createdBy: userId });
      if (assignmentCount > 0) {
        return res.status(400).json({
          success: false,
          message: `Cannot delete ${user.role} with ${assignmentCount} existing assignments. Please reassign or delete assignments first.`
        });
      }
    } else if (user.role === 'student') {
      const submissionCount = await Submission.countDocuments({ student: userId });
      if (submissionCount > 0) {
        return res.status(400).json({
          success: false,
          message: `Cannot delete student with ${submissionCount} existing submissions. Please archive the account instead.`
        });
      }
    }

    await User.findByIdAndDelete(userId);

    res.status(200).json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error deleting user',
      error: error.message
    });
  }
});

// @route   POST /api/users/bulk-import
// @desc    Bulk import users from CSV
// @access  Private (Admin only)
router.post('/bulk-import', protect, authorize('admin'), upload.single('csvFile'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'CSV file is required'
      });
    }

    const { role } = req.body;
    if (!role || !['student', 'teacher'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Valid role (student or teacher) is required'
      });
    }

    const users = [];
    const errors = [];
    let lineNumber = 1;

    // Parse CSV file
    const results = await new Promise((resolve, reject) => {
      const data = [];
      fs.createReadStream(req.file.path)
        .pipe(csv())
        .on('data', (row) => {
          lineNumber++;
          data.push({ ...row, lineNumber });
        })
        .on('end', () => resolve(data))
        .on('error', reject);
    });

    console.log('CSV parsing results:', results.length, 'rows');
    console.log('Sample row:', results[0]);
    
    // Process each row
    for (const row of results) {
      try {
        const { name, email, password, studentId, department, branch } = row;
        
        console.log(`Processing line ${row.lineNumber}:`, { name, email, password: '***', department, role });
        
        // Validate required fields
        if (!name || !email || !password) {
          errors.push(`Line ${row.lineNumber}: Missing required fields (name, email, password). Got: name='${name}', email='${email}', password='${password ? '***' : 'missing'}'`);
          continue;
        }

        // Validate role-specific required fields
        if (role === 'student') {
          if (!studentId) {
            errors.push(`Line ${row.lineNumber}: Student ID is required for students`);
            continue;
          }
          if (!department) {
            errors.push(`Line ${row.lineNumber}: Department is required for students`);
            continue;
          }
          if (!branch) {
            errors.push(`Line ${row.lineNumber}: Branch is required for students`);
            continue;
          }
        }
        
        // For teachers, department is optional
        if (role === 'teacher' && department && !['Depstar', 'Cspit'].includes(department.trim())) {
          errors.push(`Line ${row.lineNumber}: Invalid department. Must be Depstar or Cspit`);
          continue;
        }

        // Check if user already exists
        const existingUser = await User.findOne({ email: email.trim().toLowerCase() });
        if (existingUser) {
          errors.push(`Line ${row.lineNumber}: User with email ${email} already exists`);
          continue;
        }

        // Check studentId for students
        if (role === 'student' && studentId) {
          const existingStudent = await User.findOne({ studentId: studentId.trim() });
          if (existingStudent) {
            errors.push(`Line ${row.lineNumber}: Student ID ${studentId} already exists`);
            continue;
          }
        }

        const userData = {
          name: name.trim(),
          email: email.trim().toLowerCase(),
          password: password.trim(),
          role
        };

        // Add role-specific fields
        if (role === 'student') {
          userData.studentId = studentId.trim();
          userData.department = department.trim();
          userData.branch = branch.trim();
        } else if (role === 'teacher' && department) {
          userData.department = department.trim();
        }

        const user = await User.create(userData);
        users.push({
          name: user.name,
          email: user.email,
          role: user.role,
          studentId: user.studentId,
          department: user.department,
          branch: user.branch
        });
      } catch (error) {
        console.error(`Bulk import error for line ${row.lineNumber}:`, error);
        errors.push(`Line ${row.lineNumber}: ${error.message}`);
      }
    }

    // Clean up uploaded file
    fs.unlinkSync(req.file.path);

    console.log('Bulk import results:', {
      imported: users.length,
      errors: errors.length,
      errorDetails: errors
    });

    res.status(200).json({
      success: true,
      message: `Bulk import completed. ${users.length} users created.`,
      imported: users.length,
      errors: errors.length,
      errorDetails: errors
    });
  } catch (error) {
    // Clean up uploaded file on error
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    
    console.error('Bulk import error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during bulk import',
      error: error.message
    });
  }
});

// @route   GET /api/users/stats/dashboard
// @desc    Get dashboard statistics
// @access  Private (Admin/Teacher only)
router.get('/stats/dashboard', protect, authorize('admin', 'teacher'), async (req, res) => {
  try {
    // Get user stats
    const userStats = await User.getUserStats();
    
    // Get assignment stats
    const assignmentStats = await Assignment.getAssignmentStats();
    
    // Get submission stats
    const submissionStats = await Submission.getSubmissionStats();
    
    // Get recent activities (last 10 submissions)
    const recentSubmissions = await Submission.find({
      status: { $ne: 'draft' }
    })
      .populate('student', 'name studentId')
      .populate('assignment', 'title subject')
      .sort({ submittedAt: -1 })
      .limit(10)
      .select('student assignment submittedAt status grade');
    
    // Get assignments due soon (next 7 days)
    const upcomingDeadlines = await Assignment.find({
      isActive: true,
      dueDate: {
        $gte: new Date(),
        $lte: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
      }
    })
      .sort({ dueDate: 1 })
      .limit(5)
      .select('title subject dueDate');

    res.status(200).json({
      success: true,
      stats: {
        users: userStats,
        assignments: assignmentStats,
        submissions: submissionStats
      },
      recentActivities: {
        recentSubmissions,
        upcomingDeadlines
      }
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching dashboard statistics',
      error: error.message
    });
  }
});

module.exports = router;
