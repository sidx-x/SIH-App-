import { useState, useEffect } from 'react';
import { Users, Plus, Search, Edit, Trash2, Eye, EyeOff, Copy, UserPlus, Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { attendanceAPI } from '../utils/supabase/client';
import { toast } from 'sonner@2.0.3';

interface Student {
  id: string;
  name: string;
  email: string;
  rollNumber?: string;
  universityId: string;
  course: string;
  semester: string;
  year?: string;
  phone?: string;
  address?: string;
  parentName?: string;
  parentPhone?: string;
  parentEmail?: string;
  password?: string; // For backward compatibility
  defaultPassword?: string; // For new students
  createdAt: string;
  isActive: boolean;
}

const sqlSetupScript = `-- Database Setup Script for Attendance App
-- Copy and paste this into your Supabase SQL Editor

-- Create users table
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

-- Create students table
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

-- Create teachers table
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

-- Create subjects table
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

-- Create attendance_records table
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

-- Create community_events table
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

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_students_university_id ON students(university_id);
CREATE INDEX IF NOT EXISTS idx_students_roll_number ON students(roll_number);
CREATE INDEX IF NOT EXISTS idx_teachers_teacher_id ON teachers(teacher_id);
CREATE INDEX IF NOT EXISTS idx_attendance_student_date ON attendance_records(student_id, date);
CREATE INDEX IF NOT EXISTS idx_attendance_subject_date ON attendance_records(subject_id, date);

-- Insert default admin teacher (password: 1234)
INSERT INTO users (email, password_hash, user_type, name, phone) 
VALUES ('admin@university.edu', 'e1d4a5c9b0b8ee33c09b5a3e56fd6b80c29b61a05b4a1e0b6b4a9c4d3e5f9b2a', 'teacher', 'Dr. Admin Teacher', '+91 99999 12345')
ON CONFLICT (email) DO NOTHING;

-- Create teacher record for admin
INSERT INTO teachers (user_id, teacher_id, department, designation, subjects)
SELECT u.id, '456789', 'Computer Science', 'Professor & Admin', '["CS301", "CS302", "CS303"]'
FROM users u WHERE u.email = 'admin@university.edu'
ON CONFLICT (teacher_id) DO NOTHING;

-- Insert default student (password: siiddhant)
INSERT INTO users (email, password_hash, user_type, name, phone, address) 
VALUES ('wadherasiddhant@gmail.com', 'c9b7c2f7c7b5a9c8e3f5b8a2d6e4f7c1b3a8e2f9d4c6b1a7e3f8c2d5b9a4e7f6', 'student', 'Siddhant Wadhera', '+91 98765 43210', 'Student Hostel, University Campus')
ON CONFLICT (email) DO NOTHING;

-- Create student record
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
ON CONFLICT (code) DO NOTHING;`;

export function StudentManagement() {
  const [students, setStudents] = useState<Student[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [courseFilter, setCourseFilter] = useState('all');
  const [semesterFilter, setSemesterFilter] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [showPasswords, setShowPasswords] = useState<{[key: string]: boolean}>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isAddingStudent, setIsAddingStudent] = useState(false);
  const [isFixingDatabase, setIsFixingDatabase] = useState(false);
  const [showSqlModal, setShowSqlModal] = useState(false);

  const [newStudent, setNewStudent] = useState({
    name: '',
    email: '',
    course: '',
    semester: '',
    phone: '',
    address: '',
    parentName: '',
    parentPhone: '',
    parentEmail: ''
  });

  const courses = ['B.Tech CS', 'B.Tech IT', 'B.Tech ECE', 'B.Tech ME', 'BCA', 'MCA'];
  const semesters = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th'];

  useEffect(() => {
    loadStudents();
  }, []);

  const fixDatabase = async () => {
    setIsFixingDatabase(true);
    const loadingToast = toast.loading('Setting up database automatically...', {
      description: 'This will create all required tables and default data'
    });

    try {
      console.log('Starting automatic database setup...');
      
      // Get project info for the API call
      const { projectId, publicAnonKey } = await import('../utils/supabase/info');
      
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-8be4e2eb/setup/database`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
          'Content-Type': 'application/json'
        }
      });

      const result = await response.json();
      
      toast.dismiss(loadingToast);

      if (result.success) {
        toast.success('Database setup completed!', {
          description: 'All tables created successfully. Reloading students...',
          duration: 5000
        });
        
        // Wait a moment for database to be ready
        setTimeout(() => {
          loadStudents();
        }, 2000);
      } else if (result.sqlRequired) {
        // Show SQL setup instructions
        toast.error('SQL Setup Required', {
          description: 'Database tables need to be created first',
          duration: 15000,
          action: {
            label: 'View Instructions',
            onClick: () => showSqlInstructions()
          }
        });
      } else {
        throw new Error(result.error || 'Database setup failed');
      }
    } catch (error: any) {
      console.error('Database setup failed:', error);
      toast.dismiss(loadingToast);
      
      toast.error('Automatic setup failed', {
        description: 'Please run the SQL script manually in Supabase dashboard',
        duration: 8000,
        action: {
          label: 'View Guide',
          onClick: () => {
            // You could open a modal with setup instructions here
            console.log('See SETUP_DATABASE.md for manual setup instructions');
          }
        }
      });
    } finally {
      setIsFixingDatabase(false);
    }
  };

  const showSqlInstructions = () => {
    setShowSqlModal(true);
  };

  const loadStudents = async () => {
    setIsLoading(true);
    try {
      // Try API first
      const result = await attendanceAPI.getStudents();
      if (result.success && result.students) {
        setStudents(result.students);
        toast.success('Students loaded from database');
      }
    } catch (error: any) {
      console.warn('API failed to load students, using localStorage fallback:', error);
      
      // Check if it's a database setup issue
      if (error.message && error.message.includes('schema cache')) {
        toast.error('Database not set up', {
          description: 'Click "Fix Database" to automatically set up the database',
          duration: 10000,
          action: {
            label: 'Fix Database',
            onClick: () => fixDatabase()
          }
        });
      }
      
      // Fallback to localStorage
      const storedStudents = localStorage.getItem('system_students');
      if (storedStudents) {
        const localStudents = JSON.parse(storedStudents);
        setStudents(localStudents);
        toast.info('Students loaded from local storage (Database setup needed)');
      } else {
        // Initialize with default student if no data exists
        const defaultStudents = [{
          id: '1',
          name: 'Siddhant Wadhera',
          email: 'wadherasiddhant@gmail.com',
          rollNumber: '0436AL241015',
          universityId: 's69909',
          course: 'B.Tech CS',
          semester: '5th',
          year: '2024-25',
          phone: '+91 98765 43210',
          address: 'Student Hostel, University Campus',
          parentName: 'Mr. Prince Wadhera',
          parentPhone: '+91 98765 12345',
          parentEmail: 'rajesh.wadhera@email.com',
          password: 'siiddhant',
          defaultPassword: 'siiddhant',
          createdAt: new Date().toISOString(),
          isActive: true
        }];
        setStudents(defaultStudents);
        localStorage.setItem('system_students', JSON.stringify(defaultStudents));
        toast.info('Initialized with default student data');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const generateCredentials = () => {
    const rollNumber = `0436AL${new Date().getFullYear()}${String(Math.floor(Math.random() * 900) + 100)}`;
    const universityId = `s${Math.floor(Math.random() * 90000) + 10000}`;
    const password = Math.random().toString(36).slice(-8);
    
    return { rollNumber, universityId, password };
  };

  const handleAddStudent = async () => {
    if (!newStudent.name || !newStudent.email || !newStudent.course || !newStudent.semester) {
      toast.error('Please fill all required fields: Name, Email, Course, and Semester');
      return;
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(newStudent.email)) {
      toast.error('Please enter a valid email address');
      return;
    }

    // Check if email already exists
    const existingStudent = students.find(s => s.email.toLowerCase() === newStudent.email.toLowerCase());
    if (existingStudent) {
      toast.error('A student with this email already exists');
      return;
    }

    setIsAddingStudent(true);
    console.log('Adding student:', newStudent);

    try {
      // Try API first
      const result = await attendanceAPI.addStudent(newStudent);
      console.log('API result:', result);
      
      if (result.success) {
        // Add to local state with proper structure
        const newStudentRecord = {
          id: result.student.id,
          name: result.student.name,
          email: result.student.email,
          rollNumber: result.student.rollNumber,
          universityId: result.student.universityId,
          course: result.student.course,
          semester: result.student.semester,
          year: result.student.year || '2024-25',
          phone: newStudent.phone,
          address: newStudent.address,
          parentName: newStudent.parentName,
          parentPhone: newStudent.parentPhone,
          parentEmail: newStudent.parentEmail,
          password: result.credentials.password,
          defaultPassword: result.credentials.password,
          createdAt: new Date().toISOString(),
          isActive: true
        };

        setStudents(prev => [...prev, newStudentRecord]);

        // Also update localStorage for backward compatibility
        const existingStudents = localStorage.getItem('system_students');
        let localStudents = existingStudents ? JSON.parse(existingStudents) : [];
        localStudents.push(newStudentRecord);
        localStorage.setItem('system_students', JSON.stringify(localStudents));
        
        // Dispatch custom event to notify other components
        window.dispatchEvent(new CustomEvent('studentsUpdated'));

        // Reset form
        setNewStudent({
          name: '',
          email: '',
          course: '',
          semester: '',
          phone: '',
          address: '',
          parentName: '',
          parentPhone: '',
          parentEmail: ''
        });

        setShowAddModal(false);

        toast.success('Student added successfully!', {
          description: `Login ID: ${result.credentials.universityId}, Password: ${result.credentials.password}`,
          duration: 10000
        });

        // Also show credentials in a separate toast for copying
        setTimeout(() => {
          toast.info('Student Credentials', {
            description: `ID: ${result.credentials.universityId} | Pass: ${result.credentials.password}`,
            duration: 15000,
            action: {
              label: 'Copy',
              onClick: () => {
                navigator.clipboard.writeText(`Login ID: ${result.credentials.universityId}\nPassword: ${result.credentials.password}`);
                toast.success('Credentials copied to clipboard');
              }
            }
          });
        }, 1000);
      }
    } catch (error: any) {
      console.error('API add student failed, trying localStorage fallback:', error);
      
      // Check if it's a database setup issue
      if (error.message && error.message.includes('schema cache')) {
        toast.error('Database setup required', {
          description: 'Run SQL setup script for full database features. Adding locally for now.',
          duration: 8000
        });
      }
      
      // Fallback to localStorage if API fails
      try {
        const { rollNumber, universityId, password } = generateCredentials();
        
        const newStudentRecord = {
          id: Date.now().toString(),
          name: newStudent.name,
          email: newStudent.email,
          rollNumber,
          universityId,
          course: newStudent.course,
          semester: newStudent.semester,
          year: '2024-25',
          phone: newStudent.phone,
          address: newStudent.address,
          parentName: newStudent.parentName,
          parentPhone: newStudent.parentPhone,
          parentEmail: newStudent.parentEmail,
          password,
          defaultPassword: password,
          createdAt: new Date().toISOString(),
          isActive: true
        };

        // Add to local state
        setStudents(prev => [...prev, newStudentRecord]);

        // Update localStorage
        const existingStudents = localStorage.getItem('system_students');
        let localStudents = existingStudents ? JSON.parse(existingStudents) : [];
        localStudents.push(newStudentRecord);
        localStorage.setItem('system_students', JSON.stringify(localStudents));
        
        // Dispatch custom event to notify other components
        window.dispatchEvent(new CustomEvent('studentsUpdated'));

        // Reset form
        setNewStudent({
          name: '',
          email: '',
          course: '',
          semester: '',
          phone: '',
          address: '',
          parentName: '',
          parentPhone: '',
          parentEmail: ''
        });

        setShowAddModal(false);

        toast.success('Student added locally!', {
          description: `Login ID: ${universityId}, Password: ${password}`,
          duration: 10000
        });

        // Show credentials
        setTimeout(() => {
          toast.info('Student Credentials (Local)', {
            description: `ID: ${universityId} | Pass: ${password}`,
            duration: 15000,
            action: {
              label: 'Copy',
              onClick: () => {
                navigator.clipboard.writeText(`Login ID: ${universityId}\nPassword: ${password}`);
                toast.success('Credentials copied to clipboard');
              }
            }
          });
        }, 1000);
        
      } catch (localError: any) {
        toast.error('Failed to add student', {
          description: 'Both API and local storage failed'
        });
      }
    } finally {
      setIsAddingStudent(false);
    }
  };

  const handleEditStudent = (student: Student) => {
    setEditingStudent(student);
    setNewStudent({
      name: student.name,
      email: student.email,
      course: student.course,
      semester: student.semester,
      phone: student.phone,
      address: student.address,
      parentName: student.parentName,
      parentPhone: student.parentPhone,
      parentEmail: student.parentEmail
    });
  };

  const handleUpdateStudent = async () => {
    if (!editingStudent) return;

    try {
      // Try API update first (if implemented)
      // For now, fallback to localStorage
      const updatedStudents = students.map(s => 
        s.id === editingStudent.id 
          ? { ...s, ...newStudent }
          : s
      );

      setStudents(updatedStudents);
      localStorage.setItem('system_students', JSON.stringify(updatedStudents));
      
      setEditingStudent(null);
      setNewStudent({
        name: '',
        email: '',
        course: '',
        semester: '',
        phone: '',
        address: '',
        parentName: '',
        parentPhone: '',
        parentEmail: ''
      });

      toast.success('Student updated successfully!');
    } catch (error: any) {
      toast.error('Failed to update student', {
        description: error.message
      });
    }
  };

  const handleDeleteStudent = (studentId: string) => {
    const updatedStudents = students.filter(s => s.id !== studentId);
    setStudents(updatedStudents);
    localStorage.setItem('system_students', JSON.stringify(updatedStudents));
    toast.success('Student removed successfully');
  };

  const toggleStudentStatus = (studentId: string) => {
    const updatedStudents = students.map(s => 
      s.id === studentId 
        ? { ...s, isActive: !s.isActive }
        : s
    );
    setStudents(updatedStudents);
    localStorage.setItem('system_students', JSON.stringify(updatedStudents));
    toast.success('Student status updated');
  };

  const copyCredentials = (student: Student) => {
    const password = student.defaultPassword || student.password || 'Contact admin for password';
    const credentials = `Login ID: ${student.universityId}\nPassword: ${password}`;
    navigator.clipboard.writeText(credentials);
    toast.success('Credentials copied to clipboard');
  };



  const filteredStudents = students.filter(student => {
    const matchesSearch = student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         student.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (student.rollNumber || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                         student.universityId.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCourse = courseFilter === 'all' || student.course === courseFilter;
    const matchesSemester = semesterFilter === 'all' || student.semester === semesterFilter;
    
    return matchesSearch && matchesCourse && matchesSemester;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Student Management</h2>
          <p className="text-gray-600 dark:text-gray-300">Manage student accounts and credentials</p>
        </div>
        <div className="flex gap-2">
          {/* Database Fix Button - shown when database setup is needed */}
          {students.length === 0 && !isLoading && (
            <Button 
              variant="outline" 
              onClick={fixDatabase} 
              disabled={isFixingDatabase}
              className="border-red-200 text-red-600 hover:bg-red-50 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-900/20"
            >
              {isFixingDatabase ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Setting up...
                </>
              ) : (
                <>
                  <span className="w-4 h-4 mr-2">🔧</span>
                  Fix Database
                </>
              )}
            </Button>
          )}
          <Dialog open={showAddModal} onOpenChange={setShowAddModal}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Add Student
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {editingStudent ? 'Edit Student' : 'Add New Student'}
                </DialogTitle>
              </DialogHeader>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name">Full Name *</Label>
                  <Input
                    id="name"
                    value={newStudent.name}
                    onChange={(e) => setNewStudent({...newStudent, name: e.target.value})}
                    placeholder="Enter student's full name"
                  />
                </div>
                
                <div>
                  <Label htmlFor="email">Email Address *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={newStudent.email}
                    onChange={(e) => setNewStudent({...newStudent, email: e.target.value})}
                    placeholder="Enter email address"
                  />
                </div>
                
                <div>
                  <Label htmlFor="course">Course *</Label>
                  <Select value={newStudent.course} onValueChange={(value) => setNewStudent({...newStudent, course: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select course" />
                    </SelectTrigger>
                    <SelectContent>
                      {courses.map(course => (
                        <SelectItem key={course} value={course}>
                          {course}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label htmlFor="semester">Semester *</Label>
                  <Select value={newStudent.semester} onValueChange={(value) => setNewStudent({...newStudent, semester: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select semester" />
                    </SelectTrigger>
                    <SelectContent>
                      {semesters.map(semester => (
                        <SelectItem key={semester} value={semester}>
                          {semester}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input
                    id="phone"
                    value={newStudent.phone}
                    onChange={(e) => setNewStudent({...newStudent, phone: e.target.value})}
                    placeholder="Enter phone number"
                  />
                </div>
                
                <div>
                  <Label htmlFor="address">Address</Label>
                  <Input
                    id="address"
                    value={newStudent.address}
                    onChange={(e) => setNewStudent({...newStudent, address: e.target.value})}
                    placeholder="Enter address"
                  />
                </div>
                
                <div>
                  <Label htmlFor="parentName">Parent's Name</Label>
                  <Input
                    id="parentName"
                    value={newStudent.parentName}
                    onChange={(e) => setNewStudent({...newStudent, parentName: e.target.value})}
                    placeholder="Enter parent's name"
                  />
                </div>
                
                <div>
                  <Label htmlFor="parentPhone">Parent's Phone</Label>
                  <Input
                    id="parentPhone"
                    value={newStudent.parentPhone}
                    onChange={(e) => setNewStudent({...newStudent, parentPhone: e.target.value})}
                    placeholder="Enter parent's phone"
                  />
                </div>
                
                <div className="md:col-span-2">
                  <Label htmlFor="parentEmail">Parent's Email</Label>
                  <Input
                    id="parentEmail"
                    type="email"
                    value={newStudent.parentEmail}
                    onChange={(e) => setNewStudent({...newStudent, parentEmail: e.target.value})}
                    placeholder="Enter parent's email"
                  />
                </div>
              </div>
              
              <div className="flex gap-2 pt-4">
                <Button 
                  onClick={editingStudent ? handleUpdateStudent : handleAddStudent}
                  disabled={isAddingStudent}
                  className="flex-1"
                >
                  {isAddingStudent ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Adding...
                    </>
                  ) : (
                    editingStudent ? 'Update Student' : 'Add Student'
                  )}
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setShowAddModal(false);
                    setEditingStudent(null);
                    setNewStudent({
                      name: '',
                      email: '',
                      course: '',
                      semester: '',
                      phone: '',
                      address: '',
                      parentName: '',
                      parentPhone: '',
                      parentEmail: ''
                    });
                  }}
                  className="flex-1"
                >
                  Cancel
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <Users className="w-8 h-8 text-blue-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-blue-800">{students.length}</p>
            <p className="text-xs text-blue-600">Total Students</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <UserPlus className="w-8 h-8 text-green-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-green-800">{students.filter(s => s.isActive).length}</p>
            <p className="text-xs text-green-600">Active Students</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-2">
              <span className="text-purple-600 font-bold">CS</span>
            </div>
            <p className="text-2xl font-bold text-purple-800">{students.filter(s => s.course.includes('CS')).length}</p>
            <p className="text-xs text-purple-600">CS Students</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-2">
              <span className="text-orange-600 font-bold">5th</span>
            </div>
            <p className="text-2xl font-bold text-orange-800">{students.filter(s => s.semester === '5th').length}</p>
            <p className="text-xs text-orange-600">5th Semester</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Search by name, email, roll number, or university ID..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            
            <Select value={courseFilter} onValueChange={setCourseFilter}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="Filter by course" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Courses</SelectItem>
                {courses.map(course => (
                  <SelectItem key={course} value={course}>
                    {course}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            <Select value={semesterFilter} onValueChange={setSemesterFilter}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="Filter by semester" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Semesters</SelectItem>
                {semesters.map(semester => (
                  <SelectItem key={semester} value={semester}>
                    {semester}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Students Table */}
      <Card>
        <CardHeader>
          <CardTitle>Students ({filteredStudents.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
              <span className="ml-2">Loading students...</span>
            </div>
          ) : (
            <div>
              <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student Details</TableHead>
                  <TableHead>Course & Semester</TableHead>
                  <TableHead>Login Credentials</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredStudents.map((student) => (
                  <TableRow key={student.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium text-gray-800 dark:text-gray-100">{student.name}</p>
                        <p className="text-sm text-gray-600 dark:text-gray-300">{student.email}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{student.rollNumber || 'Not assigned'}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <Badge variant="outline">{student.course}</Badge>
                        <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">{student.semester} Semester</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-gray-500">ID:</span>
                          <span className="text-sm font-mono">{student.universityId}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-gray-500">Pass:</span>
                          <span className="text-sm font-mono">
                            {showPasswords[student.id] ? (student.defaultPassword || student.password || '••••••••') : '••••••••'}
                          </span>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setShowPasswords({
                              ...showPasswords,
                              [student.id]: !showPasswords[student.id]
                            })}
                            className="h-auto p-1"
                          >
                            {showPasswords[student.id] ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => copyCredentials(student)}
                            className="h-auto p-1"
                          >
                            <Copy className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={student.isActive ? 'default' : 'secondary'}>
                        {student.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            handleEditStudent(student);
                            setShowAddModal(true);
                          }}
                          className="h-auto p-2"
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleStudentStatus(student.id)}
                          className="h-auto p-2"
                        >
                          {student.isActive ? '⏸️' : '▶️'}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteStudent(student.id)}
                          className="h-auto p-2 text-red-600 hover:text-red-800"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
              </div>
          
              {filteredStudents.length === 0 && (
                <div className="text-center py-8">
                  <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500 dark:text-gray-400">
                    {searchTerm || courseFilter !== 'all' || semesterFilter !== 'all'
                      ? 'No students found matching your criteria'
                      : 'No students added yet'}
                  </p>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* SQL Setup Instructions Modal */}
      <Dialog open={showSqlModal} onOpenChange={setShowSqlModal}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <span className="text-2xl">🔧</span>
              Database Setup Required
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
              <h3 className="font-medium text-yellow-800 dark:text-yellow-200 mb-2">Quick Setup Instructions</h3>
              <ol className="text-sm text-yellow-700 dark:text-yellow-300 space-y-2 list-decimal list-inside">
                <li>Go to your <strong>Supabase Dashboard</strong></li>
                <li>Navigate to the <strong>SQL Editor</strong> tab</li>
                <li>Copy the SQL script below and paste it in the editor</li>
                <li>Click <strong>"Run"</strong> to execute the script</li>
                <li>Come back here and try loading students again</li>
              </ol>
            </div>

            <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium text-gray-800 dark:text-gray-200">SQL Setup Script</h4>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    navigator.clipboard.writeText(sqlSetupScript);
                    toast.success('SQL script copied to clipboard!');
                  }}
                >
                  <Copy className="w-4 h-4 mr-2" />
                  Copy
                </Button>
              </div>
              <pre className="text-xs bg-white dark:bg-gray-900 border rounded p-3 overflow-x-auto max-h-96">
                <code>{sqlSetupScript}</code>
              </pre>
            </div>

            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
              <span>💡</span>
              <span>This script creates all necessary tables and adds default student/teacher data</span>
            </div>

            <div className="flex gap-2">
              <Button onClick={() => setShowSqlModal(false)} className="flex-1">
                Close
              </Button>
              <Button 
                variant="outline" 
                onClick={() => {
                  window.open('https://supabase.com/dashboard', '_blank');
                }}
                className="flex-1"
              >
                Open Supabase Dashboard
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}