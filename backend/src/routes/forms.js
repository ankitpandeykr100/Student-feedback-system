const express = require('express');
const FeedbackForm = require('../models/FeedbackForm');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/forms
// @desc    Get feedback forms
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const { courseId } = req.query;
    const query = courseId ? { course: courseId } : {};

    const forms = await FeedbackForm.find(query)
      .populate('course', 'courseName courseCode')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: forms
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/forms/:id
// @desc    Get single feedback form
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const form = await FeedbackForm.findById(req.params.id)
      .populate('course', 'courseName courseCode');

    if (!form) {
      return res.status(404).json({ message: 'Form not found' });
    }

    res.json({
      success: true,
      data: form
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/forms
// @desc    Create feedback form
// @access  Private (Admin, Teacher)
router.post('/', [auth, authorize('admin', 'teacher')], async (req, res) => {
  try {
    const form = await FeedbackForm.create(req.body);
    await form.populate('course', 'courseName courseCode');

    res.status(201).json({
      success: true,
      data: form
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;