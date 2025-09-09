import { Home, Calendar, User, BarChart3, Users, Settings } from 'lucide-react';

interface BottomNavigationProps {
  activeScreen: string;
  onScreenChange: (screen: string) => void;
  userType?: 'student' | 'teacher';
}

export function BottomNavigation({ activeScreen, onScreenChange, userType = 'student' }: BottomNavigationProps) {
  const navItems = userType === 'teacher' ? [
    { id: 'dashboard', icon: Home, label: 'Admin' },
    { id: 'analytics', icon: BarChart3, label: 'Analytics' },
    { id: 'community', icon: Users, label: 'Community' },
    { id: 'profile', icon: User, label: 'Profile' },
  ] : [
    { id: 'dashboard', icon: Home, label: 'Home' },
    { id: 'analytics', icon: BarChart3, label: 'Analytics' },
    { id: 'community', icon: Users, label: 'Community' },
    { id: 'settings', icon: Settings, label: 'Settings' },
    { id: 'profile', icon: User, label: 'Profile' },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-sm border-t border-gray-200 px-4 py-2 safe-area-bottom">
      <div className="flex items-center justify-around max-w-md mx-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeScreen === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => onScreenChange(item.id)}
              className={`flex flex-col items-center gap-1 ${navItems.length > 4 ? 'p-1 px-2' : 'p-2'} rounded-2xl transition-all duration-200 ${
                isActive 
                  ? 'bg-gradient-to-r from-blue-400/20 to-green-400/20' 
                  : 'hover:bg-gray-100'
              }`}
            >
              <Icon 
                className={`w-6 h-6 transition-colors ${
                  isActive ? 'text-blue-500' : 'text-gray-400'
                }`} 
              />
              <span 
                className={`text-xs transition-colors ${
                  isActive ? 'text-blue-500' : 'text-gray-400'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}