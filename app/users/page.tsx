'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Users,
  Search,
  Filter,
  GraduationCap,
  Briefcase,
  Star,
  Eye,
  MessageSquare
} from 'lucide-react';
import { supabase, getAllUserProfiles } from '@/utils/supabase';

// User profile interface for the list
interface UserProfile {
  user_id: string;
  first_name: string;
  last_name: string;
  email: string;
  username: string;
  user_type: string;
  university: string;
  degree_major: string;
  graduation_year_end: number;
  current_level: number;
  total_challenges_completed: number;
  total_lessons_completed: number;
  professional_experience: any[];
  skills: string[];
  industries_of_interest: string[];
  company_name?: string;
  profile_picture_url?: string;
}

// Match score interface
interface MatchScore {
  jobTitle: string;
  companyName: string;
  score: number;
  reasons: string[];
}

export default function UsersPage() {
  const router = useRouter();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'all'>('all');
  const [sortBy, setSortBy] = useState<'name' | 'university' | 'level' | 'match'>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  // Mock job postings for match scores (replace with real data later)
  const mockJobPostings = [
    { id: '1', title: 'Investment Banking Analyst', company: 'Goldman Sachs' },
    { id: '2', title: 'Private Equity Associate', company: 'Blackstone' },
    { id: '3', title: 'Consulting Analyst', company: 'McKinsey' },
    { id: '4', title: 'Software Engineer', company: 'Google' },
    { id: '5', title: 'Data Scientist', company: 'Amazon' },
  ];

  // Generate mock match scores for each user
  const generateMatchScores = (user: UserProfile): MatchScore[] => {
    const scores: MatchScore[] = [];
    
    mockJobPostings.forEach(job => {
      let score = Math.floor(Math.random() * 40) + 60; // 60-100 range
      const reasons: string[] = [];
      
      // Adjust score based on user characteristics
      if (user.university && user.university.toLowerCase().includes('harvard')) {
        score += 10;
        reasons.push('Top-tier university');
      }
      
      if (user.current_level && user.current_level > 50) {
        score += 5;
        reasons.push('High competition level');
      }
      
      if (user.total_challenges_completed && user.total_challenges_completed > 10) {
        score += 5;
        reasons.push('Strong challenge performance');
      }
      
      if (user.skills && user.skills.length > 5) {
        score += 3;
        reasons.push('Diverse skill set');
      }
      
      // Cap at 100
      score = Math.min(score, 100);
      
      scores.push({
        jobTitle: job.title,
        companyName: job.company,
        score,
        reasons
      });
    });
    
    return scores.sort((a, b) => b.score - a.score);
  };

  // Fetch all user profiles
  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError(null);

      const { success, profiles, error: fetchError } = await getAllUserProfiles();
      
      if (!success) {
        setError(fetchError);
        return;
      }

      setUsers(profiles || []);
    } catch (err) {
      console.error('Error fetching users:', err);
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Filter and sort users - only show students
  const filteredAndSortedUsers = users
    .filter(user => {
      // Only show students
      if (user.user_type !== 'student') return false;
      
      // Filter by search term
      if (searchTerm) {
        const searchLower = searchTerm.toLowerCase();
        return (
          user.first_name?.toLowerCase().includes(searchLower) ||
          user.last_name?.toLowerCase().includes(searchLower) ||
          user.email?.toLowerCase().includes(searchLower) ||
          user.university?.toLowerCase().includes(searchLower) ||
          user.degree_major?.toLowerCase().includes(searchLower)
        );
      }
      
      return true;
    })
    .sort((a, b) => {
      let aValue: any, bValue: any;
      
      switch (sortBy) {
        case 'name':
          aValue = `${a.first_name} ${a.last_name}`.toLowerCase();
          bValue = `${b.first_name} ${b.last_name}`.toLowerCase();
          break;
        case 'university':
          aValue = a.university?.toLowerCase() || '';
          bValue = b.university?.toLowerCase() || '';
          break;
        case 'level':
          aValue = a.current_level || 0;
          bValue = b.current_level || 0;
          break;
        case 'match':
          // Sort by highest match score
          const aTopMatch = generateMatchScores(a)[0]?.score || 0;
          const bTopMatch = generateMatchScores(b)[0]?.score || 0;
          aValue = aTopMatch;
          bValue = bTopMatch;
          break;
        default:
          return 0;
      }
      
      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

  const handleViewProfile = (userId: string) => {
    router.push(`/profile/${userId}`);
  };

  const handleSendMessage = (userId: string) => {
    router.push(`/messages?recipient=${userId}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-purple-500"></div>
          <p className="mt-4 text-gray-600">Loading users...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => router.push('/dashboard')}
            className="bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700 transition-colors"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center">
                <Users className="mr-3 h-8 w-8 text-purple-600" />
                All Students
              </h1>
              <p className="text-gray-600 mt-2">
                Browse and connect with {filteredAndSortedUsers.length} students on the platform
              </p>
            </div>
          </div>
        </div>

        {/* Filters and Search */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Search */}
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                <input
                  type="text"
                  placeholder="Search by name, email, university..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Filter by type - only students */}
            <div className="flex gap-2">
              <button
                onClick={() => setFilterType('all')}
                className={`px-4 py-2 rounded-lg border transition-colors ${
                  filterType === 'all'
                    ? 'bg-purple-600 text-white border-purple-600'
                    : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                }`}
              >
                All Students
              </button>
            </div>

            {/* Sort */}
            <div className="flex gap-2">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              >
                <option value="name">Sort by Name</option>
                <option value="university">Sort by University</option>
                <option value="level">Sort by Level</option>
                <option value="match">Sort by Match Score</option>
              </select>
              <button
                onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                {sortOrder === 'asc' ? '↑' : '↓'}
              </button>
            </div>
          </div>
        </div>

        {/* Users Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAndSortedUsers.map((user) => {
            const matchScores = generateMatchScores(user);
            const topMatch = matchScores[0];
            
            return (
              <div key={user.user_id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
                {/* User Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center">
                    <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mr-3">
                      {user.profile_picture_url ? (
                        <img
                          src={user.profile_picture_url}
                          alt={`${user.first_name} ${user.last_name}`}
                          className="w-12 h-12 rounded-full object-cover"
                        />
                      ) : (
                        <span className="text-purple-600 font-semibold text-lg">
                          {user.first_name?.[0]}{user.last_name?.[0]}
                        </span>
                      )}
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">
                        {user.first_name} {user.last_name}
                      </h3>
                      <p className="text-sm text-gray-500">{user.email}</p>
                    </div>
                  </div>
                  <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                    user.user_type === 'student' 
                      ? 'bg-blue-100 text-blue-800' 
                      : 'bg-green-100 text-green-800'
                  }`}>
                    {user.user_type}
                  </div>
                </div>

                {/* User Info */}
                <div className="space-y-3 mb-4">
                  {user.university && (
                    <div className="flex items-center text-sm text-gray-600">
                      <GraduationCap className="h-4 w-4 mr-2 text-gray-400" />
                      <span>{user.university}</span>
                    </div>
                  )}
                  
                  {user.degree_major && (
                    <div className="text-sm text-gray-600">
                      <span className="font-medium">Major:</span> {user.degree_major}
                    </div>
                  )}
                  
                  {user.graduation_year_end && (
                    <div className="text-sm text-gray-600">
                      <span className="font-medium">Graduation:</span> {user.graduation_year_end}
                    </div>
                  )}
                  
                  {user.current_level && (
                    <div className="text-sm text-gray-600">
                      <span className="font-medium">Level:</span> {user.current_level}
                    </div>
                  )}
                  
                  {user.professional_experience && user.professional_experience.length > 0 && (
                    <div className="flex items-center text-sm text-gray-600">
                      <Briefcase className="h-4 w-4 mr-2 text-gray-400" />
                      <span>{user.professional_experience.length} job(s)</span>
                    </div>
                  )}
                </div>

                {/* Match Score */}
                {user.user_type === 'student' && topMatch && (
                  <div className="mb-4 p-3 bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg border border-purple-200">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-700">Top Match</span>
                      <div className="flex items-center">
                        <Star className="h-4 w-4 text-yellow-500 mr-1" />
                        <span className="font-bold text-lg text-purple-600">{topMatch.score}%</span>
                      </div>
                    </div>
                    <div className="text-xs text-gray-600">
                      <div className="font-medium">{topMatch.jobTitle}</div>
                      <div>{topMatch.companyName}</div>
                    </div>
                  </div>
                )}

                {/* Stats */}
                <div className="flex justify-between text-sm text-gray-500 mb-4">
                  <span>Challenges: {user.total_challenges_completed || 0}</span>
                  <span>Lessons: {user.total_lessons_completed || 0}</span>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <button
                    onClick={() => handleViewProfile(user.user_id)}
                    className="flex-1 flex items-center justify-center px-3 py-2 text-sm font-medium text-purple-600 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors"
                  >
                    <Eye className="h-4 w-4 mr-1" />
                    View Profile
                  </button>
                  <button
                    onClick={() => handleSendMessage(user.user_id)}
                    className="flex-1 flex items-center justify-center px-3 py-2 text-sm font-medium text-gray-600 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <MessageSquare className="h-4 w-4 mr-1" />
                    Message
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Empty State */}
        {filteredAndSortedUsers.length === 0 && (
          <div className="text-center py-12">
            <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No students found</h3>
            <p className="text-gray-600">
              {searchTerm 
                ? 'Try adjusting your search terms'
                : 'No students are currently available'
              }
            </p>
          </div>
        )}
      </div>
    </div>
  );
} 