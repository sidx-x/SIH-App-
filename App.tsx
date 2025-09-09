import { useState, useEffect } from 'react';
import { LoginScreen } from './components/LoginScreen';
import { DashboardScreen } from './components/DashboardScreen';
import { ProfileScreen } from './components/ProfileScreen';
import { AttendanceAnalytics } from './components/AttendanceAnalytics';
import { AppSettings } from './components/AppSettings';
import { AttendanceModal } from './components/AttendanceModal';
import { BottomNavigation } from './components/BottomNavigation';
import { Toaster } from './components/ui/sonner';
import { toast } from 'sonner@2.0.3';
import { NotificationCenter } from './components/NotificationCenter';
import { AdminDashboard } from './components/AdminDashboard';
import { CommunityScreen } from './components/CommunityScreen';
import { ErrorBoundary } from './components/ErrorBoundary';
import { attendanceAPI } from './utils/supabase/client';

// ------------------ Attendance Service ------------------
class SimpleAttendanceService {
  private readonly STORAGE_KEYS = {
    USER_DATA: 'attendance_user',
    ATTENDANCE_RECORDS: 'attendance_records',
    SECURITY_SETTINGS: 'attendance_security',
    COMMUNITY_EVENTS: 'community_events'
  };

  login(credentials: any) {
    // Check teacher credentials first
    const validTeacherCredentials = [
      { teacherId: '456789', password: '1234', type: 'teacher' }
    ];

    const teacherValid = validTeacherCredentials.some(cred => 
      credentials.teacherId && cred.teacherId === credentials.teacherId && cred.password === credentials.password
    );

    if (teacherValid) {
      const userData = {
        name: 'Dr. Admin Teacher',
        email: 'admin@university.edu',
        teacherId: '456789',
        department: 'Computer Science',
        designation: 'Professor & Admin',
        phone: '+91 99999 12345',
        type: 'teacher',
        loginTime: new Date().toISOString()
      };
      localStorage.setItem(this.STORAGE_KEYS.USER_DATA, JSON.stringify(userData));
      return { success: true, user: userData };
    }

    // Check student credentials from the system
    const systemStudents = localStorage.getItem('system_students');
    let students = [];
    
    if (systemStudents) {
      students = JSON.parse(systemStudents);
    } else {
      // Default student for backward compatibility
      students = [{
        id: '1',
        name: 'Siddhant Wadhera',
        email: 'wadherasiddhant@gmail.com',
        rollNumber: '0436AL241015',
        universityId: 's69909',
        course: 'B.Tech CS',
        semester: '5th',
        phone: '+91 98765 43210',
        address: 'Student Hostel, University Campus',
        parentName: 'Mr. Prince Wadhera',
        parentPhone: '+91 98765 12345',
        parentEmail: 'rajesh.wadhera@email.com',
        password: 'siiddhant',
        isActive: true
      }];
    }

    // Find matching student by email or university ID
    const matchingStudent = students.find(student => 
      student.isActive && (
        (credentials.email && student.email === credentials.email && student.password === credentials.password) ||
        (credentials.universityId && student.universityId === credentials.universityId && student.password === credentials.password)
      )
    );

    if (matchingStudent) {
      const userData = {
        name: matchingStudent.name,
        email: matchingStudent.email,
        universityId: matchingStudent.universityId,
        rollNumber: matchingStudent.rollNumber,
        course: matchingStudent.course,
        semester: matchingStudent.semester,
        year: '2024-25',
        phone: matchingStudent.phone,
        address: matchingStudent.address,
        parentName: matchingStudent.parentName,
        parentPhone: matchingStudent.parentPhone,
        parentEmail: matchingStudent.parentEmail,
        type: 'student',
        loginTime: new Date().toISOString()
      };
      localStorage.setItem(this.STORAGE_KEYS.USER_DATA, JSON.stringify(userData));
      return { success: true, user: userData };
    }
    
    return { success: false, error: 'Invalid credentials. Please check your login ID and password.' };
  }

  logout() {
    localStorage.removeItem(this.STORAGE_KEYS.USER_DATA);
  }

  isLoggedIn() {
    return !!localStorage.getItem(this.STORAGE_KEYS.USER_DATA);
  }

