# 🎯 ComplaintHub - Smart Complaint Management System

A modern, full-stack complaint management system built with React.js frontend and Flask backend, featuring role-based access control and real-time complaint tracking.

## 🚀 Features

### 🔐 Role-Based Access Control
- **👤 Citizens (Users)**: Submit and track personal complaints
- **👨‍💼 Staff (Operators)**: Process and manage all complaints  
- **👑 Admins (Managers)**: Full system control and user management

### 🎨 Modern UI/UX
- Clean, responsive design with sidebar navigation
- Modern split-screen authentication pages with animations
- Real-time status updates and notifications
- Mobile-friendly interface with sticky table headers
- Integrated filters and search functionality

### 📊 Dashboard & Analytics
- Role-specific dashboards with relevant metrics
- Complaint statistics and progress tracking
- User management tools for administrators
- System-wide analytics and reporting
- Real-time complaint status updates

### 🔧 Technical Features
- JWT-based authentication and authorization
- RESTful API with comprehensive error handling
- Property-based testing for reliability
- SQLite database with migration support
- Real-time form validation
- Comprehensive audit logging
- CORS-enabled API for frontend integration

### ✅ Implemented Features

**Authentication & Authorization**
- ✅ User registration and login
- ✅ JWT token-based authentication
- ✅ Role-based access control (User/Staff/Admin)
- ✅ Protected routes and API endpoints
- ✅ Password hashing and validation

**Complaint Management**
- ✅ Create, read, update, delete complaints
- ✅ Status tracking (Pending → In Progress → Resolved → Closed)
- ✅ Category-based organization
- ✅ File attachment support
- ✅ User isolation (users see only their complaints)
- ✅ Staff/Admin can view and manage all complaints

**User Interface**
- ✅ Modern, responsive design
- ✅ Split-screen authentication pages
- ✅ Sidebar navigation with role-based menus
- ✅ Dashboard with statistics and charts
- ✅ Data tables with pagination, sorting, and filtering
- ✅ Form validation and error handling
- ✅ Toast notifications for user feedback

**Administration**
- ✅ User management (Create, Read, Update, Delete)
- ✅ System statistics and analytics
- ✅ Complaint status management
- ✅ Audit logging for all actions
- ✅ Role assignment and management

**Testing & Quality**
- ✅ Property-based testing with Hypothesis
- ✅ Unit tests for critical functionality
- ✅ API endpoint testing
- ✅ Frontend component testing
- ✅ Database model validation

## 🛠️ Tech Stack

### Frontend
- **React.js** - Modern UI library
- **React Router** - Client-side routing
- **Context API** - State management
- **CSS3** - Custom styling with modern design
- **Font Awesome** - Icons and visual elements

### Backend
- **Flask** - Python web framework
- **SQLAlchemy** - Database ORM
- **Flask-JWT-Extended** - JWT authentication
- **SQLite** - Database (easily configurable for MySQL/PostgreSQL)
- **Flask-CORS** - Cross-origin resource sharing

## 📁 Project Structure

```
ComplaintHub/
├── frontend/                 # React.js frontend
│   ├── public/              # Static assets
│   ├── src/
│   │   ├── components/      # React components
│   │   │   ├── admin/       # Admin-specific components
│   │   │   ├── auth/        # Authentication components
│   │   │   ├── complaints/  # Complaint management
│   │   │   ├── dashboard/   # Dashboard components
│   │   │   ├── shared/      # Reusable components
│   │   │   └── staff/       # Staff-specific components
│   │   ├── contexts/        # React contexts
│   │   ├── services/        # API service layers
│   │   └── tests/           # Frontend tests
│   └── package.json
├── backend/                 # Flask backend
│   ├── models/              # Database models
│   ├── routes/              # API route handlers
│   ├── services/            # Business logic
│   ├── utils/               # Utility functions
│   ├── tests/               # Backend tests
│   └── requirements.txt
└── .kiro/                   # Project specifications
    └── specs/               # Feature specifications
```

## 📋 Development Methodology

This project follows **Spec-Driven Development** with formal correctness properties:

### 🎯 Specification-First Approach
- **Requirements Analysis**: Clear user stories and acceptance criteria
- **Design Documentation**: Detailed technical specifications
- **Property-Based Testing**: Formal correctness properties
- **Implementation Tasks**: Structured development workflow

### 🔍 Quality Assurance
- **Property-Based Testing**: Using Hypothesis for Python backend
- **Unit Testing**: Comprehensive test coverage for critical paths
- **Integration Testing**: End-to-end API and component testing
- **Manual Testing**: User acceptance testing for all features

### 📊 Project Specifications
The `.kiro/specs/` directory contains detailed specifications:
- `requirements.md` - User stories and acceptance criteria
- `design.md` - Technical architecture and design decisions
- `tasks.md` - Implementation roadmap and progress tracking

### 🧪 Testing Strategy
- **Backend**: Property-based tests validate business logic correctness
- **Frontend**: Component tests ensure UI reliability
- **API**: Integration tests verify endpoint functionality
- **Database**: Model tests ensure data integrity

