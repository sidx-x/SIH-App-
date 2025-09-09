import { createClient } from "npm:@supabase/supabase-js@2";

// Initialize Supabase client with service role key for admin operations
export const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
);

// Database setup and initialization
export async function initializeDatabase() {
  try {
    console.log('Initializing database schema...');
    
    // Create tables if they don't exist
    await createTables();
    
    // Create default admin user if doesn't exist
    await createDefaultUsers();
    
    console.log('Database initialization completed');
    return { success: true };
  } catch (error) {
    console.error('Database initialization failed:', error);
    return { success: false, error: error.message };
  }
}

async function createTables() {
  // Create users table (for both students and teachers)
  const usersTableSQL = `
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
  `;

  // Create students table (extends users for student-specific data)
  const studentsTableSQL = `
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
  `;

  // Create teachers table
  const teachersTableSQL = `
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
  `;

  // Create subjects table
  const subjectsTableSQL = `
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
  `;

  // Create attendance_records table
  const attendanceTableSQL = `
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
  `;

  // Create attendance_sessions table (for live class sessions)
  const attendanceSessionsSQL = `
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
  `;

  // Create community_events table
  const communityEventsSQL = `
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
  `;

  // Create password_reset_logs table
  const passwordResetLogsSQL = `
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
  `;

  // Execute table creation
  const queries = [
    usersTableSQL,
    studentsTableSQL,
    teachersTableSQL,
    subjectsTableSQL,
    attendanceTableSQL,
    attendanceSessionsSQL,
    communityEventsSQL,
    passwordResetLogsSQL
  ];

  for (const query of queries) {
    const { error } = await supabase.rpc('exec_sql', { sql: query });
    if (error) {
      console.error('Error creating table:', error);
      throw error;
    }
  }

  // Create indexes for better performance
  const indexes = [
    'CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);',
    'CREATE INDEX IF NOT EXISTS idx_students_university_id ON students(university_id);',
    'CREATE INDEX IF NOT EXISTS idx_students_roll_number ON students(roll_number);',
    'CREATE INDEX IF NOT EXISTS idx_teachers_teacher_id ON teachers(teacher_id);',
    'CREATE INDEX IF NOT EXISTS idx_attendance_student_date ON attendance_records(student_id, date);',
    'CREATE INDEX IF NOT EXISTS idx_attendance_subject_date ON attendance_records(subject_id, date);',
    'CREATE INDEX IF NOT EXISTS idx_password_reset_token ON password_reset_logs(reset_token);'
  ];

  for (const indexQuery of indexes) {
    const { error } = await supabase.rpc('exec_sql', { sql: indexQuery });
    if (error) {
      console.warn('Error creating index:', error);
      // Don't throw on index errors, just warn
    }
  }
}

async function createDefaultUsers() {
  // Create default admin teacher
  const { data: existingAdmin, error: adminCheckError } = await supabase
    .from('users')
    .select('id')
    .eq('email', 'admin@university.edu')
    .single();

  if (!existingAdmin && !adminCheckError) {
    // Create admin user
    const { data: adminUser, error: adminUserError } = await supabase
      .from('users')
      .insert({
        email: 'admin@university.edu',
        password_hash: await hashPassword('1234'), // In production, use proper hashing
        user_type: 'teacher',
        name: 'Dr. Admin Teacher',
        phone: '+91 99999 12345'
      })
      .select()
      .single();

    if (adminUser && !adminUserError) {
      // Create teacher record
      await supabase
        .from('teachers')
        .insert({
          user_id: adminUser.id,
          teacher_id: '456789',
          department: 'Computer Science',
          designation: 'Professor & Admin',
          subjects: ['CS301', 'CS302', 'CS303']
        });
    }
  }

  // Create default student
  const { data: existingStudent, error: studentCheckError } = await supabase
    .from('users')
    .select('id')
    .eq('email', 'wadherasiddhant@gmail.com')
    .single();

  if (!existingStudent && !studentCheckError) {
    // Create student user
    const { data: studentUser, error: studentUserError } = await supabase
      .from('users')
      .insert({
        email: 'wadherasiddhant@gmail.com',
        password_hash: await hashPassword('siiddhant'),
        user_type: 'student',
        name: 'Siddhant Wadhera',
        phone: '+91 98765 43210',
        address: 'Student Hostel, University Campus'
      })
      .select()
      .single();

    if (studentUser && !studentUserError) {
      // Create student record
      await supabase
        .from('students')
        .insert({
          user_id: studentUser.id,
          university_id: 's69909',
          roll_number: '0436AL241015',
          course: 'B.Tech CS',
          semester: '5th',
          year: '2024-25',
          parent_name: 'Mr. Prince Wadhera',
          parent_phone: '+91 98765 12345',
          parent_email: 'rajesh.wadhera@email.com'
        });
    }
  }

  // Create default subjects
  const defaultSubjects = [
    { code: 'CS301', name: 'DSA', course: 'B.Tech CS', semester: '5th' },
    { code: 'CS302', name: 'Computer Organisation and Architecture', course: 'B.Tech CS', semester: '5th' },
    { code: 'CS303', name: 'Object Oriented Programming', course: 'B.Tech CS', semester: '5th' },
    { code: 'CS304', name: 'AI', course: 'B.Tech CS', semester: '5th' },
    { code: 'MA301', name: 'Maths', course: 'B.Tech CS', semester: '5th' },
    { code: 'EN301', name: 'Entrepreneurship', course: 'B.Tech CS', semester: '5th' }
  ];

  for (const subject of defaultSubjects) {
    const { data: existingSubject } = await supabase
      .from('subjects')
      .select('id')
      .eq('code', subject.code)
      .single();

    if (!existingSubject) {
      await supabase
        .from('subjects')
        .insert(subject);
    }
  }
}

// Simple password hashing (in production, use bcrypt or similar)
async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hash = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hash))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

// Password verification
export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  const hashedInput = await hashPassword(password);
  return hashedInput === hash;
}

// Generate password hash for new users
export async function generatePasswordHash(password: string): Promise<string> {
  return await hashPassword(password);
}

// Generate secure reset token
export function generateResetToken(): string {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
}

// Helper function to execute raw SQL (for table creation)
export async function execSQL(sql: string) {
  return await supabase.rpc('exec_sql', { sql });
}