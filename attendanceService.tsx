import { projectId, publicAnonKey } from '../utils/supabase/info';

const API_BASE_URL = `https://${projectId}.supabase.co/functions/v1/make-server-8be4e2eb`;

interface LoginCredentials {
  email?: string;
  rollNumber?: string;
  universityId?: string;
  password: string;
  loginMethod: 'email' | 'rollNumber' | 'universityId';
}

interface AttendanceData {
  subjectCode: string;
  subjectName: string;
  professorName: string;
  roomNumber: string;
  locationData?: {
    latitude: number;
    longitude: number;
    accuracy: number;
  };
  verificationMethod: string;
  biometricConfirmed: boolean;
  securityScore: number;
}

interface SecuritySettings {
  biometricAuth: boolean;
  locationVerification: boolean;
  wifiValidation: boolean;
  pushNotifications: boolean;
  privacyMode: boolean;
  dataEncryption: boolean;
}

class AttendanceService {
  private sessionToken: string | null = null;

  async login(credentials: LoginCredentials) {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${publicAnonKey}`,
        },
        body: JSON.stringify(credentials),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Login failed');
      }

      this.sessionToken = data.sessionToken;
      
      // Store session token securely
      if (typeof window !== 'undefined') {
        localStorage.setItem('attendance_session', data.sessionToken);
        localStorage.setItem('student_data', JSON.stringify(data.student));
      }

      return {
        success: true,
        student: data.student,
        sessionToken: data.sessionToken,
        message: data.message
      };
    } catch (error) {
      console.error('Login error:', error);
      throw new Error(`Login failed: ${error.message}`);
    }
  }

  async markAttendance(attendanceData: AttendanceData) {
    try {
      if (!this.sessionToken) {
        this.sessionToken = typeof window !== 'undefined' 
          ? localStorage.getItem('attendance_session') 
          : null;
      }

      if (!this.sessionToken) {
        throw new Error('No active session. Please log in again.');
      }

      const response = await fetch(`${API_BASE_URL}/attendance/mark`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Session-Token': this.sessionToken,
        },
        body: JSON.stringify(attendanceData),
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 401) {
          this.logout();
          throw new Error('Session expired. Please log in again.');
        }
        throw new Error(data.error || 'Failed to mark attendance');
      }

      return {
        success: true,
        attendanceRecord: data.attendanceRecord,
        attendanceSummary: data.attendanceSummary,
        message: data.message
      };
    } catch (error) {
      console.error('Attendance marking error:', error);
      throw new Error(`Failed to mark attendance: ${error.message}`);
    }
  }

  async getAttendanceHistory(studentId: string) {
    try {
      if (!this.sessionToken) {
        this.sessionToken = typeof window !== 'undefined' 
          ? localStorage.getItem('attendance_session') 
          : null;
      }

      if (!this.sessionToken) {
        throw new Error('No active session. Please log in again.');
      }

      const response = await fetch(`${API_BASE_URL}/attendance/history/${studentId}`, {
        method: 'GET',
        headers: {
          'X-Session-Token': this.sessionToken,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 401) {
          this.logout();
          throw new Error('Session expired. Please log in again.');
        }
        throw new Error(data.error || 'Failed to fetch attendance history');
      }

      return {
        success: true,
        attendanceSummary: data.attendanceSummary,
        recentRecords: data.recentRecords
      };
    } catch (error) {
      console.error('Error fetching attendance history:', error);
      throw new Error(`Failed to fetch attendance history: ${error.message}`);
    }
  }

  async updateSecuritySettings(securitySettings: Partial<SecuritySettings>) {
    try {
      if (!this.sessionToken) {
        this.sessionToken = typeof window !== 'undefined' 
          ? localStorage.getItem('attendance_session') 
          : null;
      }

      if (!this.sessionToken) {
        throw new Error('No active session. Please log in again.');
      }

      const response = await fetch(`${API_BASE_URL}/student/security-settings`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'X-Session-Token': this.sessionToken,
        },
        body: JSON.stringify({ securitySettings }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 401) {
          this.logout();
          throw new Error('Session expired. Please log in again.');
        }
        throw new Error(data.error || 'Failed to update security settings');
      }

      return {
        success: true,
        securitySettings: data.securitySettings,
        message: data.message
      };
    } catch (error) {
      console.error('Error updating security settings:', error);
      throw new Error(`Failed to update security settings: ${error.message}`);
    }
  }

  async getLiveClasses() {
    try {
      // Always try to get the latest session token
      this.sessionToken = typeof window !== 'undefined' 
        ? localStorage.getItem('attendance_session') 
        : this.sessionToken;

      if (!this.sessionToken) {
        console.log('No session token available for live classes request');
        throw new Error('No active session. Please log in again.');
      }

      console.log('Making live classes request with session token present');

      // Add timeout to prevent hanging requests
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout

      const response = await fetch(`${API_BASE_URL}/notifications/live-classes`, {
        method: 'GET',
        headers: {
          'X-Session-Token': this.sessionToken,
        },
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      
      console.log(`Live classes response status: ${response.status}`);
      
      const data = await response.json();
      console.log('Live classes response data:', data);

      if (!response.ok) {
        console.error(`Live classes request failed with status ${response.status}:`, data);
        
        if (response.status === 401) {
          console.log('Session invalid/expired, logging out user');
          this.logout();
          throw new Error('Session expired. Please log in again.');
        }
        throw new Error(data.error || 'Failed to fetch live classes');
      }

      return {
        success: true,
        liveClasses: data.liveClasses,
        timestamp: data.timestamp
      };
    } catch (error) {
      if (error.name === 'AbortError') {
        console.error('Request timed out while fetching live classes');
        throw new Error('Request timed out. Please check your connection.');
      }
      console.error('Error fetching live classes:', error);
      throw new Error(`Failed to fetch live classes: ${error.message}`);
    }
  }

  async checkHealth() {
    try {
      const response = await fetch(`${API_BASE_URL}/health`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
        },
      });

      const data = await response.json();
      return {
        success: response.ok,
        status: data.status,
        timestamp: data.timestamp,
        service: data.service
      };
    } catch (error) {
      console.error('Health check error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  logout() {
    this.sessionToken = null;
    if (typeof window !== 'undefined') {
      localStorage.removeItem('attendance_session');
      localStorage.removeItem('student_data');
    }
  }

  getStoredStudentData() {
    if (typeof window !== 'undefined') {
      const studentData = localStorage.getItem('student_data');
      return studentData ? JSON.parse(studentData) : null;
    }
    return null;
  }

  isLoggedIn() {
    if (typeof window !== 'undefined') {
      const sessionToken = localStorage.getItem('attendance_session');
      const studentData = localStorage.getItem('student_data');
      return !!(sessionToken && studentData);
    }
    return !!this.sessionToken;
  }

  // Initialize session token from storage
  initializeSession() {
    if (typeof window !== 'undefined') {
      this.sessionToken = localStorage.getItem('attendance_session');
      console.log('Session initialized:', this.sessionToken ? 'token found' : 'no token');
    }
    return !!this.sessionToken;
  }

  // Check if session is valid by making a lightweight request
  async validateSession() {
    try {
      if (!this.sessionToken) {
        this.sessionToken = typeof window !== 'undefined' 
          ? localStorage.getItem('attendance_session') 
          : null;
      }

      if (!this.sessionToken) {
        return false;
      }

      // Use a session-authenticated endpoint to validate the token
      // Try to get attendance history with a very short request
      const response = await fetch(`${API_BASE_URL}/attendance/history/validate`, {
        method: 'GET',
        headers: {
          'X-Session-Token': this.sessionToken,
        },
      });

      if (response.status === 401) {
        console.log('Session validation failed - token expired or invalid');
        this.logout();
        return false;
      }

      return response.ok;
    } catch (error) {
      console.error('Session validation error:', error);
      // If validation fails, assume session is invalid to be safe
      return false;
    }
  }
}

export const attendanceService = new AttendanceService();
export type { LoginCredentials, AttendanceData, SecuritySettings };