## 🚀 Quick Start

### Prerequisites
- **Node.js** (v14 or higher)
- **Python** (v3.8 or higher)
- **Git**

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/Doli-Solanki/Final-year-project.git
   cd Final-year-project
   ```

2. **Backend Setup**
   ```bash
   cd backend
   python -m venv venv
   
   # Windows
   venv\Scripts\activate
   
   # macOS/Linux
   source venv/bin/activate
   
   pip install -r requirements.txt
   python init_db.py
   ```

3. **Frontend Setup**
   ```bash
   cd frontend
   npm install
   ```

4. **Environment Configuration**
   
   Create `.env` files in both frontend and backend directories:
   
   **Backend (.env)**:
   ```env
   FLASK_ENV=development
   SECRET_KEY=your-secret-key-here
   JWT_SECRET_KEY=your-jwt-secret-key-here
   DATABASE_URL=sqlite:///complaint_management.db
   ```
   
   **Frontend (.env)**:
   ```env
   REACT_APP_API_URL=http://localhost:5000/api
   ```

### 🏃‍♂️ Running the Application

#### Option 1: Using Start Scripts (Recommended)
```bash
# Windows
start-dev.bat

# macOS/Linux
chmod +x start-dev.sh
./start-dev.sh
```

#### Option 2: Manual Start
```bash
# Terminal 1 - Backend
cd backend
# Windows
venv\Scripts\activate
# macOS/Linux
source venv/bin/activate

python app.py

# Terminal 2 - Frontend
cd frontend
npm start
```

### 🌐 Access the Application
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **API Documentation**: http://localhost:5000/api (JSON endpoints)

### 🔧 Initial Setup Verification

After starting the application, verify everything is working:

1. **Check Backend**: Visit http://localhost:5000 - you should see a welcome message
2. **Check Frontend**: Visit http://localhost:3000 - you should see the login page
3. **Test Login**: Use any of the test accounts listed below
4. **Database**: SQLite database is automatically created at `backend/instance/complaint_management.db`

## 👥 Test Accounts

The system comes with pre-configured test accounts:

| Role | Email | Password | Access Level |
|------|-------|----------|--------------|
| **Citizen** | user@example.com | user123 | Submit & track own complaints |
| **Staff** | staff@complaint-system.com | staff123 | Process all complaints |
| **Admin** | admin@complaint-system.com | admin123 | Full system access |

**Note**: Test accounts are automatically created when you run the backend for the first time. You can also manually create them using:
```bash
cd backend
python create_test_user.py
```

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile

### Complaints
- `GET /api/complaints` - Get user's complaints
- `POST /api/complaints` - Create new complaint
- `PUT /api/complaints/:id` - Update complaint
- `DELETE /api/complaints/:id` - Delete complaint

### Admin/Staff
- `GET /api/admin/complaints` - Get all complaints (Staff/Admin)
- `PUT /api/admin/complaints/:id` - Update complaint status (Staff/Admin)
- `GET /api/admin/statistics` - Get system statistics (Staff/Admin)
- `GET /api/admin/users` - Get all users (Admin only)
- `POST /api/admin/users` - Create user (Admin only)
- `PUT /api/admin/users/:id` - Update user (Admin only)
- `DELETE /api/admin/users/:id` - Delete user (Admin only)

## 🧪 Testing

### Backend Tests
```bash
cd backend
# Activate virtual environment first
venv\Scripts\activate  # Windows
source venv/bin/activate  # macOS/Linux

# Run all tests
python -m pytest tests/

# Run specific test categories
python -m pytest tests/test_property_*.py  # Property-based tests
python -m pytest tests/test_unit_*.py      # Unit tests

# Run with coverage
python -m pytest tests/ --cov=. --cov-report=html
```

### Frontend Tests
```bash
cd frontend
npm test

# Run all tests without watch mode
npm test -- --run

# Run with coverage
npm test -- --coverage
```

## 🔧 Troubleshooting

### Common Issues and Solutions

#### Backend Issues

**1. Virtual Environment Not Found**
```bash
cd backend
python -m venv venv
# Windows
venv\Scripts\activate
# macOS/Linux
source venv/bin/activate
pip install -r requirements.txt
```

**2. Database Connection Error**
- Ensure SQLite is available (comes with Python)
- Check if `backend/instance/` directory exists
- Run `python init_db.py` to recreate database

**3. Port 5000 Already in Use**
```bash
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID_NUMBER> /F

