import { useState, useEffect } from 'react';
import { Fingerprint, Check, X, Shield, MapPin, Wifi, Clock, AlertTriangle } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { LocationService } from './LocationService';
import { Progress } from './ui/progress';

interface AttendanceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (subject?: string) => void;
  onBiometricSuccess?: (subject?: string) => void;
  biometricSupported?: boolean;
}

type AttendanceStage = 'selection' | 'location' | 'biometric' | 'authenticating' | 'success' | 'error';

export function AttendanceModal({ isOpen, onClose, onSuccess, onBiometricSuccess, biometricSupported = false }: AttendanceModalProps) {
  const [stage, setStage] = useState<AttendanceStage>('selection');
  const [pulseAnimation, setPulseAnimation] = useState(false);
  const [locationVerified, setLocationVerified] = useState(false);
  const [verificationMethod, setVerificationMethod] = useState('');
  const [progress, setProgress] = useState(0);
  const [selectedSubject, setSelectedSubject] = useState('Object Oriented Programming');
  const [attendanceMethod, setAttendanceMethod] = useState<'biometric' | 'manual'>('biometric');

  const availableSubjects = [
    'Object Oriented Programming',
    'Data Structures',  
    'Database Management',
    'Computer Networks',
    'Software Engineering'
  ];

  const subjectDetails = {
    'Object Oriented Programming': { room: 'CS-205', professor: 'Prof. Johnson' },
    'Data Structures': { room: 'CS-101', professor: 'Dr. Smith' },
    'Database Management': { room: 'CS-301', professor: 'Prof. Wilson' },
    'Computer Networks': { room: 'CS-203', professor: 'Dr. Brown' },
    'Software Engineering': { room: 'CS-401', professor: 'Prof. Davis' }
  };

  useEffect(() => {
    if (isOpen) {
      setStage('selection');
      setPulseAnimation(false);
      setLocationVerified(false);
      setProgress(0);
      setSelectedSubject('Object Oriented Programming');
    }
  }, [isOpen]);

  const handleLocationVerified = (verified: boolean, method: string) => {
    setLocationVerified(verified);
    setVerificationMethod(method);
    
    if (verified) {
      setTimeout(() => {
        if (biometricSupported && attendanceMethod === 'biometric') {
          setStage('biometric');
        } else {
          handleMarkAttendance();
        }
      }, 1000);
    } else {
      setStage('error');
    }
  };

  const handleSubjectSelected = () => {
    setStage('location');
  };

  const handleBiometricAuth = async () => {
    try {
      if (onBiometricSuccess) {
        await onBiometricSuccess(selectedSubject);
        setStage('success');
        setTimeout(() => {
          onClose();
        }, 2000);
      }
    } catch (error) {
      console.error('Biometric authentication failed:', error);
      setStage('error');
    }
  };

  const handleManualFallback = () => {
    setAttendanceMethod('manual');
    handleMarkAttendance();
  };

  const handleMarkAttendance = async () => {
    setStage('authenticating');
    setPulseAnimation(true);
    setProgress(0);
    
    // Simulate biometric authentication with progress
    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          return 100;
        }
        return prev + 10;
      });
    }, 200);
    
    try {
      // Simulate authentication process
      await new Promise(resolve => setTimeout(resolve, 2500));
      
      clearInterval(progressInterval);
      setProgress(100);
      setPulseAnimation(false);
      
      setStage('success');
      
      setTimeout(() => {
        onSuccess(selectedSubject);
        onClose();
      }, 2000);
      
    } catch (error) {
      console.error('Attendance marking error:', error);
      setStage('error');
      setTimeout(() => {
        setPulseAnimation(false);
      }, 1000);
    }
  };

  if (!isOpen) return null;

  const currentSubjectDetails = subjectDetails[selectedSubject as keyof typeof subjectDetails];

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-md p-6 bg-white border-0 shadow-2xl">
        <div className="text-center">
          {stage === 'selection' && (
            <>
              <div className="w-20 h-20 bg-gradient-to-br from-blue-400 to-green-400 rounded-full flex items-center justify-center mx-auto mb-6">
                <Clock className="w-10 h-10 text-white" />
              </div>
              <h2 className="text-xl mb-4 text-gray-800">Mark Attendance</h2>
              
              {/* Subject Selector */}
              <div className="mb-6">
                <label className="block text-sm text-gray-600 mb-3">Select Subject</label>
                <select 
                  value={selectedSubject}
                  onChange={(e) => setSelectedSubject(e.target.value)}
                  className="w-full p-4 border border-gray-200 rounded-xl bg-gray-50 text-gray-800 text-center"
                >
                  {availableSubjects.map(subject => (
                    <option key={subject} value={subject}>{subject}</option>
                  ))}
                </select>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
                <div className="text-sm space-y-1">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Room:</span>
                    <span className="text-gray-800">{currentSubjectDetails.room}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Professor:</span>
                    <span className="text-gray-800">{currentSubjectDetails.professor}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Time:</span>
                    <span className="text-gray-800">{new Date().toLocaleTimeString()}</span>
                  </div>
                </div>
              </div>
              
              {/* Authentication Method Selection */}
              {biometricSupported && (
                <div className="mb-6">
                  <label className="block text-sm text-gray-600 mb-3">Authentication Method</label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => setAttendanceMethod('biometric')}
                      className={`p-3 rounded-xl border-2 transition-all ${
                        attendanceMethod === 'biometric'
                          ? 'border-blue-400 bg-blue-50 text-blue-700'
                          : 'border-gray-200 bg-gray-50 text-gray-600'
                      }`}
                    >
                      <Fingerprint className="w-5 h-5 mx-auto mb-1" />
                      <div className="text-xs">Biometric</div>
                    </button>
                    <button
                      onClick={() => setAttendanceMethod('manual')}
                      className={`p-3 rounded-xl border-2 transition-all ${
                        attendanceMethod === 'manual'
                          ? 'border-blue-400 bg-blue-50 text-blue-700'
                          : 'border-gray-200 bg-gray-50 text-gray-600'
                      }`}
                    >
                      <Shield className="w-5 h-5 mx-auto mb-1" />
                      <div className="text-xs">Manual</div>
                    </button>
                  </div>
                </div>
              )}

              <Button
                onClick={handleSubjectSelected}
                className="w-full h-12 bg-gradient-to-r from-blue-400 to-green-400 hover:from-blue-500 hover:to-green-500 text-white rounded-2xl mb-4"
              >
                Continue to Verification
              </Button>
              
              <Button
                variant="outline"
                onClick={onClose}
                className="w-full h-12 rounded-2xl border-gray-200"
              >
                Cancel
              </Button>
            </>
          )}

          {stage === 'location' && (
            <>
              <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <MapPin className="w-10 h-10 text-blue-500" />
              </div>
              <h2 className="text-xl mb-2 text-gray-800">Verifying Location</h2>
              <p className="text-gray-500 mb-4">Ensuring you're in {currentSubjectDetails.room}</p>
              <p className="text-sm text-gray-400 mb-4">{selectedSubject}</p>
              
              <LocationService onLocationVerified={handleLocationVerified} />
              
              <Button
                variant="outline"
                onClick={onClose}
                className="w-full h-12 rounded-2xl border-gray-200 mt-4"
              >
                Cancel
              </Button>
            </>
          )}

          {stage === 'biometric' && (
            <>
              <div className="w-20 h-20 bg-gradient-to-br from-blue-400 to-green-400 rounded-full flex items-center justify-center mx-auto mb-6">
                <Fingerprint className="w-10 h-10 text-white" />
              </div>
              <h2 className="text-xl mb-2 text-gray-800">Biometric Authentication</h2>
              <p className="text-gray-500 mb-2">{selectedSubject}</p>
              <p className="text-sm text-gray-400 mb-6">
                Please use your fingerprint, face ID, or Windows Hello to verify your identity
              </p>
              
              <div className="space-y-3">
                <Button
                  onClick={handleBiometricAuth}
                  className="w-full h-12 bg-gradient-to-r from-blue-400 to-green-400 hover:from-blue-500 hover:to-green-500 text-white rounded-2xl"
                >
                  <Fingerprint className="w-5 h-5 mr-2" />
                  Use Biometric Authentication
                </Button>
                
                <Button
                  variant="outline"
                  onClick={handleManualFallback}
                  className="w-full h-12 rounded-2xl border-gray-200"
                >
                  Use Manual Verification
                </Button>
                
                <Button
                  variant="outline"
                  onClick={onClose}
                  className="w-full h-12 rounded-2xl border-gray-200"
                >
                  Cancel
                </Button>
              </div>
            </>
          )}

          {stage === 'authenticating' && (
            <>
              <div className={`w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6 transition-all duration-300 ${
                pulseAnimation ? 'scale-110 bg-blue-200' : 'scale-100'
              }`}>
                {attendanceMethod === 'biometric' ? (
                  <Fingerprint className={`w-10 h-10 text-blue-500 transition-all duration-300 ${
                    pulseAnimation ? 'scale-110' : 'scale-100'
                  }`} />
                ) : (
                  <Shield className={`w-10 h-10 text-blue-500 transition-all duration-300 ${
                    pulseAnimation ? 'scale-110' : 'scale-100'
                  }`} />
                )}
              </div>
              <h2 className="text-xl mb-2 text-gray-800">Authenticating...</h2>
              <p className="text-gray-500 mb-2">{selectedSubject}</p>
              <p className="text-sm text-gray-400 mb-4">
                {attendanceMethod === 'biometric' ? 'Processing biometric data' : 'Manual security verification'}
              </p>
              
              <div className="mb-6">
                <Progress value={progress} className="h-2 mb-2" />
                <p className="text-xs text-gray-400">Security verification: {progress}%</p>
              </div>
              
              <div className="space-y-2 mb-6 text-sm">
                <div className={`flex items-center gap-2 ${progress > 30 ? 'text-green-600' : 'text-gray-400'}`}>
                  <div className={`w-2 h-2 rounded-full ${progress > 30 ? 'bg-green-400' : 'bg-gray-300'}`}></div>
                  Location verified
                </div>
                <div className={`flex items-center gap-2 ${progress > 60 ? 'text-green-600' : 'text-gray-400'}`}>
                  <div className={`w-2 h-2 rounded-full ${progress > 60 ? 'bg-green-400' : 'bg-gray-300'}`}></div>
                  {attendanceMethod === 'biometric' ? 'Biometric scanning' : 'Identity verification'}
                </div>
                <div className={`flex items-center gap-2 ${progress > 90 ? 'text-green-600' : 'text-gray-400'}`}>
                  <div className={`w-2 h-2 rounded-full ${progress > 90 ? 'bg-green-400' : 'bg-gray-300'}`}></div>
                  Recording attendance
                </div>
              </div>
            </>
          )}

          {stage === 'success' && (
            <>
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Check className="w-10 h-10 text-green-500" />
              </div>
              <h2 className="text-xl mb-2 text-gray-800">Attendance Marked!</h2>
              <p className="text-gray-500 mb-2">Successfully marked present</p>
              <div className="bg-green-50 border border-green-200 rounded-2xl p-4 mb-6">
                <div className="text-sm space-y-1">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Student:</span>
                    <span className="text-gray-800">Siddhant Wadhera</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Subject:</span>
                    <span className="text-gray-800">{selectedSubject}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Room:</span>
                    <span className="text-gray-800">{currentSubjectDetails.room}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Time:</span>
                    <span className="text-gray-800">{new Date().toLocaleTimeString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Security:</span>
                    <span className="text-green-600">✓ Verified</span>
                  </div>
                </div>
              </div>
            </>
          )}

          {stage === 'error' && (
            <>
              <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <AlertTriangle className="w-10 h-10 text-red-500" />
              </div>
              <h2 className="text-xl mb-2 text-gray-800">Verification Failed</h2>
              <p className="text-gray-500 mb-6">
                {!locationVerified 
                  ? 'Unable to verify your location. Please ensure you are in the classroom or connected to campus WiFi.'
                  : 'Authentication failed. Please try again.'}
              </p>
              
              <Button
                onClick={() => setStage('location')}
                className="w-full h-12 bg-gradient-to-r from-blue-400 to-green-400 hover:from-blue-500 hover:to-green-500 text-white rounded-2xl mb-4"
              >
                Try Again
              </Button>
              
              <Button
                variant="outline"
                onClick={onClose}
                className="w-full h-12 rounded-2xl border-gray-200"
              >
                Cancel
              </Button>
            </>
          )}
        </div>
      </Card>
    </div>
  );
}