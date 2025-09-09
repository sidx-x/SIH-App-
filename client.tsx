import { createClient } from '@supabase/supabase-js';
import { projectId, publicAnonKey } from './info';

// Create a single supabase client for interacting with your database
export const supabase = createClient(
  `https://${projectId}.supabase.co`,
  publicAnonKey
);

// Database types (simplified)
export interface User {
  id: string;
  email: string;
  user_type: 'student' | 'teacher' | 'admin';
  name: string;
  phone?: string;
  address?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Student {
  id: string;
  user_id: string;
  university_id: string;
  roll_number: string;
  course: string;
  semester: string;
  year: string;
  parent_name?: string;
  parent_phone?: string;
  parent_email?: string;
  biometric_registered: boolean;
  biometric_credential_id?: string;
  security_settings: any;
  created_at: string;
  updated_at: string;
  users?: User;
}

export interface Teacher {
  id: string;
  user_id: string;
  teacher_id: string;
  department: string;
  designation: string;
  subjects: string[];
  created_at: string;
  updated_at: string;
  users?: User;
}

export interface AttendanceRecord {
  id: string;
  student_id: string;
  subject_id: string;
  teacher_id?: string;
  date: string;
  time: string;
  status: 'present' | 'absent' | 'late';
  verification_method: string;
  biometric_verified: boolean;
  location_data?: any;
  security_score: number;
  ip_address?: string;
  device_info?: string;
  created_at: string;
}

export interface Subject {
  id: string;
  code: string;
  name: string;
  description?: string;
  teacher_id?: string;
  course: string;
  semester: string;
  credits: number;
  is_active: boolean;
  created_at: string;
}

// API helper functions
export class AttendanceAPI {
  private baseUrl: string;
  private sessionToken: string | null = null;

  constructor() {
    this.baseUrl = `https://${projectId}.supabase.co/functions/v1/make-server-8be4e2eb`;
    this.loadSession();
  }

  private loadSession() {
    this.sessionToken = localStorage.getItem('attendance_session_token');
  }

  private saveSession(token: string) {
    this.sessionToken = token;
    localStorage.setItem('attendance_session_token', token);
  }

  private clearSession() {
    this.sessionToken = null;
    localStorage.removeItem('attendance_session_token');
    localStorage.removeItem('attendance_user');
  }

  private async request(endpoint: string, options: RequestInit = {}) {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${publicAnonKey}`,
      ...options.headers
    };

    if (this.sessionToken) {
      headers['X-Session-Token'] = this.sessionToken;
    }

    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      ...options,
      headers
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || `HTTP ${response.status}`);
    }

    return data;
  }

  // Authentication methods
  async login(credentials: {
    email?: string;
    universityId?: string;
    teacherId?: string;
    password: string;
    loginMethod: 'email' | 'universityId' | 'teacher';
  }) {
    try {
      const result = await this.request('/auth/login', {
        method: 'POST',
        body: JSON.stringify(credentials)
      });

      if (result.success) {
        this.saveSession(result.sessionToken);
        localStorage.setItem('attendance_user', JSON.stringify(result.user));
      }

      return result;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  }

  async forgotPassword(email: string) {
    try {
      return await this.request('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email })
      });
    } catch (error) {
      console.error('Forgot password error:', error);
      throw error;
    }
  }

  async resetPassword(token: string, newPassword: string) {
    try {
      return await this.request('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ token, newPassword })
      });
    } catch (error) {
      console.error('Reset password error:', error);
      throw error;
    }
  }

  async changePassword(currentPassword: string, newPassword: string) {
    try {
      return await this.request('/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword, newPassword })
      });
    } catch (error) {
      console.error('Change password error:', error);
      throw error;
    }
  }

  // Student management methods
  async getStudents() {
    try {
      return await this.request('/admin/students');
    } catch (error) {
      console.error('Get students error:', error);
      throw error;
    }
  }

  async addStudent(studentData: {
    name: string;
    email: string;
    course: string;
    semester: string;
    phone?: string;
    address?: string;
    parentName?: string;
    parentPhone?: string;
    parentEmail?: string;
  }) {
    try {
      return await this.request('/admin/students', {
        method: 'POST',
        body: JSON.stringify(studentData)
      });
    } catch (error) {
      console.error('Add student error:', error);
      throw error;
    }
  }

  // Attendance methods
  async markAttendance(attendanceData: {
    subjectCode: string;
    subjectName: string;
    verificationMethod?: string;
    biometricConfirmed?: boolean;
    locationData?: any;
  }) {
    try {
      return await this.request('/attendance/mark', {
        method: 'POST',
        body: JSON.stringify(attendanceData)
      });
    } catch (error) {
      console.error('Mark attendance error:', error);
      throw error;
    }
  }

  async getAttendanceHistory() {
    try {
      return await this.request('/attendance/history');
    } catch (error) {
      console.error('Get attendance history error:', error);
      throw error;
    }
  }

  // Session management
  isLoggedIn(): boolean {
    return !!this.sessionToken;
  }

  getUserData() {
    const data = localStorage.getItem('attendance_user');
    return data ? JSON.parse(data) : null;
  }

  logout() {
    this.clearSession();
  }

  // Health check
  async health() {
    try {
      return await this.request('/health');
    } catch (error) {
      console.error('Health check error:', error);
      throw error;
    }
  }
}

// Export singleton instance
export const attendanceAPI = new AttendanceAPI();