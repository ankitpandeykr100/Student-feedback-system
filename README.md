# Student Feedback System

A modern MERN stack application for collecting and analyzing student feedback with role-based dashboards for students, teachers, and administrators.

## 🚀 Features

### For Students
- Submit feedback using rating, MCQ, text, and Likert scale questions
- Anonymous feedback option
- View feedback history
- Edit submissions (time-limited)

### For Teachers
- Analytics dashboard with visual charts
- Performance tracking over time
- Sentiment analysis of feedback
- Course-wise feedback overview

### For Administrators
- Complete user management (CRUD operations)
- Course and semester management
- Dynamic feedback form builder
- System-wide analytics
- Data export capabilities

## 🛠️ Technology Stack

### Frontend
- **React 18** with Vite
- **Tailwind CSS** for styling
- **Framer Motion** for animations
- **Zustand** for state management
- **React Hook Form** for form handling
- **Recharts** for data visualization
- **React Router** for navigation

### Backend
- **Node.js** with Express
- **MongoDB** with Mongoose ODM
- **JWT** for authentication
- **bcryptjs** for password hashing
- **Express Rate Limit** for API protection
- **Helmet** for security headers

### Database
- **MongoDB** with optimized schemas
- Indexed collections for fast queries
- Aggregation pipelines for analytics

## 📁 Project Structure

```
student-feedback-system/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── database.js
│   │   ├── controllers/
│   │   ├── middleware/
│   │   │   ├── auth.js
│   │   │   └── errorHandler.js
│   │   ├── models/
│   │   │   ├── User.js
│   │   │   ├── Course.js
│   │   │   ├── FeedbackForm.js
│   │   │   ├── Question.js
│   │   │   └── Response.js
│   │   ├── routes/
│   │   │   ├── auth.js
│   │   │   ├── users.js
│   │   │   ├── courses.js
│   │   │   ├── forms.js
│   │   │   ├── questions.js
│   │   │   └── responses.js
│   │   └── server.js
│   ├── .env
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   └── Navbar.jsx
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── StudentDashboard.jsx
│   │   │   ├── TeacherDashboard.jsx
│   │   │   ├── AdminDashboard.jsx
│   │   │   └── FeedbackForm.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── store/
│   │   │   └── authStore.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── README.md
```

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or cloud)
- npm or yarn

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
```bash
# Copy .env file and update with your values
cp .env.example .env
```

4. Update `.env` file:
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/student_feedback
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRE=7d
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
```

5. Start the server:
```bash
npm run dev
```

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and visit `http://localhost:3000`

## 📊 Database Schema

### User Schema
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  role: ['student', 'teacher', 'admin'],
  isActive: Boolean,
  timestamps: true
}
```

### Course Schema
```javascript
{
  courseName: String,
  courseCode: String (unique),
  teacher: ObjectId (ref: User),
  semester: String,
  description: String,
  isActive: Boolean,
  timestamps: true
}
```

### Feedback Form Schema
```javascript
{
  title: String,
  course: ObjectId (ref: Course),
  description: String,
  isActive: Boolean,
  startDate: Date,
  endDate: Date,
  allowAnonymous: Boolean,
  allowEdit: Boolean,
  editTimeLimit: Number,
  timestamps: true
}
```

### Question Schema
```javascript
{
  form: ObjectId (ref: FeedbackForm),
  questionText: String,
  questionType: ['rating', 'text', 'mcq', 'likert'],
  options: [String],
  isRequired: Boolean,
  order: Number,
  ratingScale: { min: Number, max: Number },
  timestamps: true
}
```

### Response Schema
```javascript
{
  question: ObjectId (ref: Question),
  student: ObjectId (ref: User),
  form: ObjectId (ref: FeedbackForm),
  answerText: String,
  answerRating: Number,
  answerOptions: [String],
  isAnonymous: Boolean,
  submittedAt: Date,
  timestamps: true
}
```

## 🔐 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### Users
- `GET /api/users` - Get all users (Admin only)

### Courses
- `GET /api/courses` - Get courses
- `POST /api/courses` - Create course (Admin only)
- `PUT /api/courses/:id` - Update course (Admin only)
- `DELETE /api/courses/:id` - Delete course (Admin only)

### Feedback Forms
- `GET /api/forms` - Get feedback forms
- `POST /api/forms` - Create form (Admin/Teacher)

### Questions
- `GET /api/questions/:formId` - Get questions for form
- `POST /api/questions` - Create question (Admin/Teacher)

### Responses
- `POST /api/responses` - Submit feedback
- `GET /api/responses/analytics/:courseId` - Get analytics (Teacher/Admin)

## 🎨 UI Features

- **Responsive Design** - Works on all devices
- **Dark/Light Theme** - User preference support
- **Smooth Animations** - Framer Motion powered
- **Form Validation** - Real-time validation
- **Loading States** - Better user experience
- **Toast Notifications** - User feedback
- **Role-based Navigation** - Dynamic UI based on user role

## 🔒 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Rate limiting on API endpoints
- Input validation and sanitization
- CORS protection
- Helmet security headers
- Role-based access control

## 📈 Analytics Features

- Average rating calculations
- Trend analysis over time
- Response count tracking
- Course-wise performance metrics
- Visual charts and graphs
- Export capabilities

## 🚀 Deployment

### Backend Deployment (Heroku/Railway)
1. Set environment variables
2. Configure MongoDB Atlas
3. Deploy using Git

### Frontend Deployment (Vercel/Netlify)
1. Build the project: `npm run build`
2. Deploy the `dist` folder
3. Configure environment variables

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📝 License

This project is licensed under the MIT License.

## 👥 Team

- **Frontend Developer** - React, UI/UX
- **Backend Developer** - Node.js, MongoDB
- **Full Stack Developer** - Integration, Testing

## 📞 Support

For support, email support@studentfeedback.com or create an issue in the repository.