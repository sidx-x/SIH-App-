import { createClient } from "npm:@supabase/supabase-js@2";

// Initialize Supabase client with service role key for admin operations
export const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
);

// Database setup and initialization
export async function initializeDatabase() {
  try {
    console.log('Checking database setup...');
    
    // Test if database tables exist by trying to query users table
    const { error: testError } = await supabase
      .from('users')
      .select('id')
      .limit(1);
    
    if (testError) {
      console.log('Database tables not found.');
      console.log('='.repeat(50));
      console.log('DATABASE SETUP REQUIRED');
      console.log('='.repeat(50));
      console.log('Please run the SQL setup script to create the database tables:');
      console.log('1. Go to your Supabase Dashboard > SQL Editor');
      console.log('2. Copy and run the contents of /supabase/functions/server/sql-setup.sql');
      console.log('3. Or see SETUP_DATABASE.md for detailed instructions');
      console.log('='.repeat(50));
      console.log('The app will continue to work using KV store fallback until database is set up.');
      console.log('');
      
      return { success: false, error: 'Database tables not created. Using KV store fallback. See SETUP_DATABASE.md for setup instructions.' };
    }
    
    // If we get here, tables exist, so create default users
    await createDefaultUsers();
    
    console.log('Database initialization completed');
    return { success: true };
  } catch (error) {
    console.error('Database initialization failed:', error);
    return { success: false, error: error.message };
  }
}

// Note: Tables should be created manually using the SQL setup script
// See SETUP_DATABASE.md for instructions

async function createDefaultUsers() {
  try {
    // Check if tables exist by trying to query them
    const { error: usersTableError } = await supabase
      .from('users')
      .select('id')
      .limit(1);

    if (usersTableError) {
      console.log('Database tables not yet created. Please run the SQL setup script manually.');
      return;
    }

    // Create default admin teacher
    const { data: existingAdmin, error: adminCheckError } = await supabase
      .from('users')
      .select('id')
      .eq('email', 'admin@university.edu')
      .single();

    if (!existingAdmin && adminCheckError?.code === 'PGRST116') {
      // Create admin user
      const { data: adminUser, error: adminUserError } = await supabase
        .from('users')
        .insert({
          email: 'admin@university.edu',
          password_hash: await hashPassword('1234'),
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
        console.log('Default admin teacher created');
      }
    }

    // Create default student
    const { data: existingStudent, error: studentCheckError } = await supabase
      .from('users')
      .select('id')
      .eq('email', 'wadherasiddhant@gmail.com')
      .single();

    if (!existingStudent && studentCheckError?.code === 'PGRST116') {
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
        console.log('Default student created');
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
    console.log('Default subjects ensured');

  } catch (error) {
    console.error('Error creating default users:', error);
    // Don't throw error, just log it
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

// Note: For table creation, please run the SQL setup script manually in your Supabase SQL editor