import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "npm:@supabase/supabase-js@2";
import { 
  supabase, 
  initializeDatabase, 
  verifyPassword, 
  generatePasswordHash, 
  generateResetToken 
} from './database.tsx';

const app = new Hono();

// Enable CORS and logging
app.use('*', cors());
app.use('*', logger(console.log));

// Initialize database on startup
let dbInitialized = false;
let useKVFallback = false;

async function ensureDatabase() {
  if (!dbInitialized) {
    console.log('Checking database connection...');
    const result = await initializeDatabase();
    if (result.success) {
      dbInitialized = true;
      useKVFallback = false;
      console.log('✅ Database connected successfully - Full database mode enabled');
    } else {
      console.warn('⚠️ Database setup required - Using KV store fallback mode');
      console.warn('Error:', result.error);
      console.warn('Please run the SQL setup script. See SETUP_DATABASE.md for instructions.');
      dbInitialized = true;
      useKVFallback = true;
    }
  }
}

// ------------------ Authentication Endpoints ------------------

// User login endpoint
app.post('/make-server-8be4e2eb/auth/login', async (c) => {
  try {
    await ensureDatabase();
    
    const { email, universityId, teacherId, password, loginMethod } = await c.req.json();
    
    console.log(`Login attempt via ${loginMethod} (DB mode: ${!useKVFallback})`);
    
    let userData = null;
    let userType = null;

    if (useKVFallback) {
      // Use original KV store logic when database is not available
      if (loginMethod === 'teacher' && teacherId === '456789' && password === '1234') {
        userData = {
          id: 'teacher_456789',
          name: 'Dr. Admin Teacher',
          email: 'admin@university.edu',
          teacherId: '456789',
          department: 'Computer Science',
          designation: 'Professor & Admin',
          type: 'teacher'
        };
        userType = 'teacher';
      } else if ((loginMethod === 'email' && email === 'wadherasiddhant@gmail.com' && password === 'siiddhant') ||
                 (loginMethod === 'universityId' && universityId === 's69909' && password === 'siiddhant')) {
        userData = {
          id: 'student_s69909',
          name: 'Siddhant Wadhera',
          email: 'wadherasiddhant@gmail.com',
          universityId: 's69909',
          rollNumber: '0436AL241015',
          course: 'B.Tech CS',
          semester: '5th',
          year: '2024-25',
          type: 'student'
        };
        userType = 'student';
      }
    } else {
      // Use database authentication
      if (loginMethod === 'teacher' && teacherId) {
        // Teacher login
        const { data: teacher, error } = await supabase
          .from('teachers')
          .select(`
            *,
            users (*)
          `)
          .eq('teacher_id', teacherId)
          .eq('users.is_active', true)
          .single();

        if (teacher && !error) {
          const isValidPassword = await verifyPassword(password, teacher.users.password_hash);
          if (isValidPassword) {
            userData = {
              id: teacher.users.id,
              name: teacher.users.name,
              email: teacher.users.email,
              phone: teacher.users.phone,
              teacherId: teacher.teacher_id,
              department: teacher.department,
              designation: teacher.designation,
              type: 'teacher'
            };
            userType = 'teacher';
          }
        }
      } else {
        // Student login (email or university ID)
        let query = supabase
          .from('students')
          .select(`
            *,
            users (*)
          `)
          .eq('users.is_active', true);

        if (loginMethod === 'email' && email) {
          query = query.eq('users.email', email);
        } else if (loginMethod === 'universityId' && universityId) {
          query = query.eq('university_id', universityId);
        } else {
          return c.json({ error: 'Invalid login method or missing credentials' }, 400);
        }

        const { data: student, error } = await query.single();

        if (student && !error) {
          const isValidPassword = await verifyPassword(password, student.users.password_hash);
          if (isValidPassword) {
            userData = {
              id: student.users.id,
              name: student.users.name,
              email: student.users.email,
              phone: student.users.phone,
              universityId: student.university_id,
              rollNumber: student.roll_number,
              course: student.course,
              semester: student.semester,
              year: student.year,
              parentName: student.parent_name,
              parentPhone: student.parent_phone,
              parentEmail: student.parent_email,
              type: 'student'
            };
            userType = 'student';
          }
        }
      }
    }

    if (!userData) {
      return c.json({ error: 'Invalid credentials' }, 401);
    }

    // Generate session token
    const sessionToken = `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    // Store session data
    const sessionData = {
      userId: userData.id,
      userType,
      loginMethod,
      expiresAt: expiresAt.toISOString(),
      createdAt: new Date().toISOString()
    };

    // Use KV store for sessions
    const kv = await import('./kv_store.tsx');
    await kv.set(`session_${sessionToken}`, sessionData);

    console.log(`Successful login for ${userType}: ${userData.name}`);

    return c.json({
      success: true,
      user: userData,
      sessionToken,
      expiresAt: expiresAt.toISOString(),
      message: 'Login successful',
      databaseMode: !useKVFallback
    });

  } catch (error) {
    console.error(`Login error: ${error}`);
    return c.json({ error: 'Login failed', details: error.message }, 500);
  }
});

// Forgot Password - Request Reset
app.post('/make-server-8be4e2eb/auth/forgot-password', async (c) => {
  try {
    await ensureDatabase();
    
    const { email } = await c.req.json();
    
    if (!email) {
      return c.json({ error: 'Email is required' }, 400);
    }

    if (useKVFallback) {
      // KV fallback mode - simulate forgot password
      const validEmails = ['wadherasiddhant@gmail.com', 'admin@university.edu'];
      const isValidEmail = validEmails.includes(email);
      
      if (isValidEmail) {
        const resetToken = generateResetToken();
        const kv = await import('./kv_store.tsx');
        await kv.set(`reset_token_${resetToken}`, {
          email,
          expiresAt: new Date(Date.now() + 60 * 60 * 1000).toISOString()
        });
        
        return c.json({
          success: true,
          message: 'Password reset link has been sent to your email.',
          resetToken: resetToken // For demo
        });
      }
      
      return c.json({ 
        success: true, 
        message: 'If an account with this email exists, a reset link has been sent.' 
      });
    }

    // Database mode
    const { data: user, error } = await supabase
      .from('users')
      .select('id, email, name, user_type')
      .eq('email', email)
      .eq('is_active', true)
      .single();

    if (!user || error) {
      return c.json({ 
        success: true, 
        message: 'If an account with this email exists, a reset link has been sent.' 
      });
    }

    const resetToken = generateResetToken();
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    const { error: updateError } = await supabase
      .from('users')
      .update({
        reset_token: resetToken,
        reset_token_expires: expiresAt.toISOString()
      })
      .eq('id', user.id);

    if (updateError) {
      console.error('Error setting reset token:', updateError);
      return c.json({ error: 'Failed to process reset request' }, 500);
    }

    await supabase
      .from('password_reset_logs')
      .insert({
        user_id: user.id,
        reset_token: resetToken,
        ip_address: c.req.header('CF-Connecting-IP') || '0.0.0.0',
        user_agent: c.req.header('User-Agent') || 'unknown',
        expires_at: expiresAt.toISOString()
      });

    console.log(`Password reset requested for ${email}, token: ${resetToken}`);
    await new Promise(resolve => setTimeout(resolve, 1000));

    return c.json({
      success: true,
      message: 'Password reset link has been sent to your email.',
      resetToken: resetToken // For demo
    });

  } catch (error) {
    console.error(`Forgot password error: ${error}`);
    return c.json({ error: 'Failed to process reset request', details: error.message }, 500);
  }
});

// Reset Password - Verify Token and Update Password
app.post('/make-server-8be4e2eb/auth/reset-password', async (c) => {
  try {
    await ensureDatabase();
    
    const { token, newPassword } = await c.req.json();
    
    if (!token || !newPassword) {
      return c.json({ error: 'Token and new password are required' }, 400);
    }

    if (newPassword.length < 6) {
      return c.json({ error: 'Password must be at least 6 characters long' }, 400);
    }

    if (useKVFallback) {
      // KV fallback mode
      const kv = await import('./kv_store.tsx');
      const tokenData = await kv.get(`reset_token_${token}`);
      
      if (!tokenData) {
        return c.json({ error: 'Invalid or expired reset token' }, 400);
      }
      
      const now = new Date();
      const expiresAt = new Date(tokenData.expiresAt);
      
      if (now > expiresAt) {
        await kv.del(`reset_token_${token}`);
        return c.json({ error: 'Reset token has expired' }, 400);
      }
      
      // In KV mode, we just simulate success
      await kv.del(`reset_token_${token}`);
      
      return c.json({
        success: true,
        message: 'Password has been reset successfully. You can now login with your new password.'
      });
    }

    // Database mode
    const { data: user, error } = await supabase
      .from('users')
      .select('id, email, name, reset_token_expires')
      .eq('reset_token', token)
      .eq('is_active', true)
      .single();

    if (!user || error) {
      return c.json({ error: 'Invalid or expired reset token' }, 400);
    }

    const now = new Date();
    const expiresAt = new Date(user.reset_token_expires);
    
    if (now > expiresAt) {
      return c.json({ error: 'Reset token has expired' }, 400);
    }

    const newPasswordHash = await generatePasswordHash(newPassword);

    const { error: updateError } = await supabase
      .from('users')
      .update({
        password_hash: newPasswordHash,
        reset_token: null,
        reset_token_expires: null,
        updated_at: new Date().toISOString()
      })
      .eq('id', user.id);

    if (updateError) {
      console.error('Error updating password:', updateError);
      return c.json({ error: 'Failed to update password' }, 500);
    }

    await supabase
      .from('password_reset_logs')
      .update({
        status: 'used',
        used_at: new Date().toISOString()
      })
      .eq('reset_token', token);

    console.log(`Password reset successful for user: ${user.email}`);

    return c.json({
      success: true,
      message: 'Password has been reset successfully. You can now login with your new password.'
    });

  } catch (error) {
    console.error(`Reset password error: ${error}`);
    return c.json({ error: 'Failed to reset password', details: error.message }, 500);
  }
});

// Change Password (for authenticated users)
app.post('/make-server-8be4e2eb/auth/change-password', async (c) => {
  try {
    const sessionToken = c.req.header('X-Session-Token');
    
    if (!sessionToken) {
      return c.json({ error: 'Unauthorized - No session token' }, 401);
    }

    const kv = await import('./kv_store.tsx');
    const session = await kv.get(`session_${sessionToken}`);
    
    if (!session) {
      return c.json({ error: 'Invalid or expired session' }, 401);
    }

    const { currentPassword, newPassword } = await c.req.json();
    
    if (!currentPassword || !newPassword) {
      return c.json({ error: 'Current password and new password are required' }, 400);
    }

    if (newPassword.length < 6) {
      return c.json({ error: 'New password must be at least 6 characters long' }, 400);
    }

    // Get user's current password hash
    const { data: user, error } = await supabase
      .from('users')
      .select('password_hash')
      .eq('id', session.userId)
      .single();

    if (!user || error) {
      return c.json({ error: 'User not found' }, 404);
    }

    // Verify current password
    const isCurrentPasswordValid = await verifyPassword(currentPassword, user.password_hash);
    
    if (!isCurrentPasswordValid) {
      return c.json({ error: 'Current password is incorrect' }, 400);
    }

    // Generate new password hash
    const newPasswordHash = await generatePasswordHash(newPassword);

    // Update password
    const { error: updateError } = await supabase
      .from('users')
      .update({
        password_hash: newPasswordHash,
        updated_at: new Date().toISOString()
      })
      .eq('id', session.userId);

    if (updateError) {
      console.error('Error changing password:', updateError);
      return c.json({ error: 'Failed to change password' }, 500);
    }

    console.log(`Password changed successfully for user: ${session.userId}`);

    return c.json({
      success: true,
      message: 'Password changed successfully'
    });

  } catch (error) {
    console.error(`Change password error: ${error}`);
    return c.json({ error: 'Failed to change password', details: error.message }, 500);
  }
});

// ------------------ Student Management Endpoints ------------------

// Get all students (for admin)
app.get('/make-server-8be4e2eb/admin/students', async (c) => {
  try {
    const sessionToken = c.req.header('X-Session-Token');
    
    if (!sessionToken) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const kv = await import('./kv_store.tsx');
    const session = await kv.get(`session_${sessionToken}`);
    
    if (!session || session.userType !== 'teacher') {
      return c.json({ error: 'Unauthorized - Admin access required' }, 403);
    }

    const { data: students, error } = await supabase
      .from('students')
      .select(`
        *,
        users (id, name, email, phone, is_active, created_at)
      `)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching students:', error);
      return c.json({ error: 'Failed to fetch students' }, 500);
    }

    return c.json({
      success: true,
      students: students.map(student => ({
        id: student.id,
        name: student.users.name,
        email: student.users.email,
        phone: student.users.phone,
        universityId: student.university_id,
        rollNumber: student.roll_number,
        course: student.course,
        semester: student.semester,
        year: student.year,
        parentName: student.parent_name,
        parentPhone: student.parent_phone,
        parentEmail: student.parent_email,
        isActive: student.users.is_active,
        createdAt: student.users.created_at
      }))
    });

  } catch (error) {
    console.error(`Error fetching students: ${error}`);
    return c.json({ error: 'Failed to fetch students', details: error.message }, 500);
  }
});

// Add new student (for admin)
app.post('/make-server-8be4e2eb/admin/students', async (c) => {
  try {
    const sessionToken = c.req.header('X-Session-Token');
    
    if (!sessionToken) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const kv = await import('./kv_store.tsx');
    const session = await kv.get(`session_${sessionToken}`);
    
    if (!session || session.userType !== 'teacher') {
      return c.json({ error: 'Unauthorized - Admin access required' }, 403);
    }

    const {
      name,
      email,
      course,
      semester,
      phone,
      address,
      parentName,
      parentPhone,
      parentEmail
    } = await c.req.json();

    if (!name || !email || !course || !semester) {
      return c.json({ error: 'Name, email, course, and semester are required' }, 400);
    }

    // Generate credentials
    const rollNumber = `0436AL${new Date().getFullYear()}${String(Math.floor(Math.random() * 900) + 100)}`;
    const universityId = `s${Math.floor(Math.random() * 90000) + 10000}`;
    const defaultPassword = Math.random().toString(36).slice(-8);

    // Check if email already exists
    const { data: existingUser } = await supabase
      .from('users')
      .select('id')
      .eq('email', email)
      .single();

    if (existingUser) {
      return c.json({ error: 'User with this email already exists' }, 400);
    }

    // Create user first
    const { data: newUser, error: userError } = await supabase
      .from('users')
      .insert({
        email,
        password_hash: await generatePasswordHash(defaultPassword),
        user_type: 'student',
        name,
        phone: phone || null,
        address: address || null
      })
      .select()
      .single();

    if (userError) {
      console.error('Error creating user:', userError);
      return c.json({ error: 'Failed to create user account' }, 500);
    }

    // Create student record
    const { data: newStudent, error: studentError } = await supabase
      .from('students')
      .insert({
        user_id: newUser.id,
        university_id: universityId,
        roll_number: rollNumber,
        course,
        semester,
        year: '2024-25',
        parent_name: parentName || null,
        parent_phone: parentPhone || null,
        parent_email: parentEmail || null
      })
      .select()
      .single();

    if (studentError) {
      console.error('Error creating student:', studentError);
      // Clean up user if student creation fails
      await supabase.from('users').delete().eq('id', newUser.id);
      return c.json({ error: 'Failed to create student record' }, 500);
    }

    console.log(`Student created successfully: ${name} (${universityId})`);

    return c.json({
      success: true,
      student: {
        id: newStudent.id,
        name,
        email,
        universityId,
        rollNumber,
        course,
        semester,
        defaultPassword
      },
      credentials: {
        universityId,
        password: defaultPassword
      },
      message: 'Student added successfully'
    });

  } catch (error) {
    console.error(`Error adding student: ${error}`);
    return c.json({ error: 'Failed to add student', details: error.message }, 500);
  }
});

// Mark attendance endpoint
app.post('/make-server-8be4e2eb/attendance/mark', async (c) => {
  try {
    const sessionToken = c.req.header('X-Session-Token');
    
    if (!sessionToken) {
      return c.json({ error: 'Unauthorized - No session token' }, 401);
    }

    const kv = await import('./kv_store.tsx');
    const session = await kv.get(`session_${sessionToken}`);
    
    if (!session) {
      return c.json({ error: 'Invalid or expired session' }, 401);
    }

    const {
      subjectCode,
      subjectName,
      verificationMethod,
      biometricConfirmed,
      locationData
    } = await c.req.json();

    // Get subject ID
    const { data: subject, error: subjectError } = await supabase
      .from('subjects')
      .select('id')
      .eq('code', subjectCode)
      .single();

    if (!subject || subjectError) {
      return c.json({ error: 'Subject not found' }, 404);
    }

    // Get student ID
    const { data: student, error: studentError } = await supabase
      .from('students')
      .select('id')
      .eq('user_id', session.userId)
      .single();

    if (!student || studentError) {
      return c.json({ error: 'Student not found' }, 404);
    }

    // Check if attendance already marked for today
    const today = new Date().toISOString().split('T')[0];
    const { data: existingAttendance } = await supabase
      .from('attendance_records')
      .select('id')
      .eq('student_id', student.id)
      .eq('subject_id', subject.id)
      .eq('date', today)
      .single();

    if (existingAttendance) {
      return c.json({ error: 'Attendance already marked for today' }, 400);
    }

    // Create attendance record
    const { data: attendanceRecord, error: attendanceError } = await supabase
      .from('attendance_records')
      .insert({
        student_id: student.id,
        subject_id: subject.id,
        date: today,
        time: new Date().toTimeString().split(' ')[0],
        status: 'present',
        verification_method: verificationMethod || 'manual',
        biometric_verified: biometricConfirmed || false,
        location_data: locationData || null,
        ip_address: c.req.header('CF-Connecting-IP') || '0.0.0.0',
        device_info: c.req.header('User-Agent') || 'unknown'
      })
      .select()
      .single();

    if (attendanceError) {
      console.error('Error marking attendance:', attendanceError);
      return c.json({ error: 'Failed to mark attendance' }, 500);
    }

    console.log(`Attendance marked for student ${session.userId} in subject ${subjectCode}`);

    return c.json({
      success: true,
      attendanceRecord,
      message: 'Attendance marked successfully'
    });

  } catch (error) {
    console.error(`Attendance marking error: ${error}`);
    return c.json({ error: 'Failed to mark attendance', details: error.message }, 500);
  }
});

// Get attendance history
app.get('/make-server-8be4e2eb/attendance/history', async (c) => {
  try {
    const sessionToken = c.req.header('X-Session-Token');
    
    if (!sessionToken) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const kv = await import('./kv_store.tsx');
    const session = await kv.get(`session_${sessionToken}`);
    
    if (!session) {
      return c.json({ error: 'Invalid or expired session' }, 401);
    }

    // Get student record
    const { data: student, error: studentError } = await supabase
      .from('students')
      .select('id')
      .eq('user_id', session.userId)
      .single();

    if (!student || studentError) {
      return c.json({ error: 'Student not found' }, 404);
    }

    // Get attendance records with subject details
    const { data: attendanceRecords, error } = await supabase
      .from('attendance_records')
      .select(`
        *,
        subjects (code, name)
      `)
      .eq('student_id', student.id)
      .order('date', { ascending: false })
      .limit(100);

    if (error) {
      console.error('Error fetching attendance:', error);
      return c.json({ error: 'Failed to fetch attendance history' }, 500);
    }

    // Calculate subject-wise statistics
    const subjectStats = {};
    attendanceRecords?.forEach(record => {
      const subjectCode = record.subjects.code;
      if (!subjectStats[subjectCode]) {
        subjectStats[subjectCode] = {
          subjectName: record.subjects.name,
          total: 0,
          present: 0,
          absent: 0,
          percentage: 0
        };
      }
      subjectStats[subjectCode].total++;
      if (record.status === 'present') {
        subjectStats[subjectCode].present++;
      } else {
        subjectStats[subjectCode].absent++;
      }
      subjectStats[subjectCode].percentage = 
        (subjectStats[subjectCode].present / subjectStats[subjectCode].total) * 100;
    });

    return c.json({
      success: true,
      attendanceRecords: attendanceRecords || [],
      subjectStats,
      totalRecords: attendanceRecords?.length || 0
    });

  } catch (error) {
    console.error(`Error fetching attendance history: ${error}`);
    return c.json({ error: 'Failed to fetch attendance history', details: error.message }, 500);
  }
});

// Database setup endpoint (one-time setup)
app.post('/make-server-8be4e2eb/setup/database', async (c) => {
  try {
    console.log('Starting automatic database setup...');
    
    // Instead of raw SQL, we'll create the default data and let the user run the SQL manually
    // First check if tables exist by trying to query them
    const { error: testError } = await supabase
      .from('users')
      .select('id')
      .limit(1);
    
    if (testError && testError.message.includes('schema cache')) {
      // Tables don't exist, inform user to run SQL manually
      return c.json({ 
        error: 'Database tables need to be created first',
        details: 'Please run the SQL setup script manually in your Supabase dashboard',
        instructions: [
          '1. Go to your Supabase Dashboard > SQL Editor',
          '2. Copy the contents of /supabase/functions/server/sql-setup.sql',
          '3. Paste and run the script',
          '4. Then try this setup again'
        ],
        sqlRequired: true
      }, 400);
    }
    
    console.log('Tables exist, creating default data...');
    
    // Tables exist, so create default data
    await createDefaultData();
    
    // Reset our database flags
    dbInitialized = false;
    useKVFallback = false;
    
    // Re-initialize to pick up the new data
    const initResult = await initializeDatabase();
    
    console.log('Database setup completed successfully!');
    
    return c.json({
      success: true,
      message: 'Database setup completed successfully',
      tablesVerified: true,
      defaultDataCreated: true,
      mode: 'Full PostgreSQL Database'
    });
    
  } catch (error) {
    console.error('Database setup failed:', error);
    return c.json({ 
      error: 'Database setup failed', 
      details: error.message,
      instructions: 'Please run the SQL setup manually in Supabase dashboard. See SETUP_DATABASE.md'
    }, 500);
  }
});

async function createDefaultData() {
  try {
    // Default admin teacher (password: 1234)
    const adminPasswordHash = await generatePasswordHash('1234');
    const { data: adminUser, error: adminError } = await supabase
      .from('users')
      .upsert({
        email: 'admin@university.edu',
        password_hash: adminPasswordHash,
        user_type: 'teacher',
        name: 'Dr. Admin Teacher',
        phone: '+91 99999 12345'
      }, { 
        onConflict: 'email',
        ignoreDuplicates: false 
      })
      .select()
      .single();

    if (adminUser && !adminError) {
      await supabase
        .from('teachers')
        .upsert({
          user_id: adminUser.id,
          teacher_id: '456789',
          department: 'Computer Science',
          designation: 'Professor & Admin',
          subjects: ['CS301', 'CS302', 'CS303']
        }, { 
          onConflict: 'teacher_id',
          ignoreDuplicates: false 
        });
    }

    // Default student (password: siiddhant)
    const studentPasswordHash = await generatePasswordHash('siiddhant');
    const { data: studentUser, error: studentError } = await supabase
      .from('users')
      .upsert({
        email: 'wadherasiddhant@gmail.com',
        password_hash: studentPasswordHash,
        user_type: 'student',
        name: 'Siddhant Wadhera',
        phone: '+91 98765 43210',
        address: 'Student Hostel, University Campus'
      }, { 
        onConflict: 'email',
        ignoreDuplicates: false 
      })
      .select()
      .single();

    if (studentUser && !studentError) {
      await supabase
        .from('students')
        .upsert({
          user_id: studentUser.id,
          university_id: 's69909',
          roll_number: '0436AL241015',
          course: 'B.Tech CS',
          semester: '5th',
          year: '2024-25',
          parent_name: 'Mr. Prince Wadhera',
          parent_phone: '+91 98765 12345',
          parent_email: 'rajesh.wadhera@email.com'
        }, { 
          onConflict: 'university_id',
          ignoreDuplicates: false 
        });
    }

    // Insert default subjects
    const defaultSubjects = [
      { code: 'CS301', name: 'DSA', course: 'B.Tech CS', semester: '5th' },
      { code: 'CS302', name: 'Computer Organisation and Architecture', course: 'B.Tech CS', semester: '5th' },
      { code: 'CS303', name: 'Object Oriented Programming', course: 'B.Tech CS', semester: '5th' },
      { code: 'CS304', name: 'AI', course: 'B.Tech CS', semester: '5th' },
      { code: 'MA301', name: 'Maths', course: 'B.Tech CS', semester: '5th' },
      { code: 'EN301', name: 'Entrepreneurship', course: 'B.Tech CS', semester: '5th' }
    ];

    for (const subject of defaultSubjects) {
      await supabase
        .from('subjects')
        .upsert(subject, { 
          onConflict: 'code',
          ignoreDuplicates: true 
        });
    }

    console.log('Default data created successfully');
  } catch (error) {
    console.error('Error creating default data:', error);
    throw error;
  }
}

// Health check endpoint
app.get('/make-server-8be4e2eb/health', (c) => {
  return c.json({ 
    status: 'healthy', 
    timestamp: new Date().toISOString(),
    service: 'Attendance App Backend',
    database: dbInitialized ? (useKVFallback ? 'kv-fallback' : 'postgresql') : 'initializing',
    mode: useKVFallback ? 'KV Store Fallback' : 'Full Database Mode',
    setup_required: useKVFallback,
    setup_instructions: useKVFallback ? 'Run SQL setup script in Supabase dashboard or call POST /setup/database' : null,
    auto_setup_available: true
  });
});

// Default route
app.get('/make-server-8be4e2eb/', (c) => {
  return c.json({ 
    message: 'University Attendance System API with Supabase',
    version: '2.0.0',
    mode: useKVFallback ? 'KV Store Fallback' : 'Full PostgreSQL Database',
    setup: useKVFallback ? 'Please run the SQL setup script to enable full database features' : 'Database fully configured',
    endpoints: [
      'POST /auth/login',
      'POST /auth/forgot-password',
      'POST /auth/reset-password',
      'POST /auth/change-password',
      'GET /admin/students',
      'POST /admin/students',
      'POST /attendance/mark',
      'GET /attendance/history',
      'GET /health'
    ],
    database: dbInitialized ? (useKVFallback ? 'kv-fallback' : 'postgresql') : 'initializing'
  });
});

Deno.serve(app.fetch);