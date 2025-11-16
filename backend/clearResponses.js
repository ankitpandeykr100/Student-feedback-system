const mongoose = require('mongoose');
require('dotenv').config();

const Response = require('./src/models/Response');

const clearResponses = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    
    const result = await Response.deleteMany({});
    
    console.log(`Cleared ${result.deletedCount} responses from database`);
    console.log('All feedback responses have been deleted');
    
    process.exit(0);
  } catch (error) {
    console.error('Error clearing responses:', error);
    process.exit(1);
  }
};

clearResponses();