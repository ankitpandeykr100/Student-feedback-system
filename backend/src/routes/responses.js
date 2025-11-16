const express = require('express');
const mongoose = require('mongoose');
const Response = require('../models/Response');
const Question = require('../models/Question');
const FeedbackForm = require('../models/FeedbackForm');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/responses
// @desc    Submit feedback response
// @access  Private (Students)
router.post('/', auth, async (req, res) => {
  try {
    const { formId, responses, isAnonymous = false } = req.body;
    console.log('Received response submission:', { formId, responses: responses.length, isAnonymous });

    // Validate form exists and is active
    const form = await FeedbackForm.findById(formId);
    if (!form || !form.isActive) {
      return res.status(404).json({ message: 'Form not found or inactive' });
    }

    // Check if student already submitted (if not anonymous)
    if (!isAnonymous) {
      const existingResponse = await Response.findOne({
        form: formId,
        student: req.user._id
      });
      
      if (existingResponse && !form.allowEdit) {
        return res.status(400).json({ message: 'You have already submitted feedback for this form' });
      }
    }

    // Create responses
    const responsePromises = responses.map(async (resp) => {
      const question = await Question.findById(resp.questionId);
      if (!question) {
        console.log('Question not found:', resp.questionId);
        return null;
      }

      console.log('Creating response:', {
        question: resp.questionId,
        student: isAnonymous ? null : req.user._id,
        form: formId,
        answerText: resp.answerText || null,
        answerRating: resp.answerRating || null,
        answerOptions: resp.answerOptions || [],
        isAnonymous
      });

      return Response.create({
        question: resp.questionId,
        student: isAnonymous ? null : req.user._id,
        form: formId,
        answerText: resp.answerText || null,
        answerRating: resp.answerRating || null,
        answerOptions: resp.answerOptions || [],
        isAnonymous
      });
    });

    const savedResponses = await Promise.all(responsePromises);
    const validResponses = savedResponses.filter(r => r !== null);
    
    console.log('Saved responses:', validResponses.length);

    res.status(201).json({
      success: true,
      message: 'Feedback submitted successfully',
      data: validResponses
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/responses/analytics/:courseId
// @desc    Get analytics for a course
// @access  Private (Teachers, Admins)
router.get('/analytics/:courseId', [
  auth,
  authorize('teacher', 'admin')
], async (req, res) => {
  try {
    const { courseId } = req.params;

    // Get average ratings
    const ratingAnalytics = await Response.aggregate([
      {
        $lookup: {
          from: 'questions',
          localField: 'question',
          foreignField: '_id',
          as: 'questionData'
        }
      },
      { $unwind: '$questionData' },
      {
        $lookup: {
          from: 'feedbackforms',
          localField: 'form',
          foreignField: '_id',
          as: 'formData'
        }
      },
      { $unwind: '$formData' },
      {
        $match: {
          'formData.course': new mongoose.Types.ObjectId(courseId),
          answerRating: { $exists: true }
        }
      },
      {
        $group: {
          _id: '$question',
          questionText: { $first: '$questionData.questionText' },
          avgRating: { $avg: '$answerRating' },
          totalResponses: { $sum: 1 }
        }
      }
    ]);

    // Get response trends
    const trendAnalytics = await Response.aggregate([
      {
        $lookup: {
          from: 'feedbackforms',
          localField: 'form',
          foreignField: '_id',
          as: 'formData'
        }
      },
      { $unwind: '$formData' },
      {
        $match: {
          'formData.course': new mongoose.Types.ObjectId(courseId)
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          count: { $sum: 1 },
          avgRating: { $avg: '$answerRating' }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    res.json({
      success: true,
      data: {
        ratingAnalytics,
        trendAnalytics
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/responses/my-submissions
// @desc    Get current user's submitted forms
// @access  Private (Students)
router.get('/my-submissions', auth, async (req, res) => {
  try {
    const submissions = await Response.find({ 
      student: req.user._id 
    }).distinct('form');
    
    res.json({
      success: true,
      data: submissions.map(formId => ({ form: formId }))
    });
  } catch (error) {
    console.error('Error fetching submissions:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/responses/count
// @desc    Get total response count (unique form submissions)
// @access  Private (Admin, Teacher)
router.get('/count', [auth, authorize('admin', 'teacher')], async (req, res) => {
  try {
    // Count unique form submissions (not individual question responses)
    const uniqueSubmissions = await Response.aggregate([
      {
        $group: {
          _id: { form: '$form', student: '$student' },
          count: { $sum: 1 }
        }
      },
      {
        $count: 'totalSubmissions'
      }
    ]);
    
    const count = uniqueSubmissions.length > 0 ? uniqueSubmissions[0].totalSubmissions : 0;
    
    res.json({
      success: true,
      data: { count }
    });
  } catch (error) {
    console.error('Error fetching response count:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/responses/form/:formId
// @desc    Get detailed responses for a specific form
// @access  Private (Admin, Teacher)
router.get('/form/:formId', [auth, authorize('admin', 'teacher')], async (req, res) => {
  try {
    const { formId } = req.params;
    
    // Get all responses for this form with user and question details
    const responses = await Response.find({ form: formId })
      .populate('student', 'name email')
      .populate('question', 'questionText questionType')
      .populate('form', 'title')
      .sort({ createdAt: -1 });
    
    // Group responses by student
    const groupedResponses = {};
    responses.forEach(response => {
      const studentKey = response.student ? response.student._id : 'anonymous';
      if (!groupedResponses[studentKey]) {
        groupedResponses[studentKey] = {
          student: response.student,
          isAnonymous: response.isAnonymous,
          submittedAt: response.createdAt,
          responses: []
        };
      }
      groupedResponses[studentKey].responses.push({
        question: response.question,
        answerText: response.answerText,
        answerRating: response.answerRating,
        answerOptions: response.answerOptions
      });
    });
    
    // Calculate statistics
    const totalResponses = Object.keys(groupedResponses).length;
    const ratingResponses = responses.filter(r => r.answerRating);
    const avgRating = ratingResponses.length > 0 
      ? ratingResponses.reduce((sum, r) => sum + r.answerRating, 0) / ratingResponses.length 
      : 0;
    
    // Calculate completion rate based on actual submissions
    // Assume 10 potential students per course for realistic percentage
    const estimatedStudents = 10;
    const completionRate = totalResponses > 0 ? Math.round((totalResponses / estimatedStudents) * 100) : 0;
    
    res.json({
      success: true,
      data: {
        submissions: Object.values(groupedResponses),
        statistics: {
          totalResponses,
          avgRating: Math.round(avgRating * 10) / 10,
          completionRate
        }
      }
    });
  } catch (error) {
    console.error('Error fetching form responses:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;