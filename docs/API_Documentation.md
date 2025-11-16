# API Documentation

## Base URL
```
http://localhost:5000/api
```

## Authentication
All protected routes require a JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

## Response Format
All API responses follow this format:
```json
{
  "success": true,
  "data": {},
  "message": "Success message",
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 100,
    "pages": 10
  }
}
```

## Error Response Format
```json
{
  "success": false,
  "message": "Error message",
  "errors": []
}
```

## Endpoints

### Authentication

#### Register User
```http
POST /auth/register
```

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "student"
}
```

**Response:**
```json
{
  "success": true,
  "token": "jwt_token_here",
  "user": {
    "id": "user_id",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "student"
  }
}
```

#### Login User
```http
POST /auth/login
```

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

#### Get Current User
```http
GET /auth/me
```
*Requires authentication*

### Users

#### Get All Users
```http
GET /users?page=1&limit=10&role=student
```
*Requires admin role*

### Courses

#### Get Courses
```http
GET /courses?page=1&limit=10&teacher=teacher_id&semester=Fall2023
```
*Requires authentication*

#### Create Course
```http
POST /courses
```
*Requires admin role*

**Request Body:**
```json
{
  "courseName": "Advanced Mathematics",
  "courseCode": "MATH301",
  "teacher": "teacher_id",
  "semester": "Fall2023",
  "description": "Advanced mathematical concepts"
}
```

#### Update Course
```http
PUT /courses/:id
```
*Requires admin role*

#### Delete Course
```http
DELETE /courses/:id
```
*Requires admin role*

### Feedback Forms

#### Get Feedback Forms
```http
GET /forms?courseId=course_id
```
*Requires authentication*

#### Create Feedback Form
```http
POST /forms
```
*Requires admin or teacher role*

**Request Body:**
```json
{
  "title": "Mid-term Feedback",
  "course": "course_id",
  "description": "Please provide your feedback",
  "isActive": true,
  "allowAnonymous": true,
  "allowEdit": true,
  "editTimeLimit": 24
}
```

### Questions

#### Get Questions for Form
```http
GET /questions/:formId
```
*Requires authentication*

#### Create Question
```http
POST /questions
```
*Requires admin or teacher role*

**Request Body:**
```json
{
  "form": "form_id",
  "questionText": "How would you rate the teaching quality?",
  "questionType": "rating",
  "isRequired": true,
  "order": 1,
  "ratingScale": {
    "min": 1,
    "max": 5
  }
}
```

**Question Types:**
- `rating` - Star rating (1-5)
- `text` - Text area
- `mcq` - Multiple choice (requires options array)
- `likert` - Likert scale (Strongly Disagree to Strongly Agree)

### Responses

#### Submit Feedback
```http
POST /responses
```
*Requires student role*

**Request Body:**
```json
{
  "formId": "form_id",
  "isAnonymous": false,
  "responses": [
    {
      "questionId": "question_id",
      "answerRating": 4
    },
    {
      "questionId": "question_id",
      "answerText": "Great course content"
    }
  ]
}
```

#### Get Analytics
```http
GET /responses/analytics/:courseId
```
*Requires teacher or admin role*

**Response:**
```json
{
  "success": true,
  "data": {
    "ratingAnalytics": [
      {
        "_id": "question_id",
        "questionText": "Teaching Quality",
        "avgRating": 4.2,
        "totalResponses": 25
      }
    ],
    "trendAnalytics": [
      {
        "_id": {
          "year": 2023,
          "month": 10
        },
        "count": 15,
        "avgRating": 4.1
      }
    ]
  }
}
```

## Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Internal Server Error

## Rate Limiting

- 100 requests per 15 minutes per IP address
- Authentication endpoints may have stricter limits

## Pagination

Most list endpoints support pagination:
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 10, max: 100)

## Filtering

Supported filters vary by endpoint:
- Users: `role`
- Courses: `teacher`, `semester`
- Forms: `courseId`