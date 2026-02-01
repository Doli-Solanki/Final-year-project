# 🎯 ComplaintHub - Smart Complaint Management System

A modern, full-stack complaint management system built with React.js frontend and Flask backend, featuring role-based access control and real-time complaint tracking.

## 🚀 Features

### 🔐 Role-Based Access Control
- **👤 Citizens (Users)**: Submit and track personal complaints
- **👨‍💼 Staff (Operators)**: Process and manage all complaints  
- **👑 Admins (Managers)**: Full system control and user management

### 🎨 Modern UI/UX
- Clean, responsive design with sidebar navigation
- Modern authentication pages with animations
- Real-time status updates and notifications
- Mobile-friendly interface

### 📊 Dashboard & Analytics
- Role-specific dashboards with relevant metrics
- Complaint statistics and progress tracking
- User management tools for administrators
- System-wide analytics and reporting

### 🔧 Technical Features
- JWT-based authentication and authorization
- RESTful API with comprehensive error handling
- Property-based testing for reliability
- SQLite database with migration support
- Real-time form validation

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

#### Option 1: Using Start Scripts
```bash
# Windows
start-dev.bat

# macOS/Linux
./start-dev.sh
```

#### Option 2: Manual Start
```bash
# Terminal 1 - Backend
cd backend
venv\Scripts\activate  # Windows
source venv/bin/activate  # macOS/Linux
python app.py

# Terminal 2 - Frontend
cd frontend
npm start
```

### 🌐 Access the Application
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000

## 👥 Test Accounts

The system comes with pre-configured test accounts:

| Role | Email | Password | Access Level |
|------|-------|----------|--------------|
| **Citizen** | user@example.com | user123 | Submit & track own complaints |
| **Staff** | staff@complaint-system.com | staff123 | Process all complaints |
| **Admin** | admin@complaint-system.com | admin123 | Full system access |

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
python -m pytest tests/
```

### Frontend Tests
```bash
cd frontend
npm test
```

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