import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Users, BookOpen, Calendar, Plus, Trash2, UserPlus, Clock, MapPin, Edit, CalendarDays, GraduationCap } from 'lucide-react';
import { StudentManagement } from './StudentManagement';
import { toast } from 'sonner@2.0.3';

export function AdminDashboard() {
  const [students, setStudents] = useState([]);

  // Load students on component mount and when localStorage changes
  useEffect(() => {
    const loadStudents = () => {
      const storedStudents = localStorage.getItem('system_students');
      if (storedStudents) {
        setStudents(JSON.parse(storedStudents));
      } else {
        // Default students
        const defaultStudents = [
          { id: '1', name: 'Siddhant Wadhera', rollNumber: '0436AL241015', course: 'B.Tech CS' },
          { id: '2', name: 'John Doe', rollNumber: '0436AL241016', course: 'B.Tech CS' },
          { id: '3', name: 'Jane Smith', rollNumber: '0436AL241017', course: 'B.Tech CS' },
        ];
        setStudents(defaultStudents);
        localStorage.setItem('system_students', JSON.stringify(defaultStudents));
      }
    };
    
    loadStudents();
    
    // Listen for storage changes (when new students are added)
    const handleStorageChange = () => {
      loadStudents();
    };
    
    window.addEventListener('storage', handleStorageChange);
    
    // Also listen for custom event from StudentManagement
    const handleStudentUpdate = () => {
      loadStudents();
    };
    
    window.addEventListener('studentsUpdated', handleStudentUpdate);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('studentsUpdated', handleStudentUpdate);
    };
  }, []);

  const [attendanceRecords, setAttendanceRecords] = useState([
    { id: '1', studentName: 'Siddhant Wadhera', subject: 'Object Oriented Programming', date: '2024-03-01', status: 'Present' },
    { id: '2', studentName: 'John Doe', subject: 'Data Structures', date: '2024-03-01', status: 'Present' },
    { id: '3', studentName: 'Jane Smith', subject: 'Database Management', date: '2024-03-01', status: 'Absent' },
  ]);

  const [selectedStudent, setSelectedStudent] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  // Schedule Management States
  const [schedules, setSchedules] = useState([
    { 
      id: '1', 
      subject: 'Object Oriented Programming', 
      room: 'CS-205', 
      startTime: '09:00', 
      endTime: '10:30', 
      day: 'Monday',
      professor: 'Dr. Admin Teacher',
      semester: '5th',
      isActive: true
    },
    { 
      id: '2', 
      subject: 'Data Structures', 
      room: 'CS-101', 
      startTime: '11:00', 
      endTime: '12:30', 
      day: 'Monday',
      professor: 'Dr. Admin Teacher',
      semester: '5th',
      isActive: true
    },
    { 
      id: '3', 
      subject: 'Database Management', 
      room: 'CS-301', 
      startTime: '14:00', 
      endTime: '15:30', 
      day: 'Tuesday',
      professor: 'Dr. Admin Teacher',
      semester: '5th',
      isActive: true
    },
    { 
      id: '4', 
      subject: 'Computer Networks', 
      room: 'CS-203', 
      startTime: '09:00', 
      endTime: '10:30', 
      day: 'Wednesday',
      professor: 'Dr. Admin Teacher',
      semester: '5th',
      isActive: true
    },
    { 
      id: '5', 
      subject: 'Software Engineering', 
      room: 'CS-401', 
      startTime: '11:00', 
      endTime: '12:30', 
      day: 'Thursday',
      professor: 'Dr. Admin Teacher',
      semester: '5th',
      isActive: true
    }
  ]);

  const [scheduleForm, setScheduleForm] = useState({
    subject: '',
    room: '',
    startTime: '',
    endTime: '',
    day: '',
    semester: '5th'
  });

  const [isAddingSchedule, setIsAddingSchedule] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState(null);

  const subjects = [
    'Object Oriented Programming',
    'Data Structures',
    'Database Management',
    'Computer Networks',
    'Software Engineering'
  ];

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const rooms = ['CS-101', 'CS-102', 'CS-201', 'CS-202', 'CS-203', 'CS-205', 'CS-301', 'CS-401'];
  const semesters = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th'];

  const handleAddAttendance = () => {
    if (!selectedStudent || !selectedSubject) {
      toast.error('Please select student and subject');
      return;
    }

    const student = students.find(s => s.id === selectedStudent);
    const newRecord = {
      id: Date.now().toString(),
      studentName: student?.name || '',
      subject: selectedSubject,
      date: selectedDate,
      status: 'Present'
    };

    setAttendanceRecords([...attendanceRecords, newRecord]);
    toast.success('Attendance added successfully!');
    
    // Reset form
    setSelectedStudent('');
    setSelectedSubject('');
  };

  const handleRemoveAttendance = (recordId: string) => {
    setAttendanceRecords(attendanceRecords.filter(r => r.id !== recordId));
    toast.success('Attendance record removed');
  };

  // Schedule Management Functions
  const handleAddSchedule = () => {
    if (!scheduleForm.subject || !scheduleForm.room || !scheduleForm.startTime || !scheduleForm.endTime || !scheduleForm.day) {
      toast.error('Please fill all required fields');
      return;
    }

    // Check for time conflicts
    const hasConflict = schedules.some(schedule => 
      schedule.day === scheduleForm.day && 
      schedule.room === scheduleForm.room &&
      schedule.isActive &&
      (
        (scheduleForm.startTime >= schedule.startTime && scheduleForm.startTime < schedule.endTime) ||
        (scheduleForm.endTime > schedule.startTime && scheduleForm.endTime <= schedule.endTime) ||
        (scheduleForm.startTime <= schedule.startTime && scheduleForm.endTime >= schedule.endTime)
      )
    );

    if (hasConflict) {
      toast.error('Time slot conflict! Please choose a different time or room.');
      return;
    }

    const newSchedule = {
      id: Date.now().toString(),
      ...scheduleForm,
      professor: 'Dr. Admin Teacher',
      isActive: true
    };

    setSchedules([...schedules, newSchedule]);
    setScheduleForm({
      subject: '',
      room: '',
      startTime: '',
      endTime: '',
      day: '',
      semester: '5th'
    });
    setIsAddingSchedule(false);
    toast.success('Class scheduled successfully!');
  };

  const handleEditSchedule = (schedule) => {
    setEditingSchedule(schedule);
    setScheduleForm({
      subject: schedule.subject,
      room: schedule.room,
      startTime: schedule.startTime,
      endTime: schedule.endTime,
      day: schedule.day,
      semester: schedule.semester
    });
  };

  const handleUpdateSchedule = () => {
    if (!scheduleForm.subject || !scheduleForm.room || !scheduleForm.startTime || !scheduleForm.endTime || !scheduleForm.day) {
      toast.error('Please fill all required fields');
      return;
    }

    const updatedSchedules = schedules.map(schedule =>
      schedule.id === editingSchedule.id
        ? { ...schedule, ...scheduleForm }
        : schedule
    );

    setSchedules(updatedSchedules);
    setEditingSchedule(null);
    setScheduleForm({
      subject: '',
      room: '',
      startTime: '',
      endTime: '',
      day: '',
      semester: '5th'
    });
    toast.success('Schedule updated successfully!');
  };

  const handleDeleteSchedule = (scheduleId: string) => {
    setSchedules(schedules.filter(s => s.id !== scheduleId));
    toast.success('Schedule deleted successfully!');
  };

  const toggleScheduleStatus = (scheduleId: string) => {
    setSchedules(schedules.map(schedule =>
      schedule.id === scheduleId
        ? { ...schedule, isActive: !schedule.isActive }
        : schedule
    ));
    toast.success('Schedule status updated');
  };

  const getTodaySchedule = () => {
    const today = new Date().toLocaleDateString('en-US', { weekday: 'long' });
    return schedules.filter(schedule => schedule.day === today && schedule.isActive)
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
  };

  const getUpcomingClasses = () => {
    const now = new Date();
    const currentTime = now.getHours().toString().padStart(2, '0') + ':' + now.getMinutes().toString().padStart(2, '0');
    const today = now.toLocaleDateString('en-US', { weekday: 'long' });
    
    return schedules.filter(schedule => 
      schedule.isActive && 
      ((schedule.day === today && schedule.startTime > currentTime) || 
       (schedule.day !== today))
    ).slice(0, 3);
  };

  const totalStudents = students.length;
  const todayAttendance = attendanceRecords.filter(r => r.date === new Date().toISOString().split('T')[0]).length;
  const attendanceRate = Math.round((todayAttendance / totalStudents) * 100);
  const activeSchedules = schedules.filter(s => s.isActive).length;

  return (
    <div className="p-4 pb-20 space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Admin Dashboard</h1>
        <p className="text-gray-600 dark:text-gray-300">Manage schedules, attendance and student records</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-4 gap-3">
        <Card className="bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
          <CardContent className="p-3 text-center">
            <Users className="w-6 h-6 text-blue-600 dark:text-blue-400 mx-auto mb-1" />
            <p className="text-lg font-bold text-blue-800 dark:text-blue-100">{totalStudents}</p>
            <p className="text-xs text-blue-600 dark:text-blue-300">Students</p>
          </CardContent>
        </Card>

        <Card className="bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800">
          <CardContent className="p-3 text-center">
            <Calendar className="w-6 h-6 text-green-600 dark:text-green-400 mx-auto mb-1" />
            <p className="text-lg font-bold text-green-800 dark:text-green-100">{todayAttendance}</p>
            <p className="text-xs text-green-600 dark:text-green-300">Present</p>
          </CardContent>
        </Card>

        <Card className="bg-purple-50 dark:bg-purple-900/20 border-purple-200 dark:border-purple-800">
          <CardContent className="p-3 text-center">
            <BookOpen className="w-6 h-6 text-purple-600 dark:text-purple-400 mx-auto mb-1" />
            <p className="text-lg font-bold text-purple-800 dark:text-purple-100">{attendanceRate}%</p>
            <p className="text-xs text-purple-600 dark:text-purple-300">Rate</p>
          </CardContent>
        </Card>

        <Card className="bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800">
          <CardContent className="p-3 text-center">
            <CalendarDays className="w-6 h-6 text-orange-600 dark:text-orange-400 mx-auto mb-1" />
            <p className="text-lg font-bold text-orange-800 dark:text-orange-100">{activeSchedules}</p>
            <p className="text-xs text-orange-600 dark:text-orange-300">Classes</p>
          </CardContent>
        </Card>
      </div>

      {/* Today's Schedule Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="w-5 h-5" />
            Today's Schedule
          </CardTitle>
        </CardHeader>
        <CardContent>
          {getTodaySchedule().length > 0 ? (
            <div className="space-y-3">
              {getTodaySchedule().map(schedule => (
                <div key={schedule.id} className="flex items-center justify-between p-3 bg-gradient-to-r from-blue-50 to-green-50 dark:from-blue-900/20 dark:to-green-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                  <div className="flex-1">
                    <p className="font-medium text-gray-800 dark:text-gray-100">{schedule.subject}</p>
                    <div className="flex items-center gap-4 mt-1">
                      <p className="text-sm text-gray-600 dark:text-gray-300 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {schedule.startTime} - {schedule.endTime}
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-300 flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {schedule.room}
                      </p>
                    </div>
                  </div>
                  <Badge variant={schedule.isActive ? 'default' : 'secondary'}>
                    {schedule.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 dark:text-gray-400 text-center py-4">No classes scheduled for today</p>
          )}
        </CardContent>
      </Card>

      {/* Main Content Tabs */}
      <Tabs defaultValue="attendance" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="attendance">Attendance</TabsTrigger>
          <TabsTrigger value="schedule">Schedule</TabsTrigger>
          <TabsTrigger value="students">Students</TabsTrigger>
        </TabsList>

        <TabsContent value="attendance" className="space-y-6">
          {/* Add Attendance Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserPlus className="w-5 h-5" />
                Add Attendance Record
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 block">Student</label>
                  <Select value={selectedStudent} onValueChange={setSelectedStudent}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a student" />
                    </SelectTrigger>
                    <SelectContent>
                      {students.map(student => (
                        <SelectItem key={student.id} value={student.id}>
                          {student.name} ({student.rollNumber})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 block">Subject</label>
                  <Select value={selectedSubject} onValueChange={setSelectedSubject}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a subject" />
                    </SelectTrigger>
                    <SelectContent>
                      {subjects.map(subject => (
                        <SelectItem key={subject} value={subject}>
                          {subject}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 block">Date</label>
                  <Input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="w-full"
                  />
                </div>
              </div>

              <Button onClick={handleAddAttendance} className="w-full">
                <Plus className="w-4 h-4 mr-2" />
                Add Attendance
              </Button>
            </CardContent>
          </Card>

          {/* Recent Attendance Records */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Attendance Records</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {attendanceRecords.slice(0, 10).map(record => (
                  <div key={record.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <div className="flex-1">
                      <p className="font-medium text-gray-800 dark:text-gray-100">{record.studentName}</p>
                      <p className="text-sm text-gray-600 dark:text-gray-300">{record.subject}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{record.date}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={record.status === 'Present' ? 'default' : 'destructive'}>
                        {record.status}
                      </Badge>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRemoveAttendance(record.id)}
                        className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="schedule" className="space-y-6">
          {/* Add Schedule Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CalendarDays className="w-5 h-5" />
                  Class Schedule Management
                </div>
                <Dialog open={isAddingSchedule || !!editingSchedule} onOpenChange={(open) => {
                  if (!open) {
                    setIsAddingSchedule(false);
                    setEditingSchedule(null);
                    setScheduleForm({
                      subject: '',
                      room: '',
                      startTime: '',
                      endTime: '',
                      day: '',
                      semester: '5th'
                    });
                  }
                }}>
                  <DialogTrigger asChild>
                    <Button onClick={() => setIsAddingSchedule(true)}>
                      <Plus className="w-4 h-4 mr-2" />
                      Add Schedule
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-md">
                    <DialogHeader>
                      <DialogTitle>
                        {editingSchedule ? 'Edit Schedule' : 'Add New Schedule'}
                      </DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <label className="text-sm font-medium mb-1 block">Subject</label>
                        <Select 
                          value={scheduleForm.subject} 
                          onValueChange={(value) => setScheduleForm({...scheduleForm, subject: value})}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select subject" />
                          </SelectTrigger>
                          <SelectContent>
                            {subjects.map(subject => (
                              <SelectItem key={subject} value={subject}>
                                {subject}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-sm font-medium mb-1 block">Day</label>
                          <Select 
                            value={scheduleForm.day} 
                            onValueChange={(value) => setScheduleForm({...scheduleForm, day: value})}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Day" />
                            </SelectTrigger>
                            <SelectContent>
                              {days.map(day => (
                                <SelectItem key={day} value={day}>
                                  {day}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        <div>
                          <label className="text-sm font-medium mb-1 block">Room</label>
                          <Select 
                            value={scheduleForm.room} 
                            onValueChange={(value) => setScheduleForm({...scheduleForm, room: value})}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Room" />
                            </SelectTrigger>
                            <SelectContent>
                              {rooms.map(room => (
                                <SelectItem key={room} value={room}>
                                  {room}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-sm font-medium mb-1 block">Start Time</label>
                          <Input
                            type="time"
                            value={scheduleForm.startTime}
                            onChange={(e) => setScheduleForm({...scheduleForm, startTime: e.target.value})}
                          />
                        </div>

                        <div>
                          <label className="text-sm font-medium mb-1 block">End Time</label>
                          <Input
                            type="time"
                            value={scheduleForm.endTime}
                            onChange={(e) => setScheduleForm({...scheduleForm, endTime: e.target.value})}
                          />
                        </div>
                      </div>

                      <div>
                        <label className="text-sm font-medium mb-1 block">Semester</label>
                        <Select 
                          value={scheduleForm.semester} 
                          onValueChange={(value) => setScheduleForm({...scheduleForm, semester: value})}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Semester" />
                          </SelectTrigger>
                          <SelectContent>
                            {semesters.map(semester => (
                              <SelectItem key={semester} value={semester}>
                                {semester}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="flex gap-2 pt-4">
                        <Button 
                          onClick={editingSchedule ? handleUpdateSchedule : handleAddSchedule}
                          className="flex-1"
                        >
                          {editingSchedule ? 'Update' : 'Add'} Schedule
                        </Button>
                        <Button 
                          variant="outline" 
                          onClick={() => {
                            setIsAddingSchedule(false);
                            setEditingSchedule(null);
                            setScheduleForm({
                              subject: '',
                              room: '',
                              startTime: '',
                              endTime: '',
                              day: '',
                              semester: '5th'
                            });
                          }}
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {schedules.length > 0 ? (
                  schedules.map(schedule => (
                    <div key={schedule.id} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="font-medium text-gray-800 dark:text-gray-100">{schedule.subject}</h3>
                          <Badge variant="outline">{schedule.semester} Semester</Badge>
                        </div>
                        <div className="grid grid-cols-2 gap-4 text-sm text-gray-600 dark:text-gray-300">
                          <div className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {schedule.day}
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {schedule.startTime} - {schedule.endTime}
                          </div>
                          <div className="flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {schedule.room}
                          </div>
                          <div className="flex items-center gap-1">
                            <Badge variant={schedule.isActive ? 'default' : 'secondary'}>
                              {schedule.isActive ? 'Active' : 'Inactive'}
                            </Badge>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEditSchedule(schedule)}
                          className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleScheduleStatus(schedule.id)}
                          className="text-yellow-600 hover:text-yellow-800 dark:text-yellow-400 dark:hover:text-yellow-300"
                        >
                          {schedule.isActive ? '⏸️' : '▶️'}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteSchedule(schedule.id)}
                          className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500 dark:text-gray-400 text-center py-8">No schedules created yet. Add your first class schedule!</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Weekly Schedule Overview */}
          <Card>
            <CardHeader>
              <CardTitle>Weekly Schedule Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-4">
                {days.map(day => {
                  const daySchedules = schedules.filter(s => s.day === day && s.isActive)
                    .sort((a, b) => a.startTime.localeCompare(b.startTime));
                  
                  return (
                    <div key={day} className="border rounded-lg p-3">
                      <h4 className="font-medium text-gray-800 dark:text-gray-100 mb-2">{day}</h4>
                      {daySchedules.length > 0 ? (
                        <div className="space-y-2">
                          {daySchedules.map(schedule => (
                            <div key={schedule.id} className="flex items-center justify-between text-sm bg-gray-100 dark:bg-gray-700 rounded p-2">
                              <span className="font-medium">{schedule.subject}</span>
                              <div className="flex items-center gap-3 text-gray-600 dark:text-gray-300">
                                <span>{schedule.startTime} - {schedule.endTime}</span>
                                <span>{schedule.room}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-gray-500 dark:text-gray-400 text-sm">No classes scheduled</p>
                      )}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="students" className="space-y-6">
          <StudentManagement />
        </TabsContent>
      </Tabs>
    </div>
  );
}