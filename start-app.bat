@echo off
echo 🚀 Starting Assignment Submission System...
echo.

echo 📋 Prerequisites Check:
echo - Node.js installed: 
node --version
echo - MongoDB running: Make sure MongoDB is running on localhost:27017
echo.

echo 🔧 Installing dependencies...
echo Installing backend dependencies...
cd backend
call npm install
echo.

echo Installing frontend dependencies...
cd ..\frontend
call npm install
echo.

echo 🌟 Starting the application...
echo.
echo Starting backend server...
cd ..\backend
start "Backend Server" cmd /k "npm run dev"

timeout /t 3 /nobreak > nul

echo Starting frontend development server...
cd ..\frontend
start "Frontend Server" cmd /k "npm start"

echo.
echo ✅ Application is starting!
echo.
echo 📍 URLs:
echo - Frontend: http://localhost:3000
echo - Backend API: http://localhost:5000
echo.
echo 📝 Default Admin Account:
echo - Email: admin@test.com
echo - Password: password123
echo.
echo Press any key to exit...
pause > nul