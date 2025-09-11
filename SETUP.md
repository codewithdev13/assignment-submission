# 🚀 Assignment Submission System - Setup Guide

## ✅ Prerequisites

1. **Node.js** (v14 or higher) - [Download here](https://nodejs.org/)
2. **MongoDB** - [Download here](https://www.mongodb.com/try/download/community)
3. **Git** (optional) - [Download here](https://git-scm.com/)

## 🔧 Quick Setup

### Option 1: Automated Setup (Recommended)
1. Double-click `start-app.bat` to automatically install dependencies and start the application

### Option 2: Manual Setup

#### Step 1: Start MongoDB
```bash
# Make sure MongoDB is running on localhost:27017
# If using MongoDB Compass, just start the service
```

#### Step 2: Setup Backend
```bash
cd backend
npm install
npm run dev
```

#### Step 3: Setup Frontend (in a new terminal)
```bash
cd frontend
npm install
npm start
```

## 🌐 Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000

## 👤 Default Accounts

### Admin Account
- **Email**: admin@test.com
- **Password**: password123

### Test Student Account (create via registration)
- Use the registration page to create student accounts

## 🧪 Testing the System

### Backend Test
```bash
node test-backend.js
```

### Manual Testing Checklist

#### Admin Features ✅
1. **Login** as admin (admin@test.com / password123)
2. **Create Assignment**:
   - Go to Admin Dashboard → Assignments → New Assignment
   - Fill in all required fields
   - Set due date in the future
   - Save assignment
3. **View Assignments**: Check assignments list
4. **Edit Assignment**: Click edit button on any assignment

#### Student Features ✅
1. **Register** new student account
2. **Login** as student
3. **View Assignments**: See available assignments
4. **Submit Assignment**:
   - Click on an assignment
   - Click "Submit Assignment"
   - Add text content and/or upload files
   - Submit or save as draft

## 🔍 Troubleshooting

### Common Issues

#### 1. Backend won't start
- **Check MongoDB**: Ensure MongoDB is running
- **Check Port**: Make sure port 5000 is not in use
- **Check Environment**: Verify `.env` file exists in backend folder

#### 2. Frontend won't start
- **Check Port**: Make sure port 3000 is not in use
- **Clear Cache**: Delete `node_modules` and run `npm install` again

#### 3. Database Connection Error
```bash
# Check if MongoDB is running
# Windows: Check Services for MongoDB
# Mac/Linux: sudo systemctl status mongod
```

#### 4. CORS Errors
- Ensure backend is running on port 5000
- Check that frontend `.env` has correct API URL

### Environment Variables

#### Backend `.env`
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

#### Frontend `.env`
```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_APP_NAME=Assignment Submission System
```

## 📁 Project Structure

```
assignment-submission/
├── backend/                 # Node.js/Express backend
│   ├── models/             # Database models
│   ├── routes/             # API routes
│   ├── middleware/         # Custom middleware
│   ├── utils/              # Utility functions
│   └── uploads/            # File uploads directory
├── frontend/               # React frontend
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── pages/          # Page components
│   │   ├── context/        # React context
│   │   └── services/       # API services
└── README.md
```

## 🎯 Features Implemented

### ✅ Backend (100% Complete)
- User authentication (JWT)
- Assignment CRUD operations
- File upload handling
- Submission management
- Grading system
- Email notifications
- Input validation
- Security middleware

### ✅ Frontend (Core Features Complete)
- User authentication
- Admin dashboard
- Assignment management
- Student dashboard
- Assignment submission
- File upload with drag & drop
- Responsive design

## 🚀 Next Steps

1. **Test the basic flow**:
   - Admin creates assignment
   - Student submits assignment
   - Admin grades submission

2. **Add more features** (optional):
   - Submission grading interface
   - User management
   - Analytics dashboard
   - Email notifications

## 📞 Support

If you encounter any issues:
1. Check the troubleshooting section above
2. Verify all prerequisites are installed
3. Check console logs for error messages
4. Ensure all services are running

## 🎉 Success Indicators

You'll know everything is working when:
- ✅ Backend starts without errors
- ✅ Frontend loads at http://localhost:3000
- ✅ You can login as admin
- ✅ You can create and view assignments
- ✅ Students can register and submit assignments

Happy coding! 🚀