'use client';

import { 
  Search, 
  MapPin, 
  GraduationCap, 
  Calendar, 
  Users, 
  Clock, 
  Video, 
  CheckCircle 
} from 'lucide-react';

export default function CollegeTab() {
  return (
    <div className="flex-1 px-5">
      {/* Search Bar */}
      <div className="relative mb-5">
        <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
          <Search className="h-5 w-5 text-gray-400" />
        </div>
        <input
          type="text"
          placeholder="Search colleges, programs..."
          className="w-full h-[50px] pl-11 pr-4 bg-gray-50 border border-gray-200 rounded-2xl text-base text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
        />
      </div>

      {/* Filter Chips */}
      <div className="flex overflow-x-auto pb-2 mb-6 scrollbar-hide">
        <div className="flex space-x-2">
          <button className="flex-shrink-0 px-4 py-2 bg-gray-50 border border-gray-200 rounded-full text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors">
            Info Sessions
          </button>
          <button className="flex-shrink-0 px-4 py-2 bg-gray-50 border border-gray-200 rounded-full text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors">
            Virtual Tours
          </button>
          <button className="flex-shrink-0 px-4 py-2 bg-gray-50 border border-gray-200 rounded-full text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors">
            Finance Programs
          </button>
          <button className="flex-shrink-0 px-4 py-2 bg-gray-50 border border-gray-200 rounded-full text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors">
            Business Schools
          </button>
          <button className="flex-shrink-0 px-4 py-2 bg-gray-50 border border-gray-200 rounded-full text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors">
            Scholarships
          </button>
        </div>
      </div>

      {/* Featured Section */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold text-gray-800">Upcoming Information Sessions</h2>
          <button className="text-sm font-medium text-purple-600 hover:text-purple-700">
            See All
          </button>
        </div>

        {/* First College Card */}
        <div className="bg-white rounded-2xl p-6 mb-4 border border-gray-100 shadow-sm">
          <div className="flex justify-between items-start mb-3">
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-1.5">Finance Program Information Session</h3>
              <p className="text-sm text-gray-600 font-medium">University of Pennsylvania</p>
            </div>
          </div>

          <div className="flex space-x-2 mb-4">
            <span className="px-3 py-1.5 bg-gray-100 rounded-xl text-sm font-medium text-gray-600">
              Virtual
            </span>
            <span className="px-3 py-1.5 bg-gray-100 rounded-xl text-sm font-medium text-gray-600">
              Finance Focus
            </span>
          </div>

          <div className="space-y-2 mb-4">
            <div className="flex items-center">
              <Calendar className="h-4 w-4 text-gray-500 mr-2.5" />
              <span className="text-sm text-gray-600">December 15, 2024 at 7:00 PM EST</span>
            </div>
            <div className="flex items-center">
              <Users className="h-4 w-4 text-gray-500 mr-2.5" />
              <span className="text-sm text-gray-600">245 students registered</span>
            </div>
            <div className="flex items-center">
              <Video className="h-4 w-4 text-gray-500 mr-2.5" />
              <span className="text-sm text-gray-600">Zoom webinar format</span>
            </div>
          </div>

          <div className="mb-5">
            <h4 className="text-base font-semibold text-gray-800 mb-3">What you'll learn:</h4>
            <div className="space-y-2">
              <div className="flex items-start">
                <CheckCircle className="h-4 w-4 text-emerald-500 mt-0.5 mr-2.5" />
                <span className="text-sm text-gray-600">Finance curriculum overview and career pathways</span>
              </div>
              <div className="flex items-start">
                <CheckCircle className="h-4 w-4 text-emerald-500 mt-0.5 mr-2.5" />
                <span className="text-sm text-gray-600">Admission requirements and application process</span>
              </div>
              <div className="flex items-start">
                <CheckCircle className="h-4 w-4 text-emerald-500 mt-0.5 mr-2.5" />
                <span className="text-sm text-gray-600">Student life and internship opportunities</span>
              </div>
            </div>
          </div>

          <button className="w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3.5 rounded-xl transition-colors">
            Register for Session
          </button>
        </div>

        {/* Second College Card */}
        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
          <div className="flex justify-between items-start mb-3">
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-1.5">Investment Banking Track Preview</h3>
              <div className="flex items-center">
                <p className="text-sm text-gray-600 font-medium">Stern School of Business - NYU</p>
                <span className="mx-1.5 text-gray-400">•</span>
                <div className="flex items-center">
                  <MapPin className="h-3.5 w-3.5 text-gray-500 mr-1" />
                  <span className="text-sm text-gray-500">New York, NY</span>
                </div>
              </div>
            </div>
            <span className="text-sm text-gray-500">Dec 18</span>
          </div>

          <div className="flex space-x-2 mb-4">
            <span className="px-3 py-1.5 bg-gray-100 rounded-xl text-sm font-medium text-gray-600">
              In-Person
            </span>
            <span className="px-3 py-1.5 bg-gray-100 rounded-xl text-sm font-medium text-gray-600">
              Investment Banking
            </span>
          </div>

          <div className="space-y-2 mb-4">
            <div className="flex items-center">
              <Calendar className="h-4 w-4 text-gray-500 mr-2.5" />
              <span className="text-sm text-gray-600">December 18, 2024 at 6:30 PM EST</span>
            </div>
            <div className="flex items-center">
              <Users className="h-4 w-4 text-gray-500 mr-2.5" />
              <span className="text-sm text-gray-600">156 students registered</span>
            </div>
            <div className="flex items-center">
              <Clock className="h-4 w-4 text-gray-500 mr-2.5" />
              <span className="text-sm text-gray-600">90 minute session</span>
            </div>
          </div>

          <div className="mb-5">
            <h4 className="text-base font-semibold text-gray-800 mb-3">Session highlights:</h4>
            <div className="space-y-2">
              <div className="flex items-start">
                <CheckCircle className="h-4 w-4 text-emerald-500 mt-0.5 mr-2.5" />
                <span className="text-sm text-gray-600">Meet current IB students and recent graduates</span>
              </div>
              <div className="flex items-start">
                <CheckCircle className="h-4 w-4 text-emerald-500 mt-0.5 mr-2.5" />
                <span className="text-sm text-gray-600">Campus tour and networking reception</span>
              </div>
            </div>
          </div>

          <button className="w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3.5 rounded-xl transition-colors">
            Register for Session
          </button>
        </div>
      </div>
    </div>
  );
} 