const express = require('express');
const Question = require('../models/Question');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/questions/:formId
// @desc    Get questions for a form
// @access  Private
router.get('/:formId', auth, async (req, res) => {
  try {
    const questions = await Question.find({ form: req.params.formId })
      .sort({ order: 1 });

    res.json({
      success: true,
      data: questions
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/questions
// @desc    Create question
// @access  Private (Admin, Teacher)
router.post('/', [auth, authorize('admin', 'teacher')], async (req, res) => {
  try {
    const question = await Question.create(req.body);

    res.status(201).json({
      success: true,
      data: question
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;