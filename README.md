<<<<<<< HEAD
# Assignment Submission System 🎓

A comprehensive web application built with the MERN stack (MongoDB, Express.js, React, Node.js) and Tailwind CSS for managing course assignments and student submissions.

## 🌟 Features

### Admin (Teacher) Features:
- 🔐 Authentication system (login/logout/forgot password)
- 📝 Create, edit, and delete assignment instructions
- 👥 View all student submissions
- ✅ Grade assignments and add remarks
- 📊 Update submission status (Pending, Under Review, Graded, Returned)
- 🗑️ Delete submissions if needed
- 📈 Dashboard with statistics and analytics

### Student Features:
- 🔐 User registration and authentication system
- 📚 View available assignments
- 📤 Submit assignments with both text content and file attachments (PDF support)
- ✏️ Edit or delete own submissions before deadline
- 👀 View submission status and teacher feedback
- 📋 Track submission history

## 🛠️ Technology Stack

- **Backend**: Node.js, Express.js, MongoDB, Mongoose
- **Frontend**: React.js, Tailwind CSS
- **Authentication**: JWT (JSON Web Tokens)
- **File Handling**: Multer for file uploads
- **Email**: Nodemailer for password reset and notifications
- **Security**: bcryptjs, helmet, express-rate-limit

## 📦 Project Structure

```
assignment-submission/
├── backend/
│   ├── models/
│   │   ├── User.js          # User model with authentication
│   │   ├── Assignment.js    # Assignment model
│   │   └── Submission.js    # Submission model
│   ├── routes/
│   │   ├── auth.js          # Authentication routes
│   │   ├── users.js         # User management routes
│   │   ├── assignments.js   # Assignment CRUD routes
│   │   └── submissions.js   # Submission handling routes
│   ├── middleware/
│   │   └── auth.js          # JWT authentication middleware
│   ├── utils/
│   │   ├── jwt.js           # JWT utility functions
│   │   └── sendEmail.js     # Email utility functions
│   ├── uploads/             # File upload directory
│   ├── server.js            # Main server file
│   ├── .env                 # Environment variables
│   └── package.json
└── frontend/
    ├── src/
    │   ├── components/      # React components
    │   ├── pages/           # React pages
    │   ├── utils/           # Utility functions
    │   ├── context/         # React context for state
    │   └── styles/          # CSS and Tailwind styles
    ├── tailwind.config.js   # Tailwind CSS configuration
    └── package.json
```

## 🚀 Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local installation or MongoDB Atlas)
- npm or yarn

### Environment Variables
Create a `.env` file in the backend directory:

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/assignment-submission
JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRE=30d
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
CLIENT_URL=http://localhost:3000
```

### Backend Setup
```bash
cd backend
npm install
npm run dev
```

### Frontend Setup
```bash
cd frontend
npm install
npm start
```

## 📋 API Endpoints

### Authentication Routes (`/api/auth`)
- `POST /register` - User registration
- `POST /login` - User login
- `GET /me` - Get current user
- `PUT /update-profile` - Update user profile
- `PUT /change-password` - Change password
- `POST /forgot-password` - Request password reset
- `POST /reset-password/:token` - Reset password
- `POST /logout` - Logout user

### Assignment Routes (`/api/assignments`)
- `GET /` - Get all assignments
- `POST /` - Create new assignment (Admin only)
- `GET /:id` - Get specific assignment
- `PUT /:id` - Update assignment (Admin only)
- `DELETE /:id` - Delete assignment (Admin only)

### Submission Routes (`/api/submissions`)
- `GET /` - Get submissions (filtered by user role)
- `POST /` - Create new submission
- `GET /:id` - Get specific submission
- `PUT /:id` - Update submission
- `DELETE /:id` - Delete submission
- `POST /:id/grade` - Grade submission (Admin only)

## 🔒 Security Features

- JWT-based authentication
- Password hashing with bcryptjs
- Rate limiting to prevent abuse
- Input validation and sanitization
- CORS protection
- Security headers with helmet
- File upload restrictions

## 🎨 Frontend Features

- Responsive design with Tailwind CSS
- Form validation and error handling
- File drag-and-drop upload interface
- Real-time notifications
- Dashboard with statistics
- Mobile-friendly interface

## 📧 Email Features

- Welcome emails for new users
- Password reset emails with secure tokens
- Assignment deadline reminders
- Grade notification emails

## 🏗️ Development Status

### ✅ Completed:
- Project structure setup
- Database models and schemas
- Authentication system (JWT)
- Backend server with middleware
- Email utilities
- Basic route structure

### 🚧 In Progress:
- Complete API route implementations
- React frontend components
- File upload functionality
- Admin dashboard
- Student interface

### 📋 Todo:
- Grade distribution analytics
- Assignment deadline notifications
- Advanced filtering and search
- Export functionality (PDF reports)
- Real-time notifications with WebSocket

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the ISC License.

## 📞 Support

For support or questions, please contact the development team or create an issue in the repository.

---

**Note**: This is a full-stack educational project designed to demonstrate modern web development practices with the MERN stack.
=======
# Assigment-submission-tracker
>>>>>>> 65c2b3624056baafd9c3c7520c5448c66e0cf065
