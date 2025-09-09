import { useState } from 'react';
import { Shield, Fingerprint, MapPin, Wifi, Bell, Eye, Lock } from 'lucide-react';
import { Card } from './ui/card';
import { Switch } from './ui/switch';
import { Button } from './ui/button';
import { Badge } from './ui/badge';

export function SecuritySettings() {
  const [settings, setSettings] = useState({
    biometricAuth: true,
    locationVerification: true,
    wifiValidation: true,
    pushNotifications: true,
    privacyMode: false,
    dataEncryption: true,
  });

  const [securityScore, setSecurityScore] = useState(95);

  const toggleSetting = async (key: keyof typeof settings) => {
    const newSettings = {
      ...settings,
      [key]: !settings[key]
    };
    
    setSettings(newSettings);
    
    // Update security score based on enabled features
    const enabledCount = Object.values(newSettings).filter(Boolean).length;
    setSecurityScore(Math.round((enabledCount / 6) * 100));
    
    try {
      // Update settings in backend
      const { attendanceService } = await import('../services/attendanceService');
      await attendanceService.updateSecuritySettings({
        biometricAuth: newSettings.biometricAuth,
        locationVerification: newSettings.locationVerification,
        wifiValidation: newSettings.wifiValidation,
        pushNotifications: newSettings.pushNotifications,
        privacyMode: newSettings.privacyMode,
        dataEncryption: newSettings.dataEncryption
      });
    } catch (error) {
      console.error('Failed to update security settings:', error);
      // Revert settings on error
      setSettings(settings);
      const originalEnabledCount = Object.values(settings).filter(Boolean).length;
      setSecurityScore(Math.round((originalEnabledCount / 6) * 100));
    }
  };

  const securityFeatures = [
    {
      key: 'biometricAuth' as const,
      icon: Fingerprint,
      title: 'Biometric Authentication',
      description: 'Use fingerprint for attendance marking',
      critical: true,
    },
    {
      key: 'locationVerification' as const,
      icon: MapPin,
      title: 'GPS Location Verification',  
      description: 'Verify you are on campus grounds',
      critical: true,
    },
    {
      key: 'wifiValidation' as const,
      icon: Wifi,
      title: 'WiFi Network Validation',
      description: 'Check connection to authorized networks',
      critical: false,
    },
    {
      key: 'pushNotifications' as const,
      icon: Bell,
      title: 'Security Notifications',
      description: 'Alerts for login attempts and attendance',
      critical: false,
    },
    {
      key: 'privacyMode' as const,
      icon: Eye,
      title: 'Enhanced Privacy Mode',
      description: 'Additional data anonymization',
      critical: false,
    },
    {
      key: 'dataEncryption' as const,
      icon: Lock,
      title: 'End-to-End Encryption',
      description: 'All data encrypted before transmission',
      critical: true,
    },
  ];

  const getSecurityScoreColor = () => {
    if (securityScore >= 90) return 'text-green-600 bg-green-50 border-green-200';
    if (securityScore >= 70) return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    return 'text-red-600 bg-red-50 border-red-200';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 p-4 pb-20">
      {/* Security Score */}
      <Card className={`p-6 mb-6 border ${getSecurityScoreColor()}`}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg mb-1">Security Score</h3>
            <p className="text-sm opacity-70">Your account protection level</p>
          </div>
          <div className="text-center">
            <div className="text-3xl mb-1">{securityScore}%</div>
            <Badge variant={securityScore >= 90 ? "default" : securityScore >= 70 ? "secondary" : "destructive"}>
              {securityScore >= 90 ? 'Excellent' : securityScore >= 70 ? 'Good' : 'Needs Improvement'}
            </Badge>
          </div>
        </div>
      </Card>

      {/* Security Features */}
      <div className="mb-6">
        <h3 className="text-lg mb-3 text-gray-800">Security & Privacy Settings</h3>
        <div className="space-y-3">
          {securityFeatures.map((feature) => {
            const Icon = feature.icon;
            const isEnabled = settings[feature.key];
            
            return (
              <Card key={feature.key} className="p-4 border-0 shadow-md">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 flex-1">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                      isEnabled ? 'bg-blue-100' : 'bg-gray-100'
                    }`}>
                      <Icon className={`w-6 h-6 ${
                        isEnabled ? 'text-blue-600' : 'text-gray-400'
                      }`} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="text-gray-800">{feature.title}</h4>
                        {feature.critical && (
                          <Badge variant="outline" className="bg-orange-50 text-orange-600 border-orange-200">
                            Critical
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-gray-500">{feature.description}</p>
                    </div>
                  </div>
                  <Switch
                    checked={isEnabled}
                    onCheckedChange={() => toggleSetting(feature.key)}
                    disabled={feature.critical && feature.key === 'dataEncryption'}
                  />
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Privacy Information */}
      <Card className="p-4 border-0 shadow-md bg-blue-50/50">
        <div className="flex items-start gap-3">
          <Shield className="w-6 h-6 text-blue-600 mt-1" />
          <div>
            <h4 className="text-gray-800 mb-2">Data Privacy Promise</h4>
            <div className="text-sm text-gray-600 space-y-1">
              <p>• Your biometric data never leaves your device</p>
              <p>• Location data is anonymized and encrypted</p>
              <p>• Attendance records comply with FERPA standards</p>
              <p>• All data transmission uses TLS 1.3 encryption</p>
            </div>
          </div>
        </div>
      </Card>

      {/* Security Actions */}
      <div className="mt-6 space-y-3">
        <Button variant="outline" className="w-full h-12 rounded-2xl border-gray-200">
          View Security Log
        </Button>
        <Button variant="outline" className="w-full h-12 rounded-2xl border-gray-200">
          Download Privacy Report
        </Button>
      </div>
    </div>
  );
}