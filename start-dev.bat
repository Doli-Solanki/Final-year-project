@echo off
REM Smart Complaint Management System Development Startup Script (Windows)
REM This script starts both backend and frontend development servers

echo 🚀 Starting Smart Complaint Management System Development Environment
echo ==================================================================

REM Check prerequisites
echo Checking prerequisites...

python --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Python is not installed
    pause
    exit /b 1
)

node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Node.js is not installed
    pause
    exit /b 1
)

npm --version >nul 2>&1
if errorlevel 1 (
    echo ❌ npm is not installed
    pause
    exit /b 1
)

echo ✅ Prerequisites check passed

REM Start backend
echo 🔧 Starting Flask backend server...
cd backend

REM Activate virtual environment if it exists
if exist "venv\Scripts\activate.bat" (
    call venv\Scripts\activate.bat
    echo ✅ Virtual environment activated
) else (
    echo ⚠️  Virtual environment not found. Run setup.py first.
)

REM Start Flask app in new window
start "Backend Server" cmd /k "python app.py"
echo ✅ Backend server started in new window

REM Go back to root directory
cd ..

REM Start frontend
echo 🔧 Starting React frontend server...
cd frontend

REM Start React app in new window
start "Frontend Server" cmd /k "npm start"
echo ✅ Frontend server started in new window

REM Go back to root directory
cd ..

echo.
echo 🎉 Development servers started successfully!
echo Backend:  http://localhost:5000
echo Frontend: http://localhost:3000
echo.
echo Both servers are running in separate windows.
echo Close the command windows to stop the servers.
echo.
pause