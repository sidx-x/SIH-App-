import { useState, useEffect } from 'react';
import { Settings, Bell, Shield, Moon, Sun, Vibrate, Volume2, Fingerprint, Trash2, Plus } from 'lucide-react';
import { Card } from './ui/card';
import { Switch } from './ui/switch';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { toast } from 'sonner@2.0.3';

interface AppSettings {
  notifications: boolean;
  darkMode: boolean;
  soundEffects: boolean;
  vibration: boolean;
  biometricAuth: boolean;
  locationTracking: boolean;
  autoMarkAttendance: boolean;
}

export function AppSettings() {
  const [settings, setSettings] = useState<AppSettings>({
    notifications: true,
    darkMode: false,
    soundEffects: true,
    vibration: true,
    biometricAuth: true,
    locationTracking: true,
    autoMarkAttendance: false
  });

  const [biometricInfo, setBiometricInfo] = useState<any>(null);
  const [biometricSupported, setBiometricSupported] = useState(false);

  useEffect(() => {
    // Load settings from localStorage
    const savedSettings = localStorage.getItem('app_settings');
    if (savedSettings) {
      const loadedSettings = JSON.parse(savedSettings);
      setSettings(loadedSettings);
      
      // Apply dark mode state on load
      if (loadedSettings.darkMode) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    }

    // Check biometric status
    checkBiometricStatus();
  }, []);

  const checkBiometricStatus = async () => {
    // Check if WebAuthn is supported
    const supported = window.PublicKeyCredential && 
                     navigator.credentials && 
                     navigator.credentials.create &&
                     navigator.credentials.get;
    
    setBiometricSupported(supported);

    // Check if biometric is registered
    const credentialInfo = localStorage.getItem("biometric_credential");
    if (credentialInfo) {
      setBiometricInfo(JSON.parse(credentialInfo));
    }
  };

  const updateSetting = (key: keyof AppSettings, value: boolean) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);
    localStorage.setItem('app_settings', JSON.stringify(newSettings));
    
    // Apply dark mode immediately if that's what was changed
    if (key === 'darkMode') {
      if (value) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    }
    
    toast.success('Settings updated', {
      description: `${key.charAt(0).toUpperCase() + key.slice(1)} ${value ? 'enabled' : 'disabled'}`
    });
  };

  const resetSettings = () => {
    const defaultSettings = {
      notifications: true,
      darkMode: false,
      soundEffects: true,
      vibration: true,
      biometricAuth: true,
      locationTracking: true,
      autoMarkAttendance: false
    };
    setSettings(defaultSettings);
    localStorage.setItem('app_settings', JSON.stringify(defaultSettings));
    toast.success('Settings reset to default');
  };

  const handleRemoveBiometric = () => {
    localStorage.removeItem("biometric_credential");
    localStorage.removeItem("biometric_registered");
    setBiometricInfo(null);
    toast.success('Biometric authentication removed', {
      description: 'You can re-enable it anytime from login'
    });
  };

  const handleSetupBiometric = async () => {
    try {
      // This would trigger the biometric setup flow
      // In a real app, you'd call the registration function here
      toast.info('Please log out and log back in to set up biometric authentication');
    } catch (error) {
      toast.error('Failed to setup biometric authentication');
    }
  };

  const settingItems = [
    {
      key: 'notifications' as keyof AppSettings,
      label: 'Push Notifications',
      description: 'Receive class reminders and updates',
      icon: Bell,
      color: 'text-blue-600'
    },
    {
      key: 'soundEffects' as keyof AppSettings,
      label: 'Sound Effects',
      description: 'Play sounds for interactions',
      icon: Volume2,
      color: 'text-green-600'
    },
    {
      key: 'vibration' as keyof AppSettings,
      label: 'Vibration',
      description: 'Haptic feedback for actions',
      icon: Vibrate,
      color: 'text-purple-600'
    },
    {
      key: 'biometricAuth' as keyof AppSettings,
      label: 'Biometric Authentication',
      description: 'Use fingerprint for attendance',
      icon: Shield,
      color: 'text-red-600'
    },
    {
      key: 'locationTracking' as keyof AppSettings,
      label: 'Location Verification',
      description: 'Verify classroom location',
      icon: Settings,
      color: 'text-orange-600'
    },
    {
      key: 'autoMarkAttendance' as keyof AppSettings,
      label: 'Auto Mark Attendance',
      description: 'Automatically mark when in class',
      icon: Settings,
      color: 'text-indigo-600'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 dark:from-gray-900 dark:to-gray-800 p-4 pb-20">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 bg-gray-100 rounded-2xl flex items-center justify-center">
          <Settings className="w-6 h-6 text-gray-600" />
        </div>
        <div>
          <h1 className="text-xl text-gray-800 dark:text-white">App Settings</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Customize your experience</p>
        </div>
      </div>

      {/* Theme Toggle */}
      <Card className="p-4 border-0 shadow-md mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {settings.darkMode ? (
              <Moon className="w-5 h-5 text-gray-600" />
            ) : (
              <Sun className="w-5 h-5 text-yellow-600" />
            )}
            <div>
              <h4 className="text-gray-800">Dark Mode</h4>
              <p className="text-sm text-gray-500">Switch to dark theme</p>
            </div>
          </div>
          <Switch
            checked={settings.darkMode}
            onCheckedChange={(checked) => updateSetting('darkMode', checked)}
          />
        </div>
      </Card>

      {/* Biometric Authentication Section */}
      <Card className="p-4 border-0 shadow-md mb-6">
        <div className="flex items-center gap-3 mb-4">
          <Fingerprint className="w-5 h-5 text-blue-600" />
          <div>
            <h4 className="text-gray-800 dark:text-gray-100">Biometric Authentication</h4>
            <p className="text-sm text-gray-500 dark:text-gray-400">Manage fingerprint and face ID</p>
          </div>
        </div>

        {biometricSupported ? (
          <div className="space-y-3">
            {biometricInfo ? (
              <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-3">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Badge variant="default" className="bg-green-600">Active</Badge>
                    <span className="text-sm text-green-700 dark:text-green-300">Biometric Enabled</span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleRemoveBiometric}
                    className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
                <div className="text-xs text-green-600 dark:text-green-400 space-y-1">
                  <p>• Registered: {new Date(biometricInfo.registeredAt).toLocaleDateString()}</p>
                  <p>• User: {biometricInfo.userName}</p>
                  <p>• Credential ID: {biometricInfo.id.substring(0, 20)}...</p>
                </div>
              </div>
            ) : (
              <div className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-700 dark:text-gray-300">Not Set Up</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Enable for faster attendance</p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleSetupBiometric}
                    className="border-blue-200 text-blue-600 hover:bg-blue-50 dark:border-blue-800 dark:text-blue-400"
                  >
                    <Plus className="w-4 h-4 mr-1" />
                    Setup
                  </Button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-3">
            <p className="text-sm text-yellow-700 dark:text-yellow-300">
              Biometric authentication is not supported on this device or browser
            </p>
          </div>
        )}
      </Card>

      {/* Settings List */}
      <div className="space-y-3 mb-6">
        {settingItems.filter(item => item.key !== 'biometricAuth').map((item) => (
          <Card key={item.key} className="p-4 border-0 shadow-md">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <item.icon className={`w-5 h-5 ${item.color}`} />
                <div className="flex-1">
                  <h4 className="text-gray-800 dark:text-gray-100">{item.label}</h4>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{item.description}</p>
                </div>
              </div>
              <Switch
                checked={settings[item.key]}
                onCheckedChange={(checked) => updateSetting(item.key, checked)}
              />
            </div>
          </Card>
        ))}
      </div>

      {/* Actions */}
      <div className="space-y-3">
        <Card className="p-4 border-0 shadow-md">
          <Button
            onClick={resetSettings}
            variant="outline"
            className="w-full h-12 rounded-xl border-gray-200 text-gray-700"
          >
            Reset to Default Settings
          </Button>
        </Card>

        <Card className="p-4 border-0 shadow-md bg-blue-50/50">
          <div className="text-center">
            <h4 className="text-gray-800 mb-2">Need Help?</h4>
            <p className="text-sm text-gray-600 mb-3">
              Contact support for assistance with app settings
            </p>
            <Button
              variant="outline"
              className="border-blue-200 text-blue-600 hover:bg-blue-50"
            >
              Contact Support
            </Button>
          </div>
        </Card>
      </div>

      {/* Version Info */}
      <div className="text-center mt-6 text-xs text-gray-400">
        Attendance App v2.1.0
      </div>
    </div>
  );
}