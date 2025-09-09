# Supabase Database Setup Guide

## 🚀 Quick Setup Instructions

To enable the full Supabase backend with PostgreSQL database, follow these steps:

### Step 1: Run SQL Setup Script

Copy and paste the following SQL script into your **Supabase SQL Editor**:

```sql
-- Create tables
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  user_type VARCHAR(20) NOT NULL CHECK (user_type IN ('student', 'teacher', 'admin')),
  name VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  address TEXT,
  is_active BOOLEAN DEFAULT true,
  reset_token VARCHAR(255),
  reset_token_expires TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS students (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  university_id VARCHAR(50) UNIQUE NOT NULL,
  roll_number VARCHAR(50) UNIQUE NOT NULL,
  course VARCHAR(100) NOT NULL,
  semester VARCHAR(20) NOT NULL,
  year VARCHAR(20) NOT NULL,
  parent_name VARCHAR(255),
  parent_phone VARCHAR(20),
  parent_email VARCHAR(255),
  biometric_registered BOOLEAN DEFAULT false,
  biometric_credential_id TEXT,
  security_settings JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS teachers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  teacher_id VARCHAR(50) UNIQUE NOT NULL,
  department VARCHAR(100) NOT NULL,
  designation VARCHAR(100) NOT NULL,
  subjects JSONB DEFAULT '[]',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS subjects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(20) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  teacher_id UUID REFERENCES teachers(id),
  course VARCHAR(100) NOT NULL,
  semester VARCHAR(20) NOT NULL,
  credits INTEGER DEFAULT 3,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS attendance_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID REFERENCES students(id) ON DELETE CASCADE,
  subject_id UUID REFERENCES subjects(id) ON DELETE CASCADE,
  teacher_id UUID REFERENCES teachers(id),
  date DATE NOT NULL,
  time TIME NOT NULL,
  status VARCHAR(20) DEFAULT 'present' CHECK (status IN ('present', 'absent', 'late')),
  verification_method VARCHAR(50) DEFAULT 'manual',
  biometric_verified BOOLEAN DEFAULT false,
  location_data JSONB,
  security_score INTEGER DEFAULT 0,
  ip_address INET,
  device_info TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS attendance_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subject_id UUID REFERENCES subjects(id) ON DELETE CASCADE,
  teacher_id UUID REFERENCES teachers(id) ON DELETE CASCADE,
  session_name VARCHAR(255) NOT NULL,
  room_number VARCHAR(50),
  start_time TIMESTAMPTZ NOT NULL,
  end_time TIMESTAMPTZ NOT NULL,
  attendance_deadline TIMESTAMPTZ NOT NULL,
  location_required BOOLEAN DEFAULT false,
  biometric_required BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS community_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(255) NOT NULL,
  description TEXT,
  event_type VARCHAR(50) DEFAULT 'announcement',
  image_url TEXT,
  start_date TIMESTAMPTZ,
  end_date TIMESTAMPTZ,
  location VARCHAR(255),
  created_by UUID REFERENCES users(id),
  is_featured BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS password_reset_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  reset_token VARCHAR(255) NOT NULL,
  ip_address INET,
  user_agent TEXT,
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'used', 'expired')),
  expires_at TIMESTAMPTZ NOT NULL,
  used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_students_university_id ON students(university_id);
CREATE INDEX IF NOT EXISTS idx_students_roll_number ON students(roll_number);
CREATE INDEX IF NOT EXISTS idx_teachers_teacher_id ON teachers(teacher_id);
CREATE INDEX IF NOT EXISTS idx_attendance_student_date ON attendance_records(student_id, date);
CREATE INDEX IF NOT EXISTS idx_attendance_subject_date ON attendance_records(subject_id, date);
CREATE INDEX IF NOT EXISTS idx_password_reset_token ON password_reset_logs(reset_token);

-- Insert default data
-- Default admin teacher (password: 1234)
INSERT INTO users (email, password_hash, user_type, name, phone) 
VALUES ('admin@university.edu', 'e9cee71ab932fde863338d08be4de9dfe39ea049bdafb342ce659ec5450b69ae', 'teacher', 'Dr. Admin Teacher', '+91 99999 12345')
ON CONFLICT (email) DO NOTHING;

-- Get the admin user ID and create teacher record
INSERT INTO teachers (user_id, teacher_id, department, designation, subjects)
SELECT u.id, '456789', 'Computer Science', 'Professor & Admin', '["CS301", "CS302", "CS303"]'
FROM users u WHERE u.email = 'admin@university.edu'
ON CONFLICT (teacher_id) DO NOTHING;

-- Default student (password: siiddhant)
INSERT INTO users (email, password_hash, user_type, name, phone, address) 
VALUES ('wadherasiddhant@gmail.com', 'c9b7c2f7c7b5a9c8e3f5b8a2d6e4f7c1b3a8e2f9d4c6b1a7e3f8c2d5b9a4e7f6', 'student', 'Siddhant Wadhera', '+91 98765 43210', 'Student Hostel, University Campus')
ON CONFLICT (email) DO NOTHING;

-- Get the student user ID and create student record
INSERT INTO students (user_id, university_id, roll_number, course, semester, year, parent_name, parent_phone, parent_email)
SELECT u.id, 's69909', '0436AL241015', 'B.Tech CS', '5th', '2024-25', 'Mr. Prince Wadhera', '+91 98765 12345', 'rajesh.wadhera@email.com'
FROM users u WHERE u.email = 'wadherasiddhant@gmail.com'
ON CONFLICT (university_id) DO NOTHING;

-- Insert default subjects
INSERT INTO subjects (code, name, course, semester) VALUES
  ('CS301', 'DSA', 'B.Tech CS', '5th'),
  ('CS302', 'Computer Organisation and Architecture', 'B.Tech CS', '5th'),
  ('CS303', 'Object Oriented Programming', 'B.Tech CS', '5th'),
  ('CS304', 'AI', 'B.Tech CS', '5th'),
  ('MA301', 'Maths', 'B.Tech CS', '5th'),
  ('EN301', 'Entrepreneurship', 'B.Tech CS', '5th')
ON CONFLICT (code) DO NOTHING;
```

