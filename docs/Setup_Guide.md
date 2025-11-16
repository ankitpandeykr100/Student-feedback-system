# Setup Guide

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v16.0.0 or higher)
- **npm** (v7.0.0 or higher) or **yarn**
- **MongoDB** (v4.4 or higher)
- **Git**

## Installation Steps

### 1. Clone the Repository

```bash
git clone <repository-url>
cd student-feedback-system
```

### 2. Backend Setup

#### Navigate to Backend Directory
```bash
cd backend
```

#### Install Dependencies
```bash
npm install
```

#### Environment Configuration
Create a `.env` file in the backend directory:

```bash
cp .env.example .env
```

Update the `.env` file with your configuration:

```env
# Server Configuration
NODE_ENV=development
PORT=5000

# Database Configuration
MONGODB_URI=mongodb://localhost:27017/student_feedback

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here_make_it_long_and_random
JWT_EXPIRE=7d

# Email Configuration (Optional)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password

# Client URL (for CORS)
CLIENT_URL=http://localhost:3000
```

#### Start MongoDB
Make sure MongoDB is running on your system:

**Windows:**
```bash
mongod
```

**macOS (with Homebrew):**
```bash
brew services start mongodb-community
```

**Linux:**
```bash
sudo systemctl start mongod
```

#### Start Backend Server
```bash
npm run dev
```

The backend server will start on `http://localhost:5000`

### 3. Frontend Setup

#### Navigate to Frontend Directory
```bash
cd ../frontend
```

#### Install Dependencies
```bash
npm install
```

#### Start Frontend Development Server
```bash
npm run dev
```

The frontend will start on `http://localhost:3000`

## Database Setup

### MongoDB Atlas (Cloud Database)

If you prefer using MongoDB Atlas:

1. Create an account at [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a new cluster
3. Get your connection string
4. Update `MONGODB_URI` in your `.env` file:

```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/student_feedback?retryWrites=true&w=majority
```

### Local MongoDB

For local development:

1. Install MongoDB Community Edition
2. Start the MongoDB service
3. Use the default connection string:

```env
MONGODB_URI=mongodb://localhost:27017/student_feedback
```

## Initial Data Setup

### Create Admin User

You can create an admin user by registering through the application or by directly inserting into the database:

```javascript
// Using MongoDB shell or MongoDB Compass
db.users.insertOne({
  name: "Admin User",
  email: "admin@example.com",
  password: "$2a$12$hashed_password_here", // Use bcrypt to hash
  role: "admin",
  isActive: true,
  createdAt: new Date(),
  updatedAt: new Date()
})
```

### Sample Data

You can create sample courses and users for testing:

```javascript
// Sample Teacher
db.users.insertOne({
  name: "Dr. John Smith",
  email: "john.smith@university.edu",
  password: "$2a$12$hashed_password_here",
  role: "teacher",
  isActive: true,
  createdAt: new Date(),
  updatedAt: new Date()
})

// Sample Course
db.courses.insertOne({
  courseName: "Introduction to Computer Science",
  courseCode: "CS101",
  teacher: ObjectId("teacher_id_here"),
  semester: "Fall2023",
  description: "Basic concepts of computer science",
  isActive: true,
  createdAt: new Date(),
  updatedAt: new Date()
})
```

## Development Workflow

### Running Both Servers

You can run both backend and frontend simultaneously:

**Terminal 1 (Backend):**
```bash
cd backend
npm run dev
```

**Terminal 2 (Frontend):**
```bash
cd frontend
npm run dev
```

### Making Changes

1. **Backend Changes**: The server will automatically restart when you make changes to backend files
2. **Frontend Changes**: The browser will automatically reload when you make changes to frontend files

## Testing the Application

### 1. Register Users
- Go to `http://localhost:3000/register`
- Create accounts with different roles (student, teacher, admin)

### 2. Create Courses (Admin)
- Login as admin
- Navigate to admin dashboard
- Create courses and assign teachers

### 3. Create Feedback Forms (Admin/Teacher)
- Create feedback forms for courses
- Add different types of questions

### 4. Submit Feedback (Student)
- Login as student
- Submit feedback for available forms

### 5. View Analytics (Teacher/Admin)
- Check analytics dashboards
- View feedback trends and ratings

## Troubleshooting

### Common Issues

#### Port Already in Use
```bash
Error: listen EADDRINUSE: address already in use :::5000
```

**Solution:** Kill the process using the port or change the port in `.env`

```bash
# Find process using port 5000
lsof -ti:5000

# Kill the process
kill -9 <process_id>
```

#### MongoDB Connection Error
```bash
MongoNetworkError: failed to connect to server
```

**Solutions:**
1. Ensure MongoDB is running
2. Check your connection string
3. Verify network connectivity (for Atlas)

#### CORS Errors
```bash
Access to XMLHttpRequest blocked by CORS policy
```

**Solution:** Ensure `CLIENT_URL` in backend `.env` matches your frontend URL

#### JWT Secret Error
```bash
Error: secretOrPrivateKey has a value of "undefined"
```

**Solution:** Set a proper `JWT_SECRET` in your `.env` file

### Environment Variables Checklist

Make sure all required environment variables are set:

- [ ] `NODE_ENV`
- [ ] `PORT`
- [ ] `MONGODB_URI`
- [ ] `JWT_SECRET`
- [ ] `JWT_EXPIRE`
- [ ] `CLIENT_URL`

### Database Indexes

For better performance, create these indexes:

```javascript
// User indexes
db.users.createIndex({ email: 1 }, { unique: true })

// Course indexes
db.courses.createIndex({ teacher: 1, semester: 1 })
db.courses.createIndex({ courseCode: 1 }, { unique: true })

// Response indexes
db.responses.createIndex({ form: 1, student: 1 })
db.responses.createIndex({ question: 1 })

// Question indexes
db.questions.createIndex({ form: 1, order: 1 })
```

## Production Deployment

### Environment Setup

For production, update your environment variables:

```env
NODE_ENV=production
PORT=5000
MONGODB_URI=your_production_mongodb_uri
JWT_SECRET=your_production_jwt_secret
CLIENT_URL=https://your-frontend-domain.com
```

### Security Considerations

1. Use strong JWT secrets
2. Enable HTTPS
3. Set up proper CORS origins
4. Use environment-specific MongoDB databases
5. Enable MongoDB authentication
6. Set up proper logging
7. Use rate limiting in production

### Build Commands

**Frontend:**
```bash
npm run build
```

**Backend:**
```bash
npm start
```

## Support

If you encounter any issues:

1. Check the console for error messages
2. Verify all environment variables are set correctly
3. Ensure all services (MongoDB, Node.js) are running
4. Check the troubleshooting section above
5. Create an issue in the repository with detailed error information