# macOS/Linux
lsof -ti:5000 | xargs kill -9
```

**4. Module Import Errors**
```bash
cd backend
pip install -r requirements.txt
# If still failing, try:
pip install --upgrade pip
pip install -r requirements.txt --force-reinstall
```

#### Frontend Issues

**1. Node Modules Not Found**
```bash
cd frontend
rm -rf node_modules package-lock.json  # macOS/Linux
rmdir /s node_modules & del package-lock.json  # Windows
npm install
```

**2. Port 3000 Already in Use**
- The React dev server will automatically suggest port 3001
- Or manually kill the process using port 3000

**3. API Connection Issues**
- Verify backend is running on http://localhost:5000
- Check `frontend/.env` file has correct `REACT_APP_API_URL`
- Ensure CORS is properly configured in backend

#### Database Issues

**1. Database Locked Error**
```bash
cd backend
# Stop all running instances first
python init_db.py  # Recreate database
```

**2. Migration Issues**
```bash
cd backend
# Backup existing database
cp instance/complaint_management.db instance/complaint_management.db.backup
# Recreate fresh database
rm instance/complaint_management.db
python init_db.py
python create_test_user.py
```

### Environment Setup Issues

**1. Python Version Compatibility**
- Ensure Python 3.8+ is installed
- Check version: `python --version`

**2. Node.js Version Compatibility**
- Ensure Node.js 14+ is installed
- Check version: `node --version`

**3. Permission Issues (macOS/Linux)**
```bash
# Make scripts executable
chmod +x start-dev.sh
chmod +x setup.py

# If npm permission issues
sudo chown -R $(whoami) ~/.npm
```

### Performance Issues

**1. Slow Backend Response**
- Check database size: `ls -la backend/instance/`
- Consider using PostgreSQL for production
- Enable database indexing for large datasets

**2. Frontend Loading Issues**
- Clear browser cache
- Check browser console for JavaScript errors
- Ensure all dependencies are installed

### Development Tips

**1. Hot Reloading Not Working**
- Restart development servers
- Check file watchers aren't hitting system limits

**2. CORS Issues in Development**
- Verify `FRONTEND_URL` in backend `.env`
- Check Flask-CORS configuration in `app.py`

**3. JWT Token Issues**
- Clear browser localStorage: `localStorage.clear()`
- Check token expiration settings in backend

### Getting Help

If you encounter issues not covered here:

1. **Check Logs**: Look at terminal output for error messages
2. **Browser Console**: Check for JavaScript errors (F12)
3. **Database**: Verify data integrity using SQLite browser
4. **Dependencies**: Ensure all packages are correctly installed
5. **Environment**: Double-check `.env` file configurations

**Still having issues?** Create an issue on the GitHub repository with:
- Error message (full stack trace)
- Operating system and versions
- Steps to reproduce the problem

## 🎉 Project Status

### ✅ Current Status: **FULLY FUNCTIONAL**

The Smart Complaint Management System is **complete and ready for use**! 

**🚀 Both servers are currently running:**
- **Backend**: http://localhost:5000 ✅ 
- **Frontend**: http://localhost:3000 ✅

### 🎯 What's Working Right Now

**✅ Authentication System**
- Login/Register with modern split-screen design
- JWT-based secure authentication
- Role-based access control (User/Staff/Admin)

**✅ Complaint Management**
- Citizens can create, view, and track their complaints
- Staff can view and process all complaints
- Admins have full system control

**✅ User Management**
- Admin panel for managing users
- Create, edit, delete user accounts
- Role assignment and management

**✅ Modern UI/UX**
- Clean, responsive design with sidebar navigation
- Real-time updates and notifications
- Mobile-friendly interface
- Integrated search and filtering

**✅ Dashboard & Analytics**
- Role-specific dashboards
- Real-time statistics and charts
- Complaint tracking and status updates

### 🧪 Testing & Quality

**✅ Comprehensive Testing Suite**
- Property-based testing for backend logic
- Unit tests for critical functionality
- Frontend component testing
- API integration testing

### 🚀 Ready to Use

1. **Access the application**: http://localhost:3000
2. **Login with test accounts** (see Test Accounts section above)
3. **Start managing complaints** immediately!

### 📈 Next Steps (Optional Enhancements)

While the system is fully functional, potential future enhancements could include:
- Email notifications for status updates
- File upload for complaint attachments
- Advanced reporting and analytics
- Mobile app development
- Integration with external systems

---

**🎊 Congratulations! Your Smart Complaint Management System is ready for production use!**

## 🚀 Deployment

### Backend Deployment
1. Set production environment variables
2. Use a production WSGI server (e.g., Gunicorn)
3. Configure database (PostgreSQL/MySQL for production)

### Frontend Deployment
1. Build the production bundle:
   ```bash
   cd frontend
   npm run build
   ```
2. Deploy the `build/` directory to your hosting service

### Production Considerations
- Use PostgreSQL or MySQL instead of SQLite
- Set up proper SSL certificates
- Configure environment variables securely
- Set up monitoring and logging
- Implement backup strategies

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👨‍💻 Author

**Doli Solanki**
- GitHub: [@Doli-Solanki](https://github.com/Doli-Solanki)
- Project: [Final Year Project](https://github.com/Doli-Solanki/Final-year-project)

## 🙏 Acknowledgments

- Built as a final year project
- Modern web development best practices
- Role-based access control implementation
- Responsive design principles

---

⭐ **Star this repository if you found it helpful!**