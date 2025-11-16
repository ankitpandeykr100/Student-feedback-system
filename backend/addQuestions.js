const mongoose = require('mongoose');
require('dotenv').config();

const Question = require('./src/models/Question');
const FeedbackForm = require('./src/models/FeedbackForm');
const Course = require('./src/models/Course');

const addQuestions = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    
    // Find the form
    const form = await FeedbackForm.findOne().populate('course');
    if (!form) {
      console.log('No form found');
      process.exit(1);
    }
    
    console.log('Adding questions to form:', form.title);
    
    // Create sample questions
    const questions = [
      {
        form: form._id,
        questionText: "How would you rate the teaching quality?",
        questionType: "rating",
        isRequired: true,
        order: 1,
        ratingScale: { min: 1, max: 5 }
      },
      {
        form: form._id,
        questionText: "How would you rate the instructor's behavior and communication?",
        questionType: "rating",
        isRequired: true,
        order: 2,
        ratingScale: { min: 1, max: 5 }
      },
      {
        form: form._id,
        questionText: "How would you rate the course content and materials?",
        questionType: "rating",
        isRequired: true,
        order: 3,
        ratingScale: { min: 1, max: 5 }
      },
      {
        form: form._id,
        questionText: "What did you like most about this course?",
        questionType: "text",
        isRequired: false,
        order: 4
      },
      {
        form: form._id,
        questionText: "Any suggestions for improvement?",
        questionType: "text",
        isRequired: false,
        order: 5
      }
    ];
    
    // Delete existing questions for this form
    await Question.deleteMany({ form: form._id });
    
    // Insert new questions
    await Question.insertMany(questions);
    
    console.log('Questions added successfully!');
    console.log('- Teaching Quality (Rating)');
    console.log('- Instructor Behavior (Rating)');
    console.log('- Course Content (Rating)');
    console.log('- What you liked (Text)');
    console.log('- Suggestions (Text)');
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
};

addQuestions();