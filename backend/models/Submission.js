const mongoose = require('mongoose');

const submissionSchema = new mongoose.Schema({
  assignment: {
    type: mongoose.Schema.ObjectId,
    ref: 'Assignment',
    required: [true, 'Submission must be associated with an assignment']
  },
  student: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: [true, 'Submission must have a student']
  },
  textContent: {
    type: String,
    maxlength: [10000, 'Text content cannot be more than 10000 characters']
  },
  attachments: [{
    filename: {
      type: String,
      required: true
    },
    originalName: {
      type: String,
      required: true
    },
    path: {
      type: String,
      required: true
    },
    size: {
      type: Number,
      required: true
    },
    mimetype: {
      type: String,
      required: true
    },
    uploadDate: {
      type: Date,
      default: Date.now
    }
  }],
  status: {
    type: String,
    enum: ['draft', 'submitted', 'under_review', 'graded', 'returned'],
    default: 'draft'
  },
  submittedAt: {
    type: Date
  },
  isLateSubmission: {
    type: Boolean,
    default: false
  },
  attemptNumber: {
    type: Number,
    default: 1,
    min: 1
  },
  grade: {
    marks: {
      type: Number,
      min: 0,
      validate: {
        validator: function(value) {
          // We'll populate assignment to check maxMarks during validation
          return true; // Will be validated in the route handler
        }
      }
    },
    percentage: {
      type: Number,
      min: 0,
      max: 100
    },
    gradedBy: {
      type: mongoose.Schema.ObjectId,
      ref: 'User'
    },
    gradedAt: {
      type: Date
    },
    comments: {
      type: String,
      maxlength: [1000, 'Comments cannot be more than 1000 characters']
    }
  },
  feedback: [{
    message: {
      type: String,
      required: true,
      maxlength: [1000, 'Feedback message cannot be more than 1000 characters']
    },
    author: {
      type: mongoose.Schema.ObjectId,
      ref: 'User',
      required: true
    },
    createdAt: {
      type: Date,
      default: Date.now
    },
    isPrivate: {
      type: Boolean,
      default: false // If true, only visible to admins
    }
  }],
  version: {
    type: Number,
    default: 1
  },
  previousVersions: [{
    textContent: String,
    attachments: [{
      filename: String,
      originalName: String,
      path: String,
      size: Number,
      mimetype: String,
      uploadDate: Date
    }],
    savedAt: {
      type: Date,
      default: Date.now
    },
    version: Number
  }]
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Compound indexes for better performance
submissionSchema.index({ assignment: 1, student: 1 }, { unique: true });
submissionSchema.index({ student: 1 });
submissionSchema.index({ assignment: 1 });
submissionSchema.index({ status: 1 });
submissionSchema.index({ submittedAt: 1 });
submissionSchema.index({ 'grade.gradedAt': 1 });

// Virtual for checking if submission is graded
submissionSchema.virtual('isGraded').get(function() {
  return this.grade && this.grade.marks !== undefined && this.grade.marks !== null;
});

// Virtual for checking if submission needs grading
submissionSchema.virtual('needsGrading').get(function() {
  return this.status === 'submitted' && !this.isGraded;
});

// Virtual for getting total attachment size
submissionSchema.virtual('totalAttachmentSize').get(function() {
  return this.attachments.reduce((total, attachment) => total + attachment.size, 0);
});

// Pre-save middleware to update submittedAt and check late submission
submissionSchema.pre('save', async function(next) {
  // If status is being changed to submitted and it's not already submitted
  if (this.isModified('status') && this.status === 'submitted' && !this.submittedAt) {
    this.submittedAt = new Date();
    
    // Check if it's a late submission
    try {
      await this.populate('assignment');
      if (this.assignment && this.submittedAt > this.assignment.dueDate) {
        this.isLateSubmission = true;
      }
    } catch (error) {
      console.error('Error checking late submission:', error);
    }
  }

  // Calculate percentage when marks are assigned
  if (this.isModified('grade.marks') && this.grade.marks !== undefined) {
    try {
      await this.populate('assignment');
      if (this.assignment) {
        this.grade.percentage = (this.grade.marks / this.assignment.maxMarks) * 100;
        
        // Apply late submission penalty if applicable
        if (this.isLateSubmission && this.assignment.lateSubmissionPenalty > 0) {
          const penalty = (this.assignment.lateSubmissionPenalty / 100) * this.grade.marks;
          this.grade.marks = Math.max(0, this.grade.marks - penalty);
          this.grade.percentage = (this.grade.marks / this.assignment.maxMarks) * 100;
        }
      }
    } catch (error) {
      console.error('Error calculating percentage:', error);
    }
  }

  // Set graded date when marks are assigned
  if (this.isModified('grade.marks') && this.grade.marks !== undefined && !this.grade.gradedAt) {
    this.grade.gradedAt = new Date();
    this.status = 'graded';
  }

  next();
});

// Static method to get submission stats
submissionSchema.statics.getSubmissionStats = async function(filters = {}) {
  const matchStage = { ...filters };
  
  const stats = await this.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: null,
        totalSubmissions: { $sum: 1 },
        submittedCount: {
          $sum: { $cond: [{ $eq: ['$status', 'submitted'] }, 1, 0] }
        },
        gradedCount: {
          $sum: { $cond: [{ $eq: ['$status', 'graded'] }, 1, 0] }
        },
        draftCount: {
          $sum: { $cond: [{ $eq: ['$status', 'draft'] }, 1, 0] }
        },
        lateSubmissions: {
          $sum: { $cond: ['$isLateSubmission', 1, 0] }
        },
        averageGrade: { $avg: '$grade.marks' }
      }
    }
  ]);
  
  return stats[0] || {
    totalSubmissions: 0,
    submittedCount: 0,
    gradedCount: 0,
    draftCount: 0,
    lateSubmissions: 0,
    averageGrade: 0
  };
};

// Static method to get grade distribution
submissionSchema.statics.getGradeDistribution = async function(assignmentId) {
  const distribution = await this.aggregate([
    { 
      $match: { 
        assignment: new mongoose.Types.ObjectId(assignmentId),
        'grade.marks': { $exists: true, $ne: null }
      } 
    },
    {
      $bucket: {
        groupBy: '$grade.percentage',
        boundaries: [0, 40, 50, 60, 70, 80, 90, 100],
        default: 'Other',
        output: {
          count: { $sum: 1 },
          averageMarks: { $avg: '$grade.marks' }
        }
      }
    }
  ]);
  
  return distribution;
};

// Method to save current version before updating
submissionSchema.methods.saveVersion = function() {
  if (this.textContent || this.attachments.length > 0) {
    const currentVersion = {
      textContent: this.textContent,
      attachments: [...this.attachments],
      savedAt: new Date(),
      version: this.version
    };
    
    this.previousVersions.push(currentVersion);
    this.version += 1;
  }
};

// Method to check if student can edit submission
submissionSchema.methods.canEdit = function() {
  if (this.status === 'graded' || this.status === 'returned') {
    return { canEdit: false, reason: 'Submission has been graded' };
  }
  
  // Check assignment deadline
  if (this.assignment && this.assignment.dueDate < new Date() && !this.assignment.allowLateSubmissions) {
    return { canEdit: false, reason: 'Assignment deadline has passed' };
  }
  
  return { canEdit: true };
};

module.exports = mongoose.model('Submission', submissionSchema);