  getUserData() {
    const data = localStorage.getItem(this.STORAGE_KEYS.USER_DATA);
    return data ? JSON.parse(data) : null;
  }

  updateUserData(updatedData: any) {
    const currentData = this.getUserData();
    if (currentData) {
      const newData = { ...currentData, ...updatedData };
      localStorage.setItem(this.STORAGE_KEYS.USER_DATA, JSON.stringify(newData));
      return { success: true };
    }
    return { success: false, error: 'No user data found' };
  }

  changePassword(currentPassword: string, newPassword: string) {
    const userData = this.getUserData();
    if (!userData) {
      return { success: false, error: 'No user session found' };
    }

    // For demo purposes, we'll simulate password change
    // In a real app, you'd validate the current password against stored credentials
    if (userData.type === 'student') {
      const systemStudents = localStorage.getItem('system_students');
      if (systemStudents) {
        const students = JSON.parse(systemStudents);
        const updatedStudents = students.map((student: any) => 
          student.universityId === userData.universityId 
            ? { ...student, password: newPassword }
            : student
        );
        localStorage.setItem('system_students', JSON.stringify(updatedStudents));
      }
    }
    // For teacher password change, you would update teacher credentials here

    return { success: true };
  }

  markAttendance(subject: string) {
    const records = this.getAttendanceRecords();
    const newRecord = {
      id: Date.now().toString(),
      subject,
      date: new Date().toISOString(),
      time: new Date().toLocaleTimeString(),
      status: 'present',
      method: 'biometric'
    };
    records.push(newRecord);
    localStorage.setItem(this.STORAGE_KEYS.ATTENDANCE_RECORDS, JSON.stringify(records));
    return newRecord;
  }

  getAttendanceRecords() {
    const data = localStorage.getItem(this.STORAGE_KEYS.ATTENDANCE_RECORDS);
    return data ? JSON.parse(data) : [];
  }

  getAttendanceStats() {
    const records = this.getAttendanceRecords();
    const subjects = ['Object Oriented Programming', 'Data Structures', 'Database Management', 'Computer Networks', 'Software Engineering'];
    
    return subjects.map(subject => {
      const subjectRecords = records.filter(r => r.subject === subject);
      const totalClasses = Math.max(15, subjectRecords.length + Math.floor(Math.random() * 8));
      const attendedClasses = Math.max(subjectRecords.length, Math.round(totalClasses * 0.82) + Math.floor(Math.random() * 3)); // Ensures at least 82% attendance
      const percentage = Math.min(100, Math.round((attendedClasses / totalClasses) * 100));
      
      return {
        subject,
        attended: attendedClasses,
        total: totalClasses,
        percentage
      };
    });
  }

  // ------------------ WebAuthn / Biometric Authentication ------------------
  isWebAuthnSupported() {
    return window.PublicKeyCredential && 
           navigator.credentials && 
           navigator.credentials.create &&
           navigator.credentials.get;
  }

  async isBiometricAvailable() {
    if (!this.isWebAuthnSupported()) return false;
    try {
      // Add timeout to prevent hanging
      const availabilityPromise = window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
      const timeoutPromise = new Promise((resolve) => setTimeout(() => resolve(false), 2000));
      
      const result = await Promise.race([availabilityPromise, timeoutPromise]);
      return Boolean(result);
    } catch (error) {
      console.warn('Biometric availability check failed:', error);
      return false;
    }
  }

