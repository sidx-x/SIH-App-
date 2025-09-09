import { useState } from 'react';
import { User, Calendar, GraduationCap, Mail, Phone, MapPin, Award, TrendingUp, LogOut, Settings, Edit, Users, UserCog } from 'lucide-react';
import { Card } from './ui/card';
import { Avatar } from './ui/avatar';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { AccountSettings } from './AccountSettings';
import { attendanceAPI } from '../utils/supabase/client';
import { toast } from 'sonner@2.0.3';

interface ProfileScreenProps {
  onLogout?: () => void;
  userType?: 'student' | 'teacher';
}

export function ProfileScreen({ onLogout, userType = 'student' }: ProfileScreenProps = {}) {
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [showAccountSettings, setShowAccountSettings] = useState(false);
  const [editingProfile, setEditingProfile] = useState({
    name: '',
    email: '',
    phone: '',
    address: ''
  });

  // Get user data from API or localStorage
  const getUserData = () => {
    // Try API first
    if (attendanceAPI.isLoggedIn()) {
      const apiUserData = attendanceAPI.getUserData();
      if (apiUserData) {
        return {
          name: apiUserData.name,
          universityId: apiUserData.universityId || apiUserData.teacherId,
          course: apiUserData.course || apiUserData.department,
          year: apiUserData.year || apiUserData.designation,
          email: apiUserData.email,
          phone: apiUserData.phone || "+91 98765 43210",
          address: apiUserData.address || "University Campus",
          parentName: apiUserData.parentName || "N/A",
          parentPhone: apiUserData.parentPhone || "N/A",
          parentEmail: apiUserData.parentEmail || "N/A",
          avatar: apiUserData.name.split(' ').map((n: string) => n[0]).join(''),
          type: apiUserData.type
        };
      }
    }
    
    // Fallback to localStorage
    const data = localStorage.getItem('attendance_user');
    if (data) {
      const user = JSON.parse(data);
      return {
        name: user.name,
        universityId: user.universityId || user.teacherId,
        course: user.course || user.department,
        year: user.year || user.designation,
        email: user.email,
        phone: user.phone || "+91 98765 43210",
        address: user.address || "University Campus",
        parentName: user.parentName || "N/A",
        parentPhone: user.parentPhone || "N/A",
        parentEmail: user.parentEmail || "N/A",
        avatar: user.name.split(' ').map((n: string) => n[0]).join(''),
        type: user.type
      };
    }
    
    // Default fallback data
    return userType === 'teacher' ? {
      name: "Dr. Admin Teacher",
      universityId: "456789",
      course: "Computer Science",
      year: "Professor & Admin",
      email: "admin@university.edu",
      phone: "+91 99999 12345",
      address: "Faculty Quarters, University Campus",
      avatar: "AT",
      type: "teacher"
    } : {
      name: "Siddhant Wadhera",
      universityId: "s69909",
      course: "B.Tech Computer Science",
      year: "2024-25",
      email: "wadherasiddhant@gmail.com",
      phone: "+91 98765 43210",
      address: "Student Hostel, University Campus",
      parentName: "Mr. Prince Wadhera",
      parentPhone: "+91 98765 12345",
      parentEmail: "rajesh.wadhera@email.com",
      avatar: "SW",
      type: "student"
    };
  };

  const userData = getUserData();

  const handleEditProfile = () => {
    setEditingProfile({
      name: userData.name,
      email: userData.email,
      phone: userData.phone,
      address: userData.address
    });
    setShowEditProfile(true);
  };

  const handleSaveProfile = async () => {
    try {
      // Try API update first if logged in
      if (attendanceAPI.isLoggedIn()) {
        // Note: We would need an updateProfile API endpoint
        // For now, update localStorage as fallback
        console.log('API profile update would go here');
      }
      
      // Update localStorage (for both API and localStorage modes)
      const currentData = localStorage.getItem('attendance_user');
      if (currentData) {
        const user = JSON.parse(currentData);
        const updatedUser = {
          ...user,
          name: editingProfile.name,
          email: editingProfile.email,
          phone: editingProfile.phone,
          address: editingProfile.address
        };
        localStorage.setItem('attendance_user', JSON.stringify(updatedUser));
      }
      
      setShowEditProfile(false);
      toast.success('Profile updated successfully!');
      // Force a re-render by reloading the page
      window.location.reload();
    } catch (error) {
      console.error('Profile update error:', error);
      toast.error('Failed to update profile');
    }
  };

  const attendanceHistory = userType === 'teacher' ? [
    { subject: "Object Oriented Programming", total: 45, taught: 45, percentage: 100 },
    { subject: "Data Structures", total: 38, taught: 38, percentage: 100 },
    { subject: "Database Management", total: 40, taught: 38, percentage: 95 },
    { subject: "Computer Networks", total: 42, taught: 42, percentage: 100 },
  ] : [
    { subject: "DSA", total: 45, attended: 42, percentage: 93 },
    { subject: "Computer Organisation and Architecture", total: 38, attended: 35, percentage: 92 },
    { subject: "AI", total: 40, attended: 32, percentage: 80 },
    { subject: "Maths", total: 42, attended: 35, percentage: 83 },
    { subject: "Entrepreneurship", total: 35, attended: 30, percentage: 86 },
    { subject: "Object Oriented Programming", total: 40, attended: 38, percentage: 95 },
  ];

  const achievements = userType === 'teacher' ? [
    { title: "Excellence in Teaching", description: "Outstanding teacher award 2024", icon: Award },
    { title: "Research Publication", description: "Published 5 research papers this year", icon: TrendingUp },
  ] : [
    { title: "Perfect Week", description: "100% attendance for 5 consecutive days", icon: Award },
    { title: "Consistent Learner", description: "85%+ attendance for 3 months", icon: TrendingUp },
  ];

  // If showing account settings, render that component instead
  if (showAccountSettings) {
    return (
      <AccountSettings
        onBack={() => setShowAccountSettings(false)}
        userType={userType}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 dark:from-gray-900 dark:to-gray-800 p-4 pb-20">
      {/* Profile Header */}
      <Card className="p-6 mb-6 bg-gradient-to-r from-blue-400/10 to-green-400/10 dark:from-blue-900/20 dark:to-green-900/20 border-0 shadow-lg">
        <div className="flex items-center gap-4 mb-4">
          <Avatar className="w-20 h-20 bg-gradient-to-br from-blue-400 to-green-400 text-white text-xl">
            {userData.avatar}
          </Avatar>
          <div className="flex-1">
            <h1 className="text-xl mb-1 text-gray-800 dark:text-gray-100">{userData.name}</h1>
            <p className="text-gray-500 dark:text-gray-400 mb-1">{userData.universityId}</p>
            <Badge variant="secondary" className="bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300">
              {userData.year}
            </Badge>
          </div>
          <Button variant="ghost" size="sm" onClick={handleEditProfile}>
            <Edit className="w-4 h-4" />
          </Button>
        </div>
        
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <GraduationCap className="w-5 h-5 text-gray-400" />
            <span className="text-gray-600 dark:text-gray-300">{userData.course}</span>
          </div>
          <div className="flex items-center gap-3">
            <Mail className="w-5 h-5 text-gray-400" />
            <span className="text-gray-600 dark:text-gray-300">{userData.email}</span>
          </div>
          <div className="flex items-center gap-3">
            <Phone className="w-5 h-5 text-gray-400" />
            <span className="text-gray-600 dark:text-gray-300">{userData.phone}</span>
          </div>
          <div className="flex items-center gap-3">
            <MapPin className="w-5 h-5 text-gray-400" />
            <span className="text-gray-600 dark:text-gray-300">{userData.address}</span>
          </div>
        </div>
      </Card>

      {/* Parent Information - Only for students */}
      {userType === 'student' && (
        <Card className="p-6 mb-6 bg-gradient-to-r from-green-400/10 to-blue-400/10 border-0 shadow-lg">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-green-100 rounded-2xl flex items-center justify-center">
              <Users className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <h3 className="text-lg text-gray-800">Parent Information</h3>
              <p className="text-sm text-gray-500">Contact details (Read-only)</p>
            </div>
          </div>
          
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <User className="w-5 h-5 text-gray-400" />
              <span className="text-gray-600">{userData.parentName}</span>
            </div>
            <div className="flex items-center gap-3">
              <Phone className="w-5 h-5 text-gray-400" />
              <span className="text-gray-600">{userData.parentPhone}</span>
            </div>
            <div className="flex items-center gap-3">
              <Mail className="w-5 h-5 text-gray-400" />
              <span className="text-gray-600">{userData.parentEmail}</span>
            </div>
          </div>
        </Card>
      )}

      {/* Achievements */}
      <div className="mb-6">
        <h3 className="text-lg mb-3 text-gray-800">Achievements</h3>
        <div className="space-y-3">
          {achievements.map((achievement, index) => (
            <Card key={index} className="p-4 border-0 shadow-md">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-yellow-100 rounded-2xl flex items-center justify-center">
                  <achievement.icon className="w-6 h-6 text-yellow-600" />
                </div>
                <div className="flex-1">
                  <h4 className="text-gray-800 mb-1">{achievement.title}</h4>
                  <p className="text-sm text-gray-500">{achievement.description}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Attendance/Teaching History */}
      <div className="mb-6">
        <h3 className="text-lg mb-3 text-gray-800">
          {userType === 'teacher' ? 'Teaching Record' : 'Subject-wise Attendance'}
        </h3>
        <div className="space-y-3">
          {attendanceHistory.map((subject, index) => (
            <Card key={index} className="p-4 border-0 shadow-md">
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-gray-800">{subject.subject}</h4>
                <Badge 
                  variant={subject.percentage >= 90 ? "default" : subject.percentage >= 75 ? "secondary" : "destructive"}
                  className={
                    subject.percentage >= 90 ? "bg-green-100 text-green-700" :
                    subject.percentage >= 75 ? "bg-yellow-100 text-yellow-700" :
                    "bg-red-100 text-red-700"
                  }
                >
                  {subject.percentage}%
                </Badge>
              </div>
              <div className="flex items-center justify-between text-sm text-gray-500">
                {userType === 'teacher' ? (
                  <>
                    <span>Classes Taught: {(subject as any).taught}/{subject.total}</span>
                    <span>Remaining: {subject.total - (subject as any).taught}</span>
                  </>
                ) : (
                  <>
                    <span>Present: {(subject as any).attended}/{subject.total}</span>
                    <span>Absent: {subject.total - (subject as any).attended}</span>
                  </>
                )}
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                <div 
                  className={`h-2 rounded-full transition-all duration-300 ${
                    subject.percentage >= 90 ? 'bg-green-400' :
                    subject.percentage >= 75 ? 'bg-yellow-400' :
                    'bg-red-400'
                  }`}
                  style={{ width: `${subject.percentage}%` }}
                ></div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Quick Stats */}
      <Card className="p-4 border-0 shadow-md mb-6">
        <h3 className="text-lg mb-4 text-gray-800">Quick Stats</h3>
        <div className="grid grid-cols-2 gap-4">
          {userType === 'teacher' ? (
            <>
              <div className="text-center">
                <div className="text-2xl text-green-600 mb-1">98%</div>
                <div className="text-sm text-gray-500">Classes Completed</div>
              </div>
              <div className="text-center">
                <div className="text-2xl text-blue-600 mb-1">4</div>
                <div className="text-sm text-gray-500">Subjects</div>
              </div>
              <div className="text-center">
                <div className="text-2xl text-purple-600 mb-1">163</div>
                <div className="text-sm text-gray-500">Classes Taught</div>
              </div>
              <div className="text-center">
                <div className="text-2xl text-orange-600 mb-1">2</div>
                <div className="text-sm text-gray-500">Pending Classes</div>
              </div>
            </>
          ) : (
            <>
              <div className="text-center">
                <div className="text-2xl text-green-600 mb-1">87%</div>
                <div className="text-sm text-gray-500">Overall Attendance</div>
              </div>
              <div className="text-center">
                <div className="text-2xl text-blue-600 mb-1">6</div>
                <div className="text-sm text-gray-500">Subjects</div>
              </div>
              <div className="text-center">
                <div className="text-2xl text-purple-600 mb-1">182</div>
                <div className="text-sm text-gray-500">Classes Attended</div>
              </div>
              <div className="text-center">
                <div className="text-2xl text-orange-600 mb-1">28</div>
                <div className="text-sm text-gray-500">Classes Missed</div>
              </div>
            </>
          )}
        </div>
      </Card>

      {/* Account Actions */}
      <div className="space-y-3">
        <Card className="p-4 border-0 shadow-md">
          <Button
            variant="ghost"
            onClick={() => setShowAccountSettings(true)}
            className="w-full justify-start gap-3 h-12 text-gray-700 hover:bg-blue-50 dark:text-gray-300 dark:hover:bg-blue-900/50"
          >
            <UserCog className="w-5 h-5" />
            Account Settings
          </Button>
        </Card>

        <Card className="p-4 border-0 shadow-md">
          <Button
            variant="ghost"
            onClick={handleEditProfile}
            className="w-full justify-start gap-3 h-12 text-gray-700 hover:bg-green-50 dark:text-gray-300 dark:hover:bg-green-900/50"
          >
            <Edit className="w-5 h-5" />
            {userType === 'teacher' ? 'Edit Academic Details' : 'Edit Profile Information'}
          </Button>
        </Card>
        
        <Card className="p-4 border-0 shadow-md">
          <Button
            variant="ghost"
            onClick={onLogout}
            className="w-full justify-start gap-3 h-12 text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/50"
          >
            <LogOut className="w-5 h-5" />
            Sign Out
          </Button>
        </Card>
      </div>

      {/* Edit Profile Dialog */}
      <Dialog open={showEditProfile} onOpenChange={setShowEditProfile}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Profile</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1 block">Full Name</label>
              <Input
                placeholder="Enter your full name"
                value={editingProfile.name}
                onChange={(e) => setEditingProfile({ ...editingProfile, name: e.target.value })}
              />
            </div>
            
            <div>
              <label className="text-sm font-medium mb-1 block">Email Address</label>
              <Input
                type="email"
                placeholder="Enter your email"
                value={editingProfile.email}
                onChange={(e) => setEditingProfile({ ...editingProfile, email: e.target.value })}
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-1 block">Phone Number</label>
              <Input
                type="tel"
                placeholder="Enter your phone number"
                value={editingProfile.phone}
                onChange={(e) => setEditingProfile({ ...editingProfile, phone: e.target.value })}
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-1 block">Address</label>
              <Textarea
                placeholder="Enter your address"
                value={editingProfile.address}
                onChange={(e) => setEditingProfile({ ...editingProfile, address: e.target.value })}
                rows={3}
              />
            </div>

            <div className="flex gap-2 pt-4">
              <Button variant="outline" onClick={() => setShowEditProfile(false)} className="flex-1">
                Cancel
              </Button>
              <Button onClick={handleSaveProfile} className="flex-1">
                Save Changes
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

    </div>
  );
}