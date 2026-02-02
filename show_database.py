#!/usr/bin/env python3
"""
Database Viewer Script for Smart Complaint Management System
Use this script to display database contents for presentation
"""

import sqlite3
import pandas as pd
from tabulate import tabulate
import os

def connect_to_database():
    """Connect to the SQLite database"""
    db_path = os.path.join('backend', 'instance', 'complaint_management.db')
    if not os.path.exists(db_path):
        print(f"❌ Database not found at: {db_path}")
        print("Make sure your backend server has been run at least once to create the database.")
        return None
    
    try:
        conn = sqlite3.connect(db_path)
        print(f"✅ Connected to database: {db_path}")
        return conn
    except Exception as e:
        print(f"❌ Error connecting to database: {e}")
        return None

def show_database_schema(conn):
    """Display database schema information"""
    print("\n" + "="*60)
    print("📋 DATABASE SCHEMA")
    print("="*60)
    
    # Get all tables
    cursor = conn.cursor()
    cursor.execute("SELECT name FROM sqlite_master WHERE type='table';")
    tables = cursor.fetchall()
    
    for table in tables:
        table_name = table[0]
        print(f"\n🗂️  Table: {table_name.upper()}")
        print("-" * 40)
        
        # Get table info
        cursor.execute(f"PRAGMA table_info({table_name});")
        columns = cursor.fetchall()
        
        headers = ["Column", "Type", "Not Null", "Default", "Primary Key"]
        table_data = []
        
        for col in columns:
            table_data.append([
                col[1],  # column name
                col[2],  # data type
                "Yes" if col[3] else "No",  # not null
                col[4] if col[4] else "None",  # default value
                "Yes" if col[5] else "No"   # primary key
            ])
        
        print(tabulate(table_data, headers=headers, tablefmt="grid"))

def show_table_data(conn, table_name, limit=10):
    """Display data from a specific table"""
    print(f"\n📊 DATA FROM {table_name.upper()} TABLE (Last {limit} records)")
    print("-" * 60)
    
    try:
        # Get column names
        cursor = conn.cursor()
        cursor.execute(f"PRAGMA table_info({table_name});")
        columns = [col[1] for col in cursor.fetchall()]
        
        # Get data
        query = f"SELECT * FROM {table_name} ORDER BY id DESC LIMIT {limit};"
        cursor.execute(query)
        rows = cursor.fetchall()
        
        if rows:
            print(tabulate(rows, headers=columns, tablefmt="grid"))
        else:
            print(f"No data found in {table_name} table.")
            
    except Exception as e:
        print(f"Error reading {table_name}: {e}")

def show_database_statistics(conn):
    """Display database statistics"""
    print("\n" + "="*60)
    print("📈 DATABASE STATISTICS")
    print("="*60)
    
    cursor = conn.cursor()
    
    # Count records in each table
    tables = ['users', 'complaints', 'audit_logs']
    
    for table in tables:
        try:
            cursor.execute(f"SELECT COUNT(*) FROM {table};")
            count = cursor.fetchone()[0]
            print(f"📋 {table.capitalize()}: {count} records")
        except:
            print(f"📋 {table.capitalize()}: Table not found")
    
    # Complaint statistics
    try:
        print("\n🎯 COMPLAINT BREAKDOWN:")
        
        # By status
        cursor.execute("""
            SELECT status, COUNT(*) as count 
            FROM complaints 
            GROUP BY status 
            ORDER BY count DESC;
        """)
        status_data = cursor.fetchall()
        
        if status_data:
            print("\nBy Status:")
            for status, count in status_data:
                print(f"  • {status.capitalize()}: {count}")
        
        # By category
        cursor.execute("""
            SELECT category, COUNT(*) as count 
            FROM complaints 
            GROUP BY category 
            ORDER BY count DESC;
        """)
        category_data = cursor.fetchall()
        
        if category_data:
            print("\nBy Category:")
            for category, count in category_data:
                print(f"  • {category.capitalize()}: {count}")
                
    except Exception as e:
        print(f"Error getting complaint statistics: {e}")

def show_user_roles(conn):
    """Display user role distribution"""
    print("\n👥 USER ROLES:")
    cursor = conn.cursor()
    
    try:
        cursor.execute("""
            SELECT role, COUNT(*) as count 
            FROM users 
            GROUP BY role 
            ORDER BY count DESC;
        """)
        role_data = cursor.fetchall()
        
        for role, count in role_data:
            print(f"  • {role.capitalize()}: {count} users")
            
    except Exception as e:
        print(f"Error getting user roles: {e}")

def main():
    """Main function to display database information"""
    print("🎯 Smart Complaint Management System - Database Viewer")
    print("=" * 60)
    
    # Connect to database
    conn = connect_to_database()
    if not conn:
        return
    
    try:
        # Show schema
        show_database_schema(conn)
        
        # Show statistics
        show_database_statistics(conn)
        show_user_roles(conn)
        
        # Show sample data from each table
        tables = ['users', 'complaints', 'audit_logs']
        
        for table in tables:
            try:
                show_table_data(conn, table, limit=5)
            except Exception as e:
                print(f"Could not display {table} data: {e}")
        
        print("\n" + "="*60)
        print("✅ Database display complete!")
        print("="*60)
        
    except Exception as e:
        print(f"Error displaying database: {e}")
    
    finally:
        conn.close()

if __name__ == "__main__":
    main()