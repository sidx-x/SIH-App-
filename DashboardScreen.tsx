import { Calendar, BarChart3, Clock, MapPin, Users } from 'lucide-react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Progress } from './ui/progress';
import { QuickStats } from './QuickStats';

interface DashboardScreenProps {
  onShowAttendanceModal: () => void;
}

export function DashboardScreen({ onShowAttendanceModal }: DashboardScreenProps) {
  const attendancePercentage = 85;
  const upcomingLectures = [
    {
      id: 1,
      subject: "DSA",
      time: "10:00 AM",
      room: "CS-101",
      professor: "Dr. Smith",
      status: "upcoming"
    },
    {
      id: 2,
      subject: "Object Oriented Programming",
      time: "2:00 PM", 
      room: "CS-205",
      professor: "Prof. Johnson",
      status: "live"
    }
  ];

  const recentAttendance = [
    { date: "Today", subjects: 3, attended: 3 },
    { date: "Yesterday", subjects: 4, attended: 4 },
    { date: "Mon", subjects: 3, attended: 3 },
    { date: "Fri", subjects: 2, attended: 2 },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 dark:from-gray-900 dark:to-gray-800 p-4 pb-20">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl mb-1 text-gray-800 dark:text-white">Good Morning, Siddhant!</h1>
        <p className="text-gray-500 dark:text-gray-400">Ready for another productive day?</p>
      </div>

      {/* Attendance Overview Card */}
      <Card className="p-6 mb-6 bg-gradient-to-r from-blue-400/10 to-green-400/10 border-0 shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg mb-1 text-gray-800">Attendance Overview</h3>
            <p className="text-sm text-gray-500">This semester</p>
          </div>
          <div className="bg-white/50 p-3 rounded-2xl">
            <BarChart3 className="w-6 h-6 text-blue-500" />
          </div>
        </div>
        
        <div className="mb-4">
          <div className="flex justify-between items-center mb-2">
            <span className="text-2xl text-gray-800">{attendancePercentage}%</span>
            <span className="text-sm text-gray-500">Target: 75%</span>
          </div>
          <Progress value={attendancePercentage} className="h-2" />
        </div>
        
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-sm text-gray-500">Total</p>
            <p className="text-lg text-gray-800">52</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Present</p>
            <p className="text-lg text-green-600">44</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Absent</p>
            <p className="text-lg text-red-500">8</p>
          </div>
        </div>
      </Card>

      {/* Upcoming Lectures */}
      <div className="mb-6">
        <h3 className="text-lg mb-3 text-gray-800">Today's Schedule</h3>
        <div className="space-y-3">
          {upcomingLectures.map((lecture) => (
            <Card key={lecture.id} className="p-4 border-0 shadow-md">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="text-gray-800">{lecture.subject}</h4>
                    {lecture.status === 'live' && (
                      <div className="px-2 py-1 bg-green-100 text-green-600 rounded-full text-xs">
                        Live Now
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <div className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {lecture.time}
                    </div>
                    <div className="flex items-center gap-1">
                      <MapPin className="w-4 h-4" />
                      {lecture.room}
                    </div>
                  </div>
                  <p className="text-sm text-gray-500 mt-1">{lecture.professor}</p>
                </div>
                {lecture.status === 'live' && (
                  <Button
                    onClick={onShowAttendanceModal}
                    className="bg-green-500 hover:bg-green-600 text-white rounded-xl px-4 py-2"
                  >
                    Mark Present
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Quick Stats */}
      <QuickStats />

      {/* Mini Calendar/Recent Activity */}
      <Card className="p-4 border-0 shadow-md">
        <div className="flex items-center gap-2 mb-4">
          <Calendar className="w-5 h-5 text-blue-500" />
          <h3 className="text-lg text-gray-800">Recent Activity</h3>
        </div>
        <div className="space-y-3">
          {recentAttendance.map((day, index) => (
            <div key={index} className="flex items-center justify-between">
              <span className="text-sm text-gray-600">{day.date}</span>
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-500">{day.attended}/{day.subjects}</span>
                <div className={`w-3 h-3 rounded-full ${
                  day.attended === day.subjects ? 'bg-green-400' : 
                  day.attended === 0 ? 'bg-red-400' : 'bg-yellow-400'
                }`}></div>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}