import { useState, useEffect } from 'react';
import { Bell, X, Clock, Calendar, Award } from 'lucide-react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';

interface Notification {
  id: string;
  type: 'reminder' | 'achievement' | 'warning' | 'info';
  title: string;
  message: string;
  time: string;
  read: boolean;
}

export function NotificationCenter() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    // Generate some sample notifications
    const sampleNotifications: Notification[] = [
      {
        id: '1',
        type: 'reminder',
        title: 'Upcoming Class',
        message: 'Data Structures class starts in 30 minutes in CS-101',
        time: '30m ago',
        read: false
      },
      {
        id: '2',
        type: 'achievement',
        title: 'Perfect Week!',
        message: 'You maintained 100% attendance this week. Great job!',
        time: '2h ago',
        read: false
      },
      {
        id: '3',
        type: 'info',
        title: 'Attendance Updated',
        message: 'Your attendance for Object Oriented Programming has been recorded',
        time: '1d ago',
        read: true
      }
    ];
    setNotifications(sampleNotifications);
  }, []);

  const unreadCount = notifications.filter(n => !n.read).length;

  const markAsRead = (id: string) => {
    setNotifications(prev => 
      prev.map(n => n.id === id ? { ...n, read: true } : n)
    );
  };

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'reminder': return Clock;
      case 'achievement': return Award;
      case 'warning': return Bell;
      default: return Calendar;
    }
  };

  const getIconColor = (type: string) => {
    switch (type) {
      case 'reminder': return 'text-blue-600 bg-blue-100';
      case 'achievement': return 'text-green-600 bg-green-100';
      case 'warning': return 'text-yellow-600 bg-yellow-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  if (!isOpen) {
    return (
      <div className="fixed top-4 right-4 z-40">
        <Button
          onClick={() => setIsOpen(true)}
          className="relative w-12 h-12 rounded-full bg-white shadow-lg border border-gray-200 hover:bg-gray-50"
          variant="ghost"
        >
          <Bell className="w-6 h-6 text-gray-600" />
          {unreadCount > 0 && (
            <Badge className="absolute -top-1 -right-1 w-5 h-5 p-0 flex items-center justify-center bg-red-500 text-white text-xs">
              {unreadCount}
            </Badge>
          )}
        </Button>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/20 backdrop-blur-sm z-50 flex justify-end">
      <div className="w-full max-w-sm bg-white h-full shadow-2xl overflow-hidden">
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-lg text-gray-800">Notifications</h2>
            <Button
              onClick={() => setIsOpen(false)}
              variant="ghost"
              className="w-8 h-8 p-0"
            >
              <X className="w-5 h-5" />
            </Button>
          </div>
          {unreadCount > 0 && (
            <Button
              onClick={markAllAsRead}
              variant="ghost"
              className="text-blue-600 text-sm p-0 h-auto mt-2"
            >
              Mark all as read
            </Button>
          )}
        </div>

        <div className="overflow-y-auto h-full pb-20">
          {notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-32 text-gray-500">
              <Bell className="w-8 h-8 mb-2" />
              <p>No notifications</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {notifications.map((notification) => {
                const Icon = getIcon(notification.type);
                const iconColor = getIconColor(notification.type);
                
                return (
                  <div
                    key={notification.id}
                    className={`p-4 cursor-pointer hover:bg-gray-50 ${
                      !notification.read ? 'bg-blue-50/30' : ''
                    }`}
                    onClick={() => markAsRead(notification.id)}
                  >
                    <div className="flex gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${iconColor}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm text-gray-900 truncate">
                            {notification.title}
                          </h4>
                          {!notification.read && (
                            <div className="w-2 h-2 bg-blue-500 rounded-full" />
                          )}
                        </div>
                        <p className="text-xs text-gray-600 mt-1">
                          {notification.message}
                        </p>
                        <p className="text-xs text-gray-400 mt-1">
                          {notification.time}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}