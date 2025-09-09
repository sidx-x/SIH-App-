import { useState, useEffect } from 'react';
import { MapPin, Wifi, AlertTriangle, CheckCircle } from 'lucide-react';
import { Card } from './ui/card';

interface LocationServiceProps {
  onLocationVerified: (verified: boolean, method: string) => void;
}

interface LocationData {
  latitude: number;
  longitude: number;
  accuracy: number;
}

export function LocationService({ onLocationVerified }: LocationServiceProps) {
  const [locationStatus, setLocationStatus] = useState<'checking' | 'verified' | 'failed' | 'unavailable'>('checking');
  const [verificationMethod, setVerificationMethod] = useState<'gps' | 'wifi' | 'none'>('none');
  const [locationData, setLocationData] = useState<LocationData | null>(null);
  const [wifiNetwork, setWifiNetwork] = useState<string>('');

  // Campus boundaries (example coordinates)
  const CAMPUS_BOUNDARIES = {
    center: { lat: 28.6139, lng: 77.2090 }, // Example: Delhi
    radius: 500 // 500 meters
  };

  const AUTHORIZED_WIFI_NETWORKS = [
    'UniversityWiFi',
    'Campus-Network',
    'CS-Building-WiFi',
    'Library-WiFi'
  ];

  useEffect(() => {
    checkLocationAndWiFi();
  }, []);

  const checkLocationAndWiFi = async () => {
    try {
      // First, try WiFi verification (simulated)
      const wifiVerification = await checkWiFiNetwork();
      if (wifiVerification.success) {
        setVerificationMethod('wifi');
        setWifiNetwork(wifiVerification.network);
        setLocationStatus('verified');
        onLocationVerified(true, 'WiFi Network');
        return;
      }

      // If WiFi fails, try GPS
      const gpsVerification = await checkGPSLocation();
      if (gpsVerification.success) {
        setVerificationMethod('gps');
        setLocationData(gpsVerification.location);
        setLocationStatus('verified');
        onLocationVerified(true, 'GPS Location');
      } else {
        setLocationStatus('failed');
        onLocationVerified(false, 'Location verification failed');
      }
    } catch (error) {
      setLocationStatus('failed');
      onLocationVerified(false, 'Location services unavailable');
    }
  };

  const checkWiFiNetwork = async (): Promise<{ success: boolean; network: string }> => {
    // Simulate WiFi network detection
    return new Promise((resolve) => {
      setTimeout(() => {
        // Simulate finding an authorized network 70% of the time
        const isConnectedToAuthorizedNetwork = Math.random() > 0.3;
        if (isConnectedToAuthorizedNetwork) {
          const randomNetwork = AUTHORIZED_WIFI_NETWORKS[Math.floor(Math.random() * AUTHORIZED_WIFI_NETWORKS.length)];
          resolve({ success: true, network: randomNetwork });
        } else {
          resolve({ success: false, network: '' });
        }
      }, 1000);
    });
  };

  const checkGPSLocation = async (): Promise<{ success: boolean; location: LocationData | null }> => {
    return new Promise((resolve) => {
      if (!navigator.geolocation) {
        resolve({ success: false, location: null });
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location: LocationData = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy
          };

          // Check if location is within campus boundaries
          const distance = calculateDistance(
            location.latitude,
            location.longitude,
            CAMPUS_BOUNDARIES.center.lat,
            CAMPUS_BOUNDARIES.center.lng
          );

          const isWithinCampus = distance <= CAMPUS_BOUNDARIES.radius;
          resolve({ 
            success: isWithinCampus, 
            location: isWithinCampus ? location : null 
          });
        },
        () => {
          resolve({ success: false, location: null });
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 300000
        }
      );
    });
  };

  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371e3; // Earth's radius in meters
    const φ1 = (lat1 * Math.PI) / 180;
    const φ2 = (lat2 * Math.PI) / 180;
    const Δφ = ((lat2 - lat1) * Math.PI) / 180;
    const Δλ = ((lon2 - lon1) * Math.PI) / 180;

    const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c;
  };

  const getStatusIcon = () => {
    switch (locationStatus) {
      case 'checking':
        return <div className="animate-spin w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full" />;
      case 'verified':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'failed':
        return <AlertTriangle className="w-5 h-5 text-red-500" />;
      default:
        return <AlertTriangle className="w-5 h-5 text-gray-400" />;
    }
  };

  const getStatusText = () => {
    switch (locationStatus) {
      case 'checking':
        return 'Verifying location...';
      case 'verified':
        return verificationMethod === 'wifi' 
          ? `Connected to ${wifiNetwork}` 
          : 'Location verified (On Campus)';
      case 'failed':
        return 'Location verification failed';
      default:
        return 'Location services unavailable';
    }
  };

  const getStatusColor = () => {
    switch (locationStatus) {
      case 'verified':
        return 'bg-green-50 border-green-200';
      case 'failed':
        return 'bg-red-50 border-red-200';
      default:
        return 'bg-blue-50 border-blue-200';
    }
  };

  return (
    <Card className={`p-4 border ${getStatusColor()} transition-all duration-300`}>
      <div className="flex items-center gap-3">
        {verificationMethod === 'wifi' ? (
          <Wifi className="w-5 h-5 text-blue-500" />
        ) : (
          <MapPin className="w-5 h-5 text-blue-500" />
        )}
        
        <div className="flex-1">
          <div className="flex items-center gap-2">
            {getStatusIcon()}
            <span className="text-sm font-medium text-gray-700">
              {getStatusText()}
            </span>
          </div>
          
          {locationStatus === 'verified' && locationData && (
            <p className="text-xs text-gray-500 mt-1">
              Accuracy: ±{Math.round(locationData.accuracy)}m
            </p>
          )}
        </div>
      </div>
    </Card>
  );
}