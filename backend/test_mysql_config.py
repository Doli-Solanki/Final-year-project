#!/usr/bin/env python3
"""
MySQL Configuration Test Script
Tests MySQL connection pooling configuration without requiring actual MySQL server
"""

import os
from database import DatabaseConfig

def test_mysql_configuration():
    """Test MySQL configuration generation"""
    print("Testing MySQL Configuration...")
    
    # Set up MySQL environment variables
    os.environ['DB_HOST'] = 'localhost'
    os.environ['DB_PORT'] = '3306'
    os.environ['DB_NAME'] = 'complaint_management'
    os.environ['DB_USER'] = 'test_user'
    os.environ['DB_PASSWORD'] = 'test_password'
    
    # Remove DATABASE_URL to force MySQL URI generation
    if 'DATABASE_URL' in os.environ:
        del os.environ['DATABASE_URL']
    
    # Test URI generation
    uri = DatabaseConfig.get_database_uri()
    expected_uri = "mysql+pymysql://test_user:test_password@localhost:3306/complaint_management?charset=utf8mb4"
    
    print(f"Generated URI: {uri}")
    print(f"Expected URI:  {expected_uri}")
    print(f"URI Match: {'✅' if uri == expected_uri else '❌'}")
    
    # Test engine options
    engine_options = DatabaseConfig.get_engine_options()
    print(f"\nEngine Options: {engine_options}")
    
    # Verify connection pooling options
    required_options = ['poolclass', 'pool_size', 'max_overflow', 'pool_pre_ping', 'pool_recycle', 'pool_timeout']
    missing_options = [opt for opt in required_options if opt not in engine_options]
    
    if missing_options:
        print(f"❌ Missing options: {missing_options}")
    else:
        print("✅ All required connection pooling options present")
    
    # Test SQLite fallback
    print("\nTesting SQLite fallback...")
    for var in ['DB_HOST', 'DB_PORT', 'DB_NAME', 'DB_USER']:
        if var in os.environ:
            del os.environ[var]
    
    sqlite_uri = DatabaseConfig.get_database_uri()
    print(f"SQLite URI: {sqlite_uri}")
    print(f"SQLite fallback: {'✅' if sqlite_uri == 'sqlite:///complaint_management.db' else '❌'}")
    
    sqlite_options = DatabaseConfig.get_engine_options()
    print(f"SQLite options: {sqlite_options}")

def test_database_url_override():
    """Test DATABASE_URL environment variable override"""
    print("\nTesting DATABASE_URL override...")
    
    test_url = "postgresql://user:pass@localhost/testdb"
    os.environ['DATABASE_URL'] = test_url
    
    uri = DatabaseConfig.get_database_uri()
    print(f"Override URI: {uri}")
    print(f"Override works: {'✅' if uri == test_url else '❌'}")
    
    # Clean up
    del os.environ['DATABASE_URL']

if __name__ == '__main__':
    print("🔧 MySQL Configuration Test")
    print("=" * 40)
    
    test_mysql_configuration()
    test_database_url_override()
    
    print("\n✅ Configuration tests completed!")