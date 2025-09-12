const express = require('express');
const { body, validationResult } = require('express-validator');
const crypto = require('crypto');
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const { sendTokenResponse } = require('../utils/jwt');
const { sendEmail, getResetPasswordEmail, getWelcomeEmail } = require('../utils/sendEmail');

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

// @route   POST /api/auth/register
// @desc    Register user
// @access  Public
router.post('/register', [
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
    .optional()
    .isIn(['student'])
    .withMessage('Only student registration is allowed'),
  body('studentId')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Student ID cannot be empty if provided'),
  body('department')
    .optional()
    .isIn(['Depstar', 'Cspit'])
    .withMessage('Department must be either Depstar or Cspit'),
  body('branch')
    .optional()
    .isIn(['CSE', 'IT', 'CE', 'AIML'])
    .withMessage('Branch must be one of CSE, IT, CE, or AIML')
], handleValidationErrors, async (req, res) => {
  try {
    const { name, email, password, role = 'student', studentId, department, branch } = req.body;

    // Validate email domain (only allow real email providers)
    const validDomains = ['gmail.com', 'yahoo.com', 'outlook.com', 'hotmail.com', 'charusat.edu.in'];
    const emailDomain = email.split('@')[1]?.toLowerCase();
    if (!validDomains.includes(emailDomain)) {
      return res.status(400).json({
        success: false,
        message: 'Please use a valid email from Gmail, Yahoo, Outlook, or Charusat domain'
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email'
      });
    }

    // Check if studentId, department, and branch are provided for student role
    if (role === 'student') {
      if (!studentId) {
        return res.status(400).json({
          success: false,
          message: 'Student ID is required for student accounts'
        });
      }
      if (!department) {
        return res.status(400).json({
          success: false,
          message: 'Department is required for student accounts'
        });
      }
      if (!branch) {
        return res.status(400).json({
          success: false,
          message: 'Branch is required for student accounts'
        });
      }

      const existingStudent = await User.findOne({ studentId });
      if (existingStudent) {
        return res.status(400).json({
          success: false,
          message: 'Student ID already exists'
        });
      }
    }

    // Create user
    const user = await User.create({
      name,
      email,
      password,
      role,
      ...(role === 'student' && { studentId, department, branch })
    });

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
      // Don't fail registration if email fails
    }

    sendTokenResponse(user, 201, res, 'User registered successfully');
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during registration',
      error: error.message
    });
  }
});

// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
router.post('/login', [
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
], handleValidationErrors, async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate email domain for non-hardcoded accounts
    if (email !== 'admin123@gmail.com' && email !== 'teacher123@gmail.com') {
      const validDomains = ['gmail.com', 'yahoo.com', 'outlook.com', 'hotmail.com', 'charusat.edu.in'];
      const emailDomain = email.split('@')[1]?.toLowerCase();
      if (!validDomains.includes(emailDomain)) {
        return res.status(400).json({
          success: false,
          message: 'Please use a valid email from Gmail, Yahoo, Outlook, or Charusat domain'
        });
      }
    }

    // Check for admin credentials
    if (email === 'admin123@gmail.com' && password === 'admin123') {
      let user = await User.findOne({ email: 'admin123@gmail.com' });
      if (!user) {
        user = await User.create({
          name: 'Admin',
          email: 'admin123@gmail.com',
          password: 'admin123',
          role: 'admin'
        });
      }
      return sendTokenResponse(user, 200, res, 'Login successful');
    }

    // Check for teacher credentials
    if (email === 'teacher123@gmail.com' && password === 'teacher123') {
      let user = await User.findOne({ email: 'teacher123@gmail.com' });
      if (!user) {
        user = await User.create({
          name: 'Teacher',
          email: 'teacher123@gmail.com',
          password: 'teacher123',
          role: 'teacher',
          department: 'Depstar'
        });
      }
      return sendTokenResponse(user, 200, res, 'Login successful');
    }

    // For non-admin logins, check for user and include password
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Prevent admin role login except for specific credentials
    if (user.role === 'admin' && email !== 'admin123@gmail.com') {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Check if user is active
    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Account is deactivated. Please contact administrator.'
      });
    }

    // Check if password matches
    const isMatch = await user.matchPassword(password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    sendTokenResponse(user, 200, res, 'Login successful');
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during login',
      error: error.message
    });
  }
});

