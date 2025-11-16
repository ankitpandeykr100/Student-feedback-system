const mongoose = require('mongoose');

const responseSchema = new mongoose.Schema({
  question: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Question',
    required: [true, 'Question is required']
  },
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  form: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'FeedbackForm',
    required: [true, 'Form is required']
  },
  answerText: {
    type: String,
    trim: true
  },
  answerRating: {
    type: Number,
    min: 1,
    max: 5
  },
  answerOptions: [{
    type: String
  }],
  isAnonymous: {
    type: Boolean,
    default: false
  },
  submittedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

responseSchema.index({ form: 1, student: 1 });
responseSchema.index({ question: 1 });

module.exports = mongoose.model('Response', responseSchema);