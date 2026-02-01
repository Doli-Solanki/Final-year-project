#!/usr/bin/env python3
"""
Smart Complaint Management System Setup Script
This script helps set up the development environment for the project.
"""

import os
import sys
import subprocess
import platform

def run_command(command, cwd=None):
    """Run a shell command and return the result"""
    try:
        result = subprocess.run(command, shell=True, cwd=cwd, capture_output=True, text=True)
        if result.returncode != 0:
            print(f"Error running command: {command}")
            print(f"Error output: {result.stderr}")
            return False
        return True
    except Exception as e:
        print(f"Exception running command {command}: {e}")
        return False

def check_prerequisites():
    """Check if required software is installed"""
    print("Checking prerequisites...")
    
    # Check Python
    try:
        python_version = sys.version_info
        if python_version.major < 3 or (python_version.major == 3 and python_version.minor < 8):
            print("❌ Python 3.8+ is required")
            return False
        print(f"✅ Python {python_version.major}.{python_version.minor}.{python_version.micro}")
    except Exception:
        print("❌ Python not found")
        return False
    
    # Check Node.js
    if not run_command("node --version"):
        print("❌ Node.js is required. Please install Node.js 16+")
        return False
    print("✅ Node.js found")
    
    # Check MySQL
    if not run_command("mysql --version"):
        print("❌ MySQL is required. Please install MySQL 8.0+")
        return False
    print("✅ MySQL found")
    
    return True

def setup_backend():
    """Set up the backend environment"""
    print("\n🔧 Setting up backend...")
    
    backend_dir = "backend"
    
    # Create virtual environment
    venv_command = "python -m venv venv"
    if not run_command(venv_command, cwd=backend_dir):
        print("❌ Failed to create virtual environment")
        return False
    print("✅ Virtual environment created")
    
    # Determine activation script path
    if platform.system() == "Windows":
        activate_script = os.path.join("venv", "Scripts", "activate")
        pip_command = os.path.join("venv", "Scripts", "pip")
    else:
        activate_script = os.path.join("venv", "bin", "activate")
        pip_command = os.path.join("venv", "bin", "pip")
    
    # Install dependencies
    install_command = f"{pip_command} install -r requirements.txt"
    if not run_command(install_command, cwd=backend_dir):
        print("❌ Failed to install Python dependencies")
        return False
    print("✅ Python dependencies installed")
    
    # Copy environment file
    env_example = os.path.join(backend_dir, ".env.example")
    env_file = os.path.join(backend_dir, ".env")
    
    if os.path.exists(env_example) and not os.path.exists(env_file):
        try:
            with open(env_example, 'r') as src, open(env_file, 'w') as dst:
                dst.write(src.read())
            print("✅ Environment file created (.env)")
        except Exception as e:
            print(f"❌ Failed to create .env file: {e}")
            return False
    
    return True

def setup_frontend():
    """Set up the frontend environment"""
    print("\n🔧 Setting up frontend...")
    
    frontend_dir = "frontend"
    
    # Install dependencies
    if not run_command("npm install", cwd=frontend_dir):
        print("❌ Failed to install Node.js dependencies")
        return False
    print("✅ Node.js dependencies installed")
    
    # Copy environment file
    env_example = os.path.join(frontend_dir, ".env.example")
    env_file = os.path.join(frontend_dir, ".env")
    
    if os.path.exists(env_example) and not os.path.exists(env_file):
        try:
            with open(env_example, 'r') as src, open(env_file, 'w') as dst:
                dst.write(src.read())
            print("✅ Environment file created (.env)")
        except Exception as e:
            print(f"❌ Failed to create .env file: {e}")
            return False
    
    return True

def setup_database():
    """Set up the database"""
    print("\n🔧 Setting up database...")
    
    print("Please run the following commands manually to set up the database:")
    print("1. mysql -u root -p")
    print("2. CREATE DATABASE complaint_management;")
    print("3. USE complaint_management;")
    print("4. SOURCE backend/database/init.sql;")
    print("5. EXIT;")
    
    return True

def main():
    """Main setup function"""
    print("🚀 Smart Complaint Management System Setup")
    print("=" * 50)
    
    if not check_prerequisites():
        print("\n❌ Prerequisites check failed. Please install required software.")
        sys.exit(1)
    
    if not setup_backend():
        print("\n❌ Backend setup failed.")
        sys.exit(1)
    
    if not setup_frontend():
        print("\n❌ Frontend setup failed.")
        sys.exit(1)
    
    setup_database()
    
    print("\n🎉 Setup completed successfully!")
    print("\nNext steps:")
    print("1. Set up the database using the commands shown above")
    print("2. Update backend/.env with your database credentials")
    print("3. Start the backend: cd backend && python app.py")
    print("4. Start the frontend: cd frontend && npm start")
    print("5. Visit http://localhost:3000 to access the application")

if __name__ == "__main__":
    main()