  async registerBiometric(userEmail: string, userName: string) {
    if (!this.isWebAuthnSupported()) {
      return { success: false, error: "WebAuthn not supported on this device" };
    }

    const biometricAvailable = await this.isBiometricAvailable();
    if (!biometricAvailable) {
      return { success: false, error: "Biometric authentication not available. Please set up fingerprint or face ID in your device settings." };
    }

    try {
      // Generate random challenge and user ID
      const challenge = crypto.getRandomValues(new Uint8Array(32));
      const userId = crypto.getRandomValues(new Uint8Array(16));

      // Create a more robust hostname for RP ID
      let rpId = window.location.hostname;
      if (rpId === 'localhost' || rpId.includes('localhost')) {
        rpId = 'localhost';
      }

      const publicKeyCredentialCreationOptions = {
        challenge: challenge,
        rp: {
          name: "College Attendance App",
          id: rpId,
        },
        user: {
          id: userId,
          name: userEmail,
          displayName: userName,
        },
        pubKeyCredParams: [
          { alg: -7, type: "public-key" as const }, // ES256
          { alg: -257, type: "public-key" as const }, // RS256
        ],
        authenticatorSelection: {
          authenticatorAttachment: "platform" as const,
          userVerification: "required" as const,
          requireResidentKey: false, // More flexible for compatibility
        },
        timeout: 60000,
        attestation: "none" as const, // More compatible than "direct"
        excludeCredentials: [] // Allow multiple credentials
      };

      const credential = await navigator.credentials.create({
        publicKey: publicKeyCredentialCreationOptions
      }) as PublicKeyCredential;

      if (credential && credential.rawId) {
        // Store credential info
        const credentialData = {
          id: credential.id,
          rawId: Array.from(new Uint8Array(credential.rawId)),
          type: credential.type,
          userEmail: userEmail,
          userName: userName,
          rpId: rpId,
          registeredAt: new Date().toISOString()
        };
        
        localStorage.setItem("biometric_credential", JSON.stringify(credentialData));
        localStorage.setItem("biometric_registered", "true");
        
        return { success: true, credential: credentialData };
      } else {
        return { success: false, error: "Failed to create credential" };
      }
    } catch (error: any) {
      console.error("Biometric registration failed:", error);
      
      // Provide user-friendly error messages
      let errorMessage = "Registration failed";
      if (error.name === 'NotSupportedError') {
        errorMessage = "Biometric authentication not supported on this device";
      } else if (error.name === 'NotAllowedError') {
        errorMessage = "User cancelled or permission denied";
      } else if (error.name === 'InvalidStateError') {
        errorMessage = "A credential may already be registered for this device";
      } else if (error.name === 'ConstraintError') {
        errorMessage = "Device doesn't meet security requirements";
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      return { success: false, error: errorMessage };
    }
  }

  async verifyBiometric() {
    if (!this.isWebAuthnSupported()) {
      return { success: false, error: "WebAuthn not supported on this device" };
    }

    const storedCredential = localStorage.getItem("biometric_credential");
    if (!storedCredential) {
      return { success: false, error: "No biometric credential found. Please register first." };
    }

    try {
      const credentialData = JSON.parse(storedCredential);
      const challenge = crypto.getRandomValues(new Uint8Array(32));

      // Use stored RP ID if available
      const rpId = credentialData.rpId || window.location.hostname;

      const publicKeyCredentialRequestOptions = {
        challenge: challenge,
        rpId: rpId,
        allowCredentials: [{
          id: new Uint8Array(credentialData.rawId),
          type: "public-key" as const,
          transports: ["internal" as const]
        }],
        userVerification: "required" as const,
        timeout: 60000,
      };

      const assertion = await navigator.credentials.get({
        publicKey: publicKeyCredentialRequestOptions
      }) as PublicKeyCredential;

      if (assertion && assertion.response) {
        // Verify that we got a valid response
        const authData = (assertion.response as AuthenticatorAssertionResponse).authenticatorData;
        if (authData && authData.byteLength > 0) {
          return { success: true, assertion };
        } else {
          return { success: false, error: "Invalid authentication response" };
        }
      } else {
        return { success: false, error: "Authentication failed" };
      }
    } catch (error: any) {
      console.error("Biometric verification failed:", error);
      
      // Provide user-friendly error messages
      let errorMessage = "Verification failed";
      if (error.name === 'NotSupportedError') {
        errorMessage = "Biometric authentication not supported";
      } else if (error.name === 'NotAllowedError') {
        errorMessage = "Authentication cancelled or permission denied";
      } else if (error.name === 'InvalidStateError') {
        errorMessage = "No matching credential found";
      } else if (error.name === 'NetworkError') {
        errorMessage = "Network error during authentication";
      } else if (error.name === 'UnknownError') {
        errorMessage = "Authentication failed. Please try again.";
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      return { success: false, error: errorMessage };
    }
  }

  isBiometricRegistered() {
    return localStorage.getItem("biometric_registered") === "true";
  }

  getBiometricCredentialInfo() {
    const storedCredential = localStorage.getItem("biometric_credential");
    return storedCredential ? JSON.parse(storedCredential) : null;
  }

  removeBiometricCredential() {
    localStorage.removeItem("biometric_credential");
    localStorage.removeItem("biometric_registered");
    return { success: true };
  }

  async getBiometricCapabilities() {
    if (!this.isWebAuthnSupported()) {
      return {
        supported: false,
        available: false,
        registered: false,
        capabilities: []
      };
    }

    const available = await this.isBiometricAvailable();
    const registered = this.isBiometricRegistered();

    const capabilities = [];
    
    // Check for platform authenticator
    if (available) {
      capabilities.push("Platform Authenticator");
    }

    // Check for conditional UI support (passkeys)
    try {
      if (window.PublicKeyCredential && 
          await window.PublicKeyCredential.isConditionalMediationAvailable?.()) {
        capabilities.push("Conditional UI");
      }
    } catch (e) {
      // Conditional UI not supported
    }

    return {
      supported: true,
      available,
      registered,
      capabilities
    };
  }
}

const attendanceService = new SimpleAttendanceService();

// ------------------ App Component ------------------
export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userType, setUserType] = useState<'student' | 'teacher'>('student');
  const [activeScreen, setActiveScreen] = useState('dashboard');
  const [showAttendanceModal, setShowAttendanceModal] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [biometricSupported, setBiometricSupported] = useState(false);
  const [showBiometricSetup, setShowBiometricSetup] = useState(false);

