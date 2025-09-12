const mongoose = require('mongoose');

const allowedEmailSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please provide a valid email']
  },
  role: {
    type: String,
    enum: ['student', 'teacher'],
    required: true
  },
  department: {
    type: String,
    enum: ['Depstar', 'Cspit'],
    required: true
  },
  branch: {
    type: String,
    enum: ['CSE', 'IT', 'CE', 'AIML'],
    required: function() {
      return this.role === 'student';
    }
  },
  isUsed: {
    type: Boolean,
    default: false
  },
  addedBy: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('AllowedEmail', allowedEmailSchema);