// @route   GET /api/auth/me
// @desc    Get current logged in user
// @access  Private
router.get('/me', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    
    res.status(200).json({
      success: true,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        studentId: user.studentId,
        department: user.department,
        branch: user.branch,
        isActive: user.isActive,
        emailVerified: user.emailVerified,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      }
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error getting user info',
      error: error.message
    });
  }
});

// @route   PUT /api/auth/update-profile
// @desc    Update user profile
// @access  Private
router.put('/update-profile', protect, [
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
  body('studentId')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Student ID cannot be empty if provided')
], handleValidationErrors, async (req, res) => {
  try {
    const { name, email, studentId } = req.body;
    const userId = req.user._id;

    // Build update object
    const updateData = {};
    if (name) updateData.name = name;
    if (email) updateData.email = email;
    if (studentId && req.user.role === 'student') updateData.studentId = studentId;

    // Check if email is already taken by another user
    if (email) {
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
    if (studentId && req.user.role === 'student') {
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

    const user = await User.findByIdAndUpdate(
      userId,
      updateData,
      {
        new: true,
        runValidators: true
      }
    );

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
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
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating profile',
      error: error.message
    });
  }
});

// @route   PUT /api/auth/change-password
// @desc    Change user password
// @access  Private
router.put('/change-password', protect, [
  body('currentPassword')
    .notEmpty()
    .withMessage('Current password is required'),
  body('newPassword')
    .isLength({ min: 6 })
    .withMessage('New password must be at least 6 characters long'),
  body('confirmPassword')
    .custom((value, { req }) => {
      if (value !== req.body.newPassword) {
        throw new Error('Password confirmation does not match password');
      }
      return true;
    })
], handleValidationErrors, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    // Get user with password
    const user = await User.findById(req.user._id).select('+password');

    // Check current password
    const isMatch = await user.matchPassword(currentPassword);

    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }

    // Update password
    user.password = newPassword;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password changed successfully'
    });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error changing password',
      error: error.message
    });
  }
});

// @route   POST /api/auth/forgot-password
// @desc    Forgot password
// @access  Public
router.post('/forgot-password', [
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail()
], handleValidationErrors, async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'No user found with this email'
      });
    }

    // Generate reset token
    const resetToken = user.getResetPasswordToken();
    await user.save({ validateBeforeSave: false });

    // Create reset URL
    const resetUrl = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;

    try {
      const resetHtml = getResetPasswordEmail(resetUrl, user.name);
      
      await sendEmail({
        email: user.email,
        subject: 'Password Reset Request',
        html: resetHtml
      });

      res.status(200).json({
        success: true,
        message: 'Password reset email sent'
      });
    } catch (error) {
      console.error('Email send error:', error);
      user.resetPasswordToken = undefined;
      user.resetPasswordExpire = undefined;
      await user.save({ validateBeforeSave: false });

      res.status(500).json({
        success: false,
        message: 'Email could not be sent'
      });
    }
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error processing forgot password request',
      error: error.message
    });
  }
});

// @route   POST /api/auth/reset-password/:resettoken
// @desc    Reset password
// @access  Public
router.post('/reset-password/:resettoken', [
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

    // Get hashed token
    const resetPasswordToken = crypto
      .createHash('sha256')
      .update(req.params.resettoken)
      .digest('hex');

    const user = await User.findOne({
      resetPasswordToken,
      resetPasswordExpire: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired token'
      });
    }

    // Set new password
    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    sendTokenResponse(user, 200, res, 'Password reset successful');
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error resetting password',
      error: error.message
    });
  }
});

// @route   POST /api/auth/logout
// @desc    Log user out / clear cookie
// @access  Private
router.post('/logout', (req, res) => {
  res.cookie('token', 'none', {
    expires: new Date(Date.now() + 10 * 1000),
    httpOnly: true
  });

  res.status(200).json({
    success: true,
    message: 'User logged out successfully'
  });
});

module.exports = router;
