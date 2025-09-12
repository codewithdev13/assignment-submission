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
    // Create user-specific folder structure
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

// File filter function
const fileFilter = (req, file, cb) => {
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
  
  // Get allowed file types from assignment or use defaults
  const allowedTypes = req.assignment?.allowedFileTypes || ['pdf', 'doc', 'docx', 'txt', 'jpg', 'jpeg', 'png'];
  
  // Get file extension
  const ext = path.extname(file.originalname).toLowerCase().replace('.', '');
  
  // Check if file type is allowed
  if (allowedTypes.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error(`File type .${ext} is not allowed. Allowed types: ${allowedTypes.join(', ')}`), false);
  }
};

// Create multer instance
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB default limit
    files: 5 // Maximum 5 files per request
  }
});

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
    // If assignment exists, check file size limits
    if (req.assignment && req.assignment.maxFileSize) {
      const maxSizeBytes = req.assignment.maxFileSize * 1024 * 1024; // Convert MB to bytes
      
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
            message: `File ${file.originalname} exceeds maximum size of ${req.assignment.maxFileSize}MB`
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
  handleUploadErrors,
  checkAssignmentFileConstraints,
  processUploadedFiles,
  deleteFiles,
  deleteFile
};
