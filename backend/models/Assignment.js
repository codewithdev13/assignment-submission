const mongoose = require('mongoose');

const assignmentSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Assignment title is required'],
    trim: true,
    maxlength: [100, 'Title cannot be more than 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Assignment description is required'],
    maxlength: [2000, 'Description cannot be more than 2000 characters']
  },
  instructions: {
    type: String,
    required: [true, 'Assignment instructions are required'],
    maxlength: [5000, 'Instructions cannot be more than 5000 characters']
  },
  subject: {
    type: String,
    required: [true, 'Subject is required'],
    trim: true,
    maxlength: [50, 'Subject cannot be more than 50 characters']
  },
  maxMarks: {
    type: Number,
    required: [true, 'Maximum marks are required'],
    min: [1, 'Maximum marks must be at least 1'],
    max: [1000, 'Maximum marks cannot exceed 1000']
  },
  dueDate: {
    type: Date,
    required: [true, 'Due date is required'],
    validate: {
      validator: function(value) {
        return value > new Date();
      },
      message: 'Due date must be in the future'
    }
  },
  createdBy: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: [true, 'Assignment must have a creator']
  },
  isActive: {
    type: Boolean,
    default: true
  },
  allowedFileTypes: [{
    type: String,
    enum: ['pdf', 'doc', 'docx', 'txt', 'jpg', 'jpeg', 'png'],
    default: ['pdf', 'doc', 'docx']
  }],
  maxFileSize: {
    type: Number,
    default: 10, // Size in MB
    min: [1, 'Maximum file size must be at least 1MB'],
    max: [100, 'Maximum file size cannot exceed 100MB']
  },
  maxSubmissions: {
    type: Number,
    default: 1,
    min: [1, 'Must allow at least 1 submission']
  },
  allowLateSubmissions: {
    type: Boolean,
    default: false
  },
  lateSubmissionPenalty: {
    type: Number,
    default: 0,
    min: [0, 'Late submission penalty cannot be negative'],
    max: [100, 'Late submission penalty cannot exceed 100%']
  },
  questionFile: {
    filename: String,
    originalName: String,
    path: String,
    size: Number,
    uploadDate: {
      type: Date,
      default: Date.now
    }
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Index for better performance
assignmentSchema.index({ createdBy: 1 });
assignmentSchema.index({ dueDate: 1 });
assignmentSchema.index({ subject: 1 });
assignmentSchema.index({ isActive: 1 });

// Virtual for checking if assignment is overdue
assignmentSchema.virtual('isOverdue').get(function() {
  return new Date() > this.dueDate;
});

// Virtual for getting time remaining
assignmentSchema.virtual('timeRemaining').get(function() {
  const now = new Date();
  const timeDiff = this.dueDate.getTime() - now.getTime();
  
  if (timeDiff <= 0) {
    return 'Overdue';
  }
  
  const days = Math.floor(timeDiff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((timeDiff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((timeDiff % (1000 * 60 * 60)) / (1000 * 60));
  
  if (days > 0) {
    return `${days} day${days > 1 ? 's' : ''} ${hours} hour${hours > 1 ? 's' : ''}`;
  } else if (hours > 0) {
    return `${hours} hour${hours > 1 ? 's' : ''} ${minutes} minute${minutes > 1 ? 's' : ''}`;
  } else {
    return `${minutes} minute${minutes > 1 ? 's' : ''}`;
  }
});

// Virtual populate for submissions
assignmentSchema.virtual('submissions', {
  ref: 'Submission',
  localField: '_id',
  foreignField: 'assignment'
});

// Static method to get assignment stats
assignmentSchema.statics.getAssignmentStats = async function(createdBy = null) {
  const matchStage = createdBy ? { createdBy: new mongoose.Types.ObjectId(createdBy) } : {};
  
  const stats = await this.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: null,
        totalAssignments: { $sum: 1 },
        activeAssignments: {
          $sum: { $cond: [{ $eq: ['$isActive', true] }, 1, 0] }
        },
        overdueAssignments: {
          $sum: { $cond: [{ $lt: ['$dueDate', new Date()] }, 1, 0] }
        },
        averageMaxMarks: { $avg: '$maxMarks' }
      }
    }
  ]);
  
  return stats[0] || {
    totalAssignments: 0,
    activeAssignments: 0,
    overdueAssignments: 0,
    averageMaxMarks: 0
  };
};

// Method to check if user can submit
assignmentSchema.methods.canSubmit = function() {
  if (!this.isActive) return { canSubmit: false, reason: 'Assignment is not active' };
  if (this.isOverdue && !this.allowLateSubmissions) {
    return { canSubmit: false, reason: 'Assignment deadline has passed' };
  }
  return { canSubmit: true };
};

module.exports = mongoose.model('Assignment', assignmentSchema);
