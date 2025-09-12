const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure multer storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // For CSV files (bulk import), use temp directory
    if (file.mimetype === 'text/csv' || file.originalname.endsWith('.csv')) {
      const tempDir = path.join(uploadDir, 'temp');
      if (!fs.existsSync(tempDir)) {
        fs.mkdirSync(tempDir, { recursive: true });
      }
      cb(null, tempDir);
      return;
    }
    
    // Create user-specific folder structure for other files
    const userType = req.user?.role || 'temp';
    const userId = req.user?._id || 'anonymous';
    const userDir = path.join(uploadDir, userType, userId.toString());
    
    // Create directory if it doesn't exist
    if (!fs.existsSync(userDir)) {
      fs.mkdirSync(userDir, { recursive: true });
    }
    
    cb(null, userDir);
  },
  filename: (req, file, cb) => {
    // Generate unique filename with timestamp
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    const baseName = path.basename(file.originalname, ext);
    
    // Sanitize filename
    const sanitizedBaseName = baseName.replace(/[^a-zA-Z0-9_-]/g, '_');
    const filename = `${sanitizedBaseName}-${uniqueSuffix}${ext}`;
    
    cb(null, filename);
  }
});

// Dynamic file filter that checks assignment constraints
const createFileFilter = (assignmentId = null) => {
  return (req, file, cb) => {
    try {
      // For question files, only allow PDF
      if (file.fieldname === 'questionFile') {
        const ext = path.extname(file.originalname).toLowerCase().replace('.', '');
        if (ext === 'pdf') {
          cb(null, true);
        } else {
          cb(new Error('Question files must be PDF format'), false);
        }
        return;
      }
      
      // For CSV files (bulk import), allow csv
      if (file.mimetype === 'text/csv' || file.originalname.endsWith('.csv')) {
        cb(null, true);
        return;
      }
      
      // For submission files, use default allowed types
      const allowedTypes = ['pdf', 'doc', 'docx', 'txt', 'jpg', 'jpeg', 'png'];
      
      // Get file extension
      const ext = path.extname(file.originalname).toLowerCase().replace('.', '');
      
      // Check if file type is allowed
      if (allowedTypes.includes(ext)) {
        cb(null, true);
      } else {
        cb(new Error(`File type .${ext} is not allowed. Allowed types: ${allowedTypes.join(', ')}`), false);
      }
    } catch (error) {
      cb(new Error('Error validating file type'), false);
    }
  };
};

// Create multer instance with default filter
const upload = multer({
  storage: storage,
  fileFilter: createFileFilter(),
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB default limit
    files: 5 // Maximum 5 files per request
  }
});

// Create multer instance for specific assignment
const createUploadForAssignment = (assignmentId) => {
  return multer({
    storage: storage,
    fileFilter: createFileFilter(assignmentId),
    limits: {
      fileSize: 50 * 1024 * 1024,
      files: 5
    }
  });
};

// Middleware to handle file upload errors
const handleUploadErrors = (error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'File too large. Maximum size allowed is 50MB.'
      });
    }
    if (error.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({
        success: false,
        message: 'Too many files. Maximum 5 files allowed per submission.'
      });
    }
    if (error.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({
        success: false,
        message: 'Unexpected field name for file upload.'
      });
    }
  }
  
  if (error.message.includes('File type')) {
    return res.status(400).json({
      success: false,
      message: error.message
    });
  }
  
  // Other errors
  return res.status(400).json({
    success: false,
    message: error.message || 'File upload error'
  });
};

// Middleware to check assignment file constraints
const checkAssignmentFileConstraints = async (req, res, next) => {
  if (!req.files || req.files.length === 0) {
    return next();
  }
  
  try {
    // Get assignment if not already loaded
    let assignment = req.assignment;
    if (!assignment && (req.params?.assignmentId || req.body?.assignmentId)) {
      const Assignment = require('../models/Assignment');
      assignment = await Assignment.findById(req.params.assignmentId || req.body.assignmentId);
    }
    
    // If assignment exists, check file size limits
    if (assignment && assignment.maxFileSize) {
      const maxSizeBytes = assignment.maxFileSize * 1024 * 1024; // Convert MB to bytes
      
      for (const file of req.files) {
        if (file.size > maxSizeBytes) {
          // Remove uploaded files
          req.files.forEach(f => {
            if (fs.existsSync(f.path)) {
              fs.unlinkSync(f.path);
            }
          });
          
          return res.status(400).json({
            success: false,
            message: `File ${file.originalname} exceeds maximum size of ${assignment.maxFileSize}MB`
          });
        }
      }
    }
    
    next();
  } catch (error) {
    next(error);
  }
};

// Utility function to delete files
const deleteFiles = (files) => {
  if (!files || !Array.isArray(files)) return;
  
  files.forEach(file => {
    try {
      if (fs.existsSync(file.path)) {
        fs.unlinkSync(file.path);
      }
    } catch (error) {
      console.error('Error deleting file:', file.path, error);
    }
  });
};

// Utility function to delete file by path
const deleteFile = (filePath) => {
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      return true;
    }
  } catch (error) {
    console.error('Error deleting file:', filePath, error);
  }
  return false;
};

// Middleware to get file info for response
const processUploadedFiles = (req, res, next) => {
  if (!req.files || req.files.length === 0) {
    req.uploadedFiles = [];
    return next();
  }
  
  req.uploadedFiles = req.files.map(file => ({
    filename: file.filename,
    originalName: file.originalname,
    path: file.path,
    size: file.size,
    mimetype: file.mimetype,
    uploadDate: new Date()
  }));
  
  next();
};

module.exports = {
  upload,
  createUploadForAssignment,
  handleUploadErrors,
  checkAssignmentFileConstraints,
  processUploadedFiles,
  deleteFiles,
  deleteFile
};
