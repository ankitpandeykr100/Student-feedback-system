const mongoose = require('mongoose');

const feedbackFormSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Form title is required'],
    trim: true
  },
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: [true, 'Course is required']
  },
  description: {
    type: String,
    trim: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  startDate: {
    type: Date,
    default: Date.now
  },
  endDate: {
    type: Date
  },
  allowAnonymous: {
    type: Boolean,
    default: false
  },
  allowEdit: {
    type: Boolean,
    default: true
  },
  editTimeLimit: {
    type: Number, // in hours
    default: 24
  }
}, {
  timestamps: true
});

feedbackFormSchema.index({ course: 1, isActive: 1 });

module.exports = mongoose.model('FeedbackForm', feedbackFormSchema);