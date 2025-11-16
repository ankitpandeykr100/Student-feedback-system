const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  form: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'FeedbackForm',
    required: [true, 'Form is required']
  },
  questionText: {
    type: String,
    required: [true, 'Question text is required'],
    trim: true
  },
  questionType: {
    type: String,
    enum: ['rating', 'text', 'mcq', 'likert'],
    required: [true, 'Question type is required']
  },
  options: [{
    type: String,
    trim: true
  }],
  isRequired: {
    type: Boolean,
    default: true
  },
  order: {
    type: Number,
    default: 0
  },
  ratingScale: {
    min: { type: Number, default: 1 },
    max: { type: Number, default: 5 }
  }
}, {
  timestamps: true
});

questionSchema.index({ form: 1, order: 1 });

module.exports = mongoose.model('Question', questionSchema);