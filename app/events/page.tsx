'use client';

import { useState, useEffect } from 'react';
import { 
  Calendar, 
  Clock, 
  MapPin, 
  Users, 
  GraduationCap, 
  Building2,
  ChevronRight,
  Filter,
  Search,
  Video,
  ExternalLink,
  Tag
} from 'lucide-react';
import { useRouter } from 'next/navigation';

interface Event {
  id: number;
  title: string;
  description: string;
  type: 'college' | 'company';
  organization: string;
  date: string;
  time: string;
  location: string;
  isVirtual: boolean;
  attendees: number;
  maxAttendees?: number;
  tags: string[];
  status: 'upcoming' | 'today' | 'live';
  registrationUrl?: string;
}

export default function EventsPage() {
  const [selectedFilter, setSelectedFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoaded, setIsLoaded] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setIsLoaded(true);
  }, []);

  const events: Event[] = [
    {
      id: 1,
      title: "Company Valuation Guest Lecture",
      description: "Join a live guest lecture from Carnegie Mellon University's Professor Dr. John Doe. Learn about company valuation, financial modeling, and investment analysis with interactive examples.",
      type: 'college',
      organization: "Carnegie Mellon University",
      date: "September 15, 2025",
      time: "2:00 PM - 3:30 PM EST",
      location: "Zoom Webinar",
      isVirtual: true,
      attendees: 342,
      maxAttendees: 500,
      tags: ["Economics", "Live Class", "Interactive"],
      status: 'upcoming',
      registrationUrl: "https://cmu.edu/register"
    },
    {
      id: 2,
      title: "Finance Corp Q&A Session",
      description: "Interactive Q&A session about Finance Corp's work culture, career opportunities, and their summer internship program. Meet current employees and learn about their rotational program.",
      type: 'company',
      organization: "Finance Corp",
      date: "September 18, 2025",
      time: "6:00 PM - 7:30 PM EST",
      location: "Microsoft Teams",
      isVirtual: true,
      attendees: 156,
      maxAttendees: 200,
      tags: ["Internships", "Career", "Q&A"],
      status: 'upcoming',
      registrationUrl: "https://financecorp.com/events"
    },
    {
      id: 3,
      title: "What Can You Do with a Finance Degree from CCAC?",
      description: "Learn about CCAC's finance program, application process, and career outcomes. Hear from current students, professors, and admissions officers about what makes their program unique.",
      type: 'college',
      organization: "CCAC",
      date: "September 20, 2025",
      time: "7:00 PM - 8:30 PM EST",
      location: "Virtual Event",
      isVirtual: true,
      attendees: 89,
      maxAttendees: 300,
      tags: ["MBA", "Graduate School", "Admissions"],
      status: 'upcoming'
    },
    {
      id: 4,
      title: "A Summer Internship at the Pittsburgh Trading Company",
      description: "A walkthrough of the type of work that you can do at Pittsburgh Trading Company in a packed summer of projects, events, mentorship, while working towards a full-time role.",
      type: 'company',
      organization: "Pittsburgh Trading Company",
      date: "September 22, 2025",
      time: "11:00 AM - 12:00 PM EST",
      location: "Zoom + Virtual Tour",
      isVirtual: true,
      attendees: 234,
      maxAttendees: 250,
      tags: ["Trading", "Technology", "Virtual Tour"],
      status: 'upcoming'
    },
  ];

  const filteredEvents = events.filter(event => {
    const matchesFilter = selectedFilter === 'All' || 
                         (selectedFilter === 'College' && event.type === 'college') ||
                         (selectedFilter === 'Company' && event.type === 'company');
    
    const matchesSearch = event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         event.organization.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         event.description.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesFilter && matchesSearch;
  });

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'live':
        return <span className="px-2 py-1 text-xs font-semibold bg-red-100 text-red-800 rounded-full">🔴 LIVE</span>;
      case 'today':
        return <span className="px-2 py-1 text-xs font-semibold bg-green-100 text-green-800 rounded-full">📅 TODAY</span>;
      default:
        return <span className="px-2 py-1 text-xs font-semibold bg-blue-100 text-blue-800 rounded-full">📅 UPCOMING</span>;
    }
  };

  const getTypeIcon = (type: string) => {
    return type === 'college' ? 
      <GraduationCap className="w-5 h-5 text-purple-600" /> : 
      <Building2 className="w-5 h-5 text-blue-600" />;
  };

  // Get the nearest upcoming event
  const getNextEvent = () => {
    const upcomingEvents = events.filter(event => event.status === 'upcoming');
    if (upcomingEvents.length === 0) return null;
    
    // Sort by date and return the earliest one
    const sortedEvents = upcomingEvents.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    return sortedEvents[0];
  };

  const nextEvent = getNextEvent();
  
  // Format date for display
  const formatNextEventDate = (dateString: string) => {
    const date = new Date(dateString);
    const month = date.toLocaleDateString('en-US', { month: 'short' });
    const day = date.getDate();
    return `${month} ${day}`;
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="pt-2 pb-2 px-4 text-center">
        <h1 className="text-3xl md:text-4xl font-extrabold mb-3 bg-clip-text text-transparent bg-gradient-to-r from-purple-600 to-blue-500">
          Upcoming Events
        </h1>
        <p className="text-lg text-gray-500 mb-6">
          Join info sessions from top colleges and companies to advance your career
        </p>
        
        {/* Stats Cards */}
        <div className="max-w-4xl mx-auto">
          <div className="grid grid-cols-3 gap-4 md:gap-8 mb-2">
            <div className="flex flex-col items-center p-4 bg-white/20 rounded-xl">
              <div className="flex items-center text-2xl font-bold text-purple-700">
                <Calendar className="w-6 h-6 mr-2" />
                {events.length}
              </div>
              <div className="text-sm text-gray-600 mt-1">Total Events</div>
              <div className="text-xs text-blue-400 mt-1">This Month</div>
            </div>
            <div className="flex flex-col items-center p-4 bg-white/20 rounded-xl">
              <div className="flex items-center text-2xl font-bold text-green-600">
                <Users className="w-6 h-6 mr-2" />
                1.2K
              </div>
              <div className="text-sm text-gray-600 mt-1">Total Attendees</div>
              <div className="text-xs text-blue-400 mt-1">All Events</div>
            </div>
            <div className="flex flex-col items-center p-4 bg-white/20 rounded-xl">
              <div className="flex items-center text-2xl font-bold text-orange-600">
                <Calendar className="w-6 h-6 mr-2" />
                {nextEvent ? formatNextEventDate(nextEvent.date) : 'TBD'}
              </div>
              <div className="text-sm text-gray-600 mt-1">Next Event</div>
              <div className="text-xs text-blue-400 mt-1">{nextEvent ? nextEvent.organization : 'Stay Tuned'}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="max-w-6xl mx-auto px-4 mb-8">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Search */}
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                <input
                  type="text"
                  placeholder="Search events, organizations, topics..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Filter buttons */}
            <div className="flex gap-2">
              {['All', 'College', 'Company'].map((filter) => (
                <button
                  key={filter}
                  onClick={() => setSelectedFilter(filter)}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    selectedFilter === filter
                      ? 'bg-purple-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  <Filter className="w-4 h-4 inline mr-1" />
                  {filter}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Events Grid */}
      <div className="max-w-6xl mx-auto px-4 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredEvents.map((event, index) => (
            <div 
              key={event.id} 
              className={`bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 transform hover:-translate-y-1 border border-gray-200 ${
                isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
              }`}
              style={{ transitionDelay: `${index * 100}ms` }}
            >
              {/* Event Header */}
              <div className="p-6 pb-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    {getTypeIcon(event.type)}
                    <span className="text-sm font-medium text-gray-600 capitalize">{event.type}</span>
                  </div>
                  {getStatusBadge(event.status)}
                </div>
                
                <h3 className="text-xl font-bold text-gray-900 mb-2">{event.title}</h3>
                <p className="text-sm font-medium text-purple-600 mb-3">{event.organization}</p>
                <p className="text-gray-600 text-sm leading-relaxed">{event.description}</p>
              </div>

              {/* Event Details */}
              <div className="px-6 pb-4">
                <div className="space-y-2">
                  <div className="flex items-center text-sm text-gray-600">
                    <Calendar className="w-4 h-4 mr-2 text-purple-500" />
                    {event.date}
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <Clock className="w-4 h-4 mr-2 text-purple-500" />
                    {event.time}
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <MapPin className="w-4 h-4 mr-2 text-purple-500" />
                    {event.location}
                    {event.isVirtual && <Video className="w-4 h-4 ml-1 text-blue-500" />}
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <Users className="w-4 h-4 mr-2 text-purple-500" />
                    {event.attendees} registered
                    {event.maxAttendees && ` / ${event.maxAttendees} max`}
                  </div>
                </div>

                {/* Tags */}
                <div className="flex flex-wrap gap-2 mt-4">
                  {event.tags.map((tag, tagIndex) => (
                    <span 
                      key={tagIndex}
                      className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full flex items-center"
                    >
                      <Tag className="w-3 h-3 mr-1" />
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Action Button */}
              <div className="px-6 pb-6">
                <button
                  onClick={() => {
                    if (event.registrationUrl) {
                      window.open(event.registrationUrl, '_blank');
                    }
                  }}
                  className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white py-3 px-4 rounded-lg font-semibold hover:from-purple-700 hover:to-blue-700 transition-all duration-200 flex items-center justify-center gap-2"
                >
                  {event.status === 'live' ? 'Join Now' : 'Register'}
                  {event.registrationUrl ? (
                    <ExternalLink className="w-4 h-4" />
                  ) : (
                    <ChevronRight className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>

        {filteredEvents.length === 0 && (
          <div className="text-center py-12">
            <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No events found</h3>
            <p className="text-gray-500">Try adjusting your search or filter criteria</p>
          </div>
        )}
      </div>
    </div>
  );
} 