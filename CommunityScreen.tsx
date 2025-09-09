import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Calendar, MapPin, User, Plus, Users, Megaphone } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface CommunityScreenProps {
  userType: 'student' | 'teacher';
}

export function CommunityScreen({ userType }: CommunityScreenProps) {
  const [events, setEvents] = useState([
    {
      id: '1',
      title: 'Tech Fest 2024',
      description: 'Annual technology festival with coding competitions, workshops, and guest lectures.',
      date: '2024-03-15',
      time: '09:00 AM',
      venue: 'Main Auditorium',
      organizer: 'Computer Science Department',
      type: 'event',
      status: 'upcoming',
      attendees: 156
    },
    {
      id: '2',
      title: 'Industry Expert Session',
      description: 'Session on "Future of AI and Machine Learning" by industry experts.',
      date: '2024-03-10',
      time: '02:00 PM',
      venue: 'Conference Hall',
      organizer: 'Dr. Admin Teacher',
      type: 'seminar',
      status: 'upcoming',
      attendees: 89
    },
    {
      id: '3',
      title: 'Career Guidance Workshop',
      description: 'Workshop on resume building, interview preparation, and career planning.',
      date: '2024-03-20',
      time: '10:00 AM',
      venue: 'Seminar Hall',
      organizer: 'Placement Cell',
      type: 'workshop',
      status: 'upcoming',
      attendees: 234
    }
  ]);

  const [showCreateEvent, setShowCreateEvent] = useState(false);
  const [newEvent, setNewEvent] = useState({
    title: '',
    description: '',
    date: '',
    time: '',
    venue: '',
    type: 'event'
  });

  const handleCreateEvent = () => {
    if (!newEvent.title || !newEvent.description || !newEvent.date || !newEvent.time || !newEvent.venue) {
      toast.error('Please fill in all fields');
      return;
    }

    const event = {
      id: Date.now().toString(),
      ...newEvent,
      organizer: userType === 'teacher' ? 'Dr. Admin Teacher' : 'Student Committee',
      status: 'upcoming',
      attendees: 0
    };

    setEvents([event, ...events]);
    setNewEvent({ title: '', description: '', date: '', time: '', venue: '', type: 'event' });
    setShowCreateEvent(false);
    toast.success('Event created successfully!');
  };

  const handleJoinEvent = (eventId: string) => {
    setEvents(events.map(event => 
      event.id === eventId 
        ? { ...event, attendees: event.attendees + 1 }
        : event
    ));
    toast.success('Successfully joined the event!');
  };

  const getEventTypeColor = (type: string) => {
    switch (type) {
      case 'event': return 'bg-blue-100 text-blue-800';
      case 'seminar': return 'bg-green-100 text-green-800';
      case 'workshop': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="p-4 pb-20 space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <h1 className="text-2xl font-bold text-gray-800">Community</h1>
        <p className="text-gray-600">Stay updated with campus events and activities</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4">
        <Card className="bg-gradient-to-r from-blue-50 to-blue-100 border-blue-200">
          <CardContent className="p-4 text-center">
            <Calendar className="w-8 h-8 text-blue-600 mx-auto mb-2" />
            <p className="text-xl font-bold text-blue-800">{events.length}</p>
            <p className="text-sm text-blue-600">Upcoming Events</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-green-50 to-green-100 border-green-200">
          <CardContent className="p-4 text-center">
            <Users className="w-8 h-8 text-green-600 mx-auto mb-2" />
            <p className="text-xl font-bold text-green-800">{events.reduce((sum, event) => sum + event.attendees, 0)}</p>
            <p className="text-sm text-green-600">Total Attendees</p>
          </CardContent>
        </Card>
      </div>

      {/* Create Event Button (Teachers only) */}
      {userType === 'teacher' && (
        <Dialog open={showCreateEvent} onOpenChange={setShowCreateEvent}>
          <DialogTrigger asChild>
            <Button className="w-full">
              <Plus className="w-4 h-4 mr-2" />
              Create New Event
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Create New Event</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-1 block">Event Title</label>
                <Input
                  placeholder="Enter event title"
                  value={newEvent.title}
                  onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                />
              </div>
              
              <div>
                <label className="text-sm font-medium mb-1 block">Description</label>
                <Textarea
                  placeholder="Enter event description"
                  value={newEvent.description}
                  onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })}
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-sm font-medium mb-1 block">Date</label>
                  <Input
                    type="date"
                    value={newEvent.date}
                    onChange={(e) => setNewEvent({ ...newEvent, date: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Time</label>
                  <Input
                    type="time"
                    value={newEvent.time}
                    onChange={(e) => setNewEvent({ ...newEvent, time: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-medium mb-1 block">Venue</label>
                <Input
                  placeholder="Enter venue"
                  value={newEvent.venue}
                  onChange={(e) => setNewEvent({ ...newEvent, venue: e.target.value })}
                />
              </div>

              <Button onClick={handleCreateEvent} className="w-full">
                Create Event
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Events List */}
      <div className="space-y-4">
        {events.map(event => (
          <Card key={event.id} className="hover:shadow-md transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-lg">{event.title}</CardTitle>
                  <Badge className={`${getEventTypeColor(event.type)} mt-1 w-fit`}>
                    {event.type.charAt(0).toUpperCase() + event.type.slice(1)}
                  </Badge>
                </div>
                <Megaphone className="w-5 h-5 text-gray-400" />
              </div>
            </CardHeader>
            
            <CardContent className="space-y-3">
              <p className="text-gray-600 text-sm">{event.description}</p>
              
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Calendar className="w-4 h-4" />
                  {event.date} at {event.time}
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <MapPin className="w-4 h-4" />
                  {event.venue}
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <User className="w-4 h-4" />
                  Organized by {event.organizer}
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Users className="w-4 h-4" />
                  {event.attendees} attendees
                </div>
              </div>

              {userType === 'student' && (
                <Button 
                  onClick={() => handleJoinEvent(event.id)}
                  className="w-full mt-3"
                  variant="outline"
                >
                  Join Event
                </Button>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}