  // Check for session and biometric support
  useEffect(() => {
    const checkSession = async () => {
      try {
        // Check primary API session first
        if (attendanceAPI.isLoggedIn()) {
          const userData = attendanceAPI.getUserData();
          if (userData) {
            setIsLoggedIn(true);
            setUserType(userData.type || 'student');
          }
        } else if (attendanceService.isLoggedIn()) {
          // Fallback to localStorage session if API session not found
          const userData = attendanceService.getUserData();
          if (userData) {
            setIsLoggedIn(true);
            setUserType(userData.type || 'student');
          }
        }
        
        // Check biometric support with timeout
        const biometricPromise = attendanceService.isBiometricAvailable();
        const timeoutPromise = new Promise(resolve => setTimeout(() => resolve(false), 3000));
        
        const biometricAvailable = await Promise.race([biometricPromise, timeoutPromise]);
        setBiometricSupported(Boolean(biometricAvailable));
        
      } catch (error) {
        console.error('Session check failed:', error);
        // Continue with app initialization even if biometric check fails
        setBiometricSupported(false);
      } finally {
        setIsInitializing(false);
      }
    };
    
    // Small delay to ensure DOM is ready
    setTimeout(checkSession, 500);
  }, []);

  // Dark mode
  useEffect(() => {
    const savedSettings = localStorage.getItem('app_settings');
    if (savedSettings) {
      const settings = JSON.parse(savedSettings);
      setIsDarkMode(settings.darkMode || false);
    }
  }, []);