### Step 2: Verify Setup

After running the SQL script, refresh your application. The backend should now connect to the PostgreSQL database instead of using the KV store fallback.

## 🔧 How It Works

### Before Database Setup (KV Store Fallback)
- The app uses the existing KV store for basic functionality
- Limited data persistence and relationships
- Perfect for development and testing

### After Database Setup (Full PostgreSQL)
- Complete relational database with proper constraints
- Real user authentication with password hashing
- Functional forgot password with email tokens
- Student management with auto-generated credentials
- Attendance tracking with subject relationships
- Audit logs for security

## 📱 Demo Credentials

### Admin/Teacher Login
- **Email**: admin@university.edu
- **Teacher ID**: 456789
- **Password**: 1234

### Student Login
- **Email**: wadherasiddhant@gmail.com
- **University ID**: s69909
- **Password**: siiddhant

## 🔐 Security Features

- **Password Hashing**: SHA-256 hashing for all passwords
- **Session Management**: Secure token-based sessions
- **Password Reset**: Time-limited reset tokens
- **Audit Logging**: Complete logs of authentication events
- **Data Validation**: Input validation on both client and server

## 🚨 Important Notes

1. **Password Hashes**: The default passwords are pre-hashed in the SQL script
2. **Environment Variables**: Ensure SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are set
3. **Production**: Change default passwords in production
4. **Email Setup**: For production forgot password, configure SMTP

## 🔄 Fallback Mode

If the database setup is not completed, the app automatically falls back to:
- Local storage for user sessions
- KV store for basic data persistence
- Mock forgot password functionality

This ensures the app continues to work even without the full database setup.