  useEffect(() => {
    if (isDarkMode) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, [isDarkMode]);

  // Notifications
  useEffect(() => {
    if (isLoggedIn && !isInitializing) {
      const showLiveClassNotification = () => {
        const subjects = ['Object Oriented Programming', 'Data Structures', 'Computer Networks'];
        const randomSubject = subjects[Math.floor(Math.random() * subjects.length)];
        
        if (userType === 'teacher') {
          // Teachers only get upcoming class notifications without attendance actions
          toast.info(`${randomSubject} class is starting soon!`, {
            description: 'Upcoming class notification',
            duration: 8000
          });
        } else {
          // Students get full notifications with attendance marking actions
          toast.info(`${randomSubject} class is starting soon!`, {
            description: 'Click to mark your attendance',
            action: {
              label: 'Mark Present',
              onClick: () => setShowAttendanceModal(true)
            },
            duration:10000
          });
        }
      };
      
      const initialTimeout = setTimeout(showLiveClassNotification, 5000);
      const interval = setInterval(showLiveClassNotification, 120000);
      return () => {
        clearTimeout(initialTimeout);
        clearInterval(interval);
      };
    }
  }, [isLoggedIn, isInitializing, userType]);

  // ------------------ Handlers ------------------
  const handleLogin = async (credentials: any) => {
    try {
      let result = null;
      let loginMethod = 'api';
      
      // Try API login first
      try {
        result = await attendanceAPI.login(credentials);
        loginMethod = 'api';
      } catch (apiError) {
        console.warn('API login failed, trying localStorage fallback:', apiError);
        // Fallback to localStorage login
        result = attendanceService.login(credentials);
        loginMethod = 'localStorage';
      }
      
      if (result && result.success) {
        setIsLoggedIn(true);
        setUserType(result.user.type);
        
        // Check if biometric is supported and not yet registered for students
        if (result.user.type === 'student' && biometricSupported && !attendanceService.isBiometricRegistered()) {
          setShowBiometricSetup(true);
        }
        
        toast.success('🔐 Login successful!', {
          description: `Welcome back, ${result.user.name}! (${loginMethod === 'api' ? 'Database' : 'Local'} mode)`
        });
      } else {
        throw new Error(result?.error || 'Login failed');
      }
    } catch (error: any) {
      console.error('Login error:', error);
      toast.error('Login failed', { 
        description: error.message || 'Please check your credentials and try again'
      });
    }
  };

  const handleLogout = () => {
    attendanceAPI.logout();
    attendanceService.logout();
    setIsLoggedIn(false);
    setUserType('student');
    setActiveScreen('dashboard');
    toast.info('👋 Logged out successfully');
  };

  const handleAttendanceSuccess = async (subject?: string) => {
    const defaultSubject = 'Object Oriented Programming';
    
    try {
      // Try API first
      if (attendanceAPI.isLoggedIn()) {
        await attendanceAPI.markAttendance({
          subjectCode: 'CS101', // Default subject code
          subjectName: subject || defaultSubject,
          verificationMethod: 'manual',
          biometricConfirmed: false
        });
      } else {
        // Fallback to localStorage
        const record = attendanceService.markAttendance(subject || defaultSubject);
      }
      
      toast.success('✅ Attendance marked successfully!', {
        description: `Recorded for ${subject || defaultSubject} at ${new Date().toLocaleTimeString()}`
      });
    } catch (error: any) {
      console.error('Attendance marking error:', error);
      // Fallback to localStorage if API fails
      const record = attendanceService.markAttendance(subject || defaultSubject);
      toast.success('✅ Attendance marked locally!', {
        description: `Recorded for ${subject || defaultSubject} at ${record.time}`
      });
    }
  };

  const handleBiometricSetup = async () => {
    const userData = attendanceService.getUserData();
    if (!userData) {
      toast.error('User data not found');
      return;
    }

    // Show loading state
    const loadingToast = toast.loading('Setting up biometric authentication...');
    
    try {
      const result = await attendanceService.registerBiometric(userData.email, userData.name);
      toast.dismiss(loadingToast);
      
      if (result.success) {
        toast.success('🔒 Biometric authentication enabled!', {
          description: 'You can now use fingerprint/face ID for attendance'
        });
        setShowBiometricSetup(false);
      } else {
        toast.error('Biometric setup failed', { 
          description: result.error || 'Please try again later'
        });
      }
    } catch (error: any) {
      toast.dismiss(loadingToast);
      toast.error('Setup failed', {
        description: error.message || 'An unexpected error occurred'
      });
    }
  };

  const handleBiometricAttendance = async (subject?: string) => {
    try {
      const result = await attendanceService.verifyBiometric();
      if (result.success) {
        // Mark attendance with biometric verification
        try {
          if (attendanceAPI.isLoggedIn()) {
            await attendanceAPI.markAttendance({
              subjectCode: 'CS101',
              subjectName: subject || "Biometric Verified Class",
              verificationMethod: 'biometric',
              biometricConfirmed: true
            });
          } else {
            attendanceService.markAttendance(subject || "Biometric Verified Class");
          }
          
          toast.success('✅ Biometric verification successful!', {
            description: 'Attendance marked via biometric authentication'
          });
        } catch (attendanceError) {
          console.error('Attendance marking after biometric failed:', attendanceError);
          // Still mark locally as fallback
          attendanceService.markAttendance(subject || "Biometric Verified Class");
          toast.success('✅ Biometric verified, marked locally!', {
            description: 'Attendance recorded with biometric verification'
          });
        }
      } else {
        toast.error("Biometric verification failed", { 
          description: result.error || "Please try manual attendance"
        });
      }
    } catch (error: any) {
      console.error('Biometric attendance error:', error);
      toast.error("Authentication error", {
        description: "Please try manual attendance or contact support"
      });
    }
  };

  const renderScreen = () => {
    if (userType === 'teacher') {
      switch (activeScreen) {
        case 'dashboard': return <AdminDashboard />;
        case 'analytics': return <AttendanceAnalytics />;
        case 'community': return <CommunityScreen userType={userType} />;
        case 'settings': return <AppSettings />;
        case 'profile': return <ProfileScreen onLogout={handleLogout} userType={userType} />;
        default: return <AdminDashboard />;
      }
    } else {
      switch (activeScreen) {
        case 'dashboard': return <DashboardScreen onShowAttendanceModal={() => setShowAttendanceModal(true)} />;
        case 'analytics': return <AttendanceAnalytics />;
        case 'community': return <CommunityScreen userType={userType} />;
        case 'settings': return <AppSettings />;
        case 'profile': return <ProfileScreen onLogout={handleLogout} userType={userType} />;
        default: return <DashboardScreen onShowAttendanceModal={() => setShowAttendanceModal(true)} />;
      }
    }
  };

  // ------------------ UI ------------------
  if (isInitializing) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
          <p>Loading your attendance app...</p>
        </div>
        <Toaster />
      </div>
    );
  }

  if (!isLoggedIn) {
    return (
      <>
        <LoginScreen onLogin={handleLogin} />
        <Toaster />
      </>
    );
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 dark:from-gray-900 dark:to-gray-800">
        {renderScreen()}
        <BottomNavigation activeScreen={activeScreen} onScreenChange={setActiveScreen} userType={userType} />
        
        <AttendanceModal
          isOpen={showAttendanceModal}
          onClose={() => setShowAttendanceModal(false)}
          onSuccess={handleAttendanceSuccess}
          onBiometricSuccess={handleBiometricAttendance}
          biometricSupported={biometricSupported && attendanceService.isBiometricRegistered()}
        />

        {/* Biometric Setup Dialog */}
        {showBiometricSetup && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 max-w-md w-full shadow-2xl border border-gray-200 dark:border-gray-700">
              <div className="text-center">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-green-100 dark:from-blue-900 dark:to-green-900 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <h3 className="text-lg font-medium mb-2 text-gray-800 dark:text-gray-100">Enable Biometric Authentication</h3>
                <p className="text-gray-600 dark:text-gray-300 mb-4 text-sm">
                  Set up fingerprint, face ID, or Windows Hello for quick and secure attendance marking
                </p>
                
                {/* Benefits list */}
                <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3 mb-6 text-left">
                  <h4 className="text-sm font-medium text-blue-800 dark:text-blue-200 mb-2">Benefits:</h4>
                  <ul className="text-xs text-blue-700 dark:text-blue-300 space-y-1">
                    <li>• Faster attendance marking</li>
                    <li>• Enhanced security</li>
                    <li>• No password required</li>
                    <li>• Works offline</li>
                  </ul>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => setShowBiometricSetup(false)}
                    className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-gray-700 dark:text-gray-300"
                  >
                    Skip for now
                  </button>
                  <button
                    onClick={handleBiometricSetup}
                    className="flex-1 px-4 py-2 bg-gradient-to-r from-blue-600 to-green-600 text-white rounded-lg hover:from-blue-700 hover:to-green-700 transition-all transform hover:scale-105"
                  >
                    Enable
                  </button>
                </div>
                
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-3">
                  Your biometric data stays secure on your device
                </p>
              </div>
            </div>
          </div>
        )}

        <NotificationCenter />
        <Toaster position="top-center" />
      </div>
    </ErrorBoundary>
  );
}
