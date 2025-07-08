'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { 
  User,
  ArrowLeft
} from 'lucide-react';
import { supabase } from '@/utils/supabase';

// Profile data types
interface ProfileData {
  id: string;
  user_id: string;
  first_name: string;
  last_name: string;
  username: string;
  email: string;
  user_type: string;
  profile_picture_url: string;
  summary_text: string;
  university: string;
  degree_major: string;
  minor: string;
  graduation_year_start: number;
  graduation_year_end: number;
  gpa: number;
  relevant_coursework: string[];
  professional_experience: any[];
  projects: any[];
  extracurricular: any[];
  skills: string[];
  industries_of_interest: string[];
  current_level: number;
  total_earnings: number;
  streak_days: number;
  rank_title: string;
  total_challenges_completed: number;
  total_lessons_completed: number;
  total_competitions_participated: number;
  total_investment_theses_written: number;
  created_at: string;
}

const TABS = [
  { key: 'applicant', label: 'Applicant Info' },
  { key: 'comp', label: 'Competition' },
];

export default function ViewUserProfilePage() {
  const params = useParams();
  const router = useRouter();
  const userId = params.userId as string;
  
  const [profileData, setProfileData] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('applicant');

  useEffect(() => {
    if (userId) {
      fetchProfileData();
    }
  }, [userId]);

  const fetchProfileData = async () => {
    try {
      setLoading(true);
      setError(null);

      const { data, error: fetchError } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (fetchError) {
        console.error('Error fetching profile:', fetchError);
        setError('Failed to load profile data');
        return;
      }

      if (!data) {
        setError('Profile not found');
        return;
      }

      setProfileData(data);
    } catch (error) {
      console.error('Exception fetching profile:', error);
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-purple-500"></div>
          <p className="mt-4 text-gray-600">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (error || !profileData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error || 'Profile not found'}</p>
          <button 
            onClick={() => router.back()}
            className="bg-purple-600 text-white px-4 py-2 rounded-xl font-semibold hover:bg-purple-700"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="relative bg-gradient-to-r from-purple-100 to-blue-100 h-40 rounded-b-3xl flex items-end">
        <div className="absolute left-8 bottom-2 flex items-center">
          <div className="relative">
            <div className="w-24 h-24 rounded-full bg-white border-4 border-purple-200 flex items-center justify-center shadow-lg overflow-hidden">
              {profileData.profile_picture_url ? (
                <img 
                  src={profileData.profile_picture_url} 
                  alt="Profile" 
                  className="w-full h-full object-cover"
                />
              ) : (
                <User className="w-12 h-12 text-purple-500" />
              )}
            </div>
          </div>
          <div className="ml-6">
            <div className="text-2xl font-bold text-gray-800">
              {profileData.first_name} {profileData.last_name}
            </div>
            <div className="text-sm text-gray-500">Lvl. {profileData.current_level}</div>
          </div>
        </div>
        
        <div className="absolute right-8 top-8 flex gap-2">
          <button 
            onClick={() => router.back()}
            className="bg-purple-600 text-white px-4 py-2 rounded-xl font-semibold shadow hover:bg-purple-700 flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Applicants
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-4 px-8">
        <div className="flex border-b border-gray-200 mb-6">
          {TABS.map(tab => (
            <button
              key={tab.key}
              className={`px-6 py-3 font-semibold text-lg transition ${
                activeTab === tab.key
                  ? 'border-b-4 border-purple-600 text-purple-700'
                  : 'text-gray-500'
              }`}
              onClick={() => setActiveTab(tab.key)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {activeTab === 'comp' && (
          <div className="bg-white rounded-2xl p-8 shadow">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Competition Dashboard</h2>
              <p className="text-gray-600">Platform performance and achievements for {profileData.first_name}.</p>
            </div>
            
            {/* Quick Stats */}
            <div className="grid grid-cols-4 gap-4 mb-8">
              <div className="text-center p-4 bg-purple-50 rounded-lg">
                <div className="text-2xl font-bold text-purple-700">{profileData.current_level}</div>
                <div className="text-sm text-purple-600">Current Level</div>
              </div>
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-700">{profileData.total_earnings}</div>
                <div className="text-sm text-blue-600">Total Earnings</div>
              </div>
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-700">{profileData.streak_days}</div>
                <div className="text-sm text-green-600">Day Streak</div>
              </div>
              <div className="text-center p-4 bg-orange-50 rounded-lg">
                <div className="text-2xl font-bold text-orange-700">{profileData.rank_title || 'Beginner'}</div>
                <div className="text-sm text-orange-600">Current Rank</div>
              </div>
            </div>

            {/* Detailed Stats */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-purple-50 rounded-lg p-4">
                <div className="text-lg font-bold text-purple-700">{profileData.total_lessons_completed}</div>
                <div className="text-sm text-purple-600">Lessons Completed</div>
              </div>
              <div className="bg-blue-50 rounded-lg p-4">
                <div className="text-lg font-bold text-blue-700">{profileData.total_challenges_completed}</div>
                <div className="text-sm text-blue-600">Challenges Completed</div>
              </div>
              <div className="bg-green-50 rounded-lg p-4">
                <div className="text-lg font-bold text-green-700">{profileData.total_competitions_participated}</div>
                <div className="text-sm text-green-600">Competitions Participated</div>
              </div>
              <div className="bg-orange-50 rounded-lg p-4">
                <div className="text-lg font-bold text-orange-700">{profileData.total_investment_theses_written}</div>
                <div className="text-sm text-orange-600">Investment Theses Written</div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'applicant' && (
          <div className="bg-white rounded-2xl p-8 shadow flex flex-col gap-8">
            {/* Summary */}
            <div>
              <h2 className="text-xl font-bold mb-2">Summary</h2>
              <p className="text-gray-700">
                {profileData.summary_text || 'No summary provided.'}
              </p>
            </div>

            {/* Education */}
            <div>
              <h2 className="text-xl font-bold mb-2">Education</h2>
              <div className="mb-2">
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-gray-900">
                    {profileData.university || 'University not specified'}
                  </span>
                  <div className="text-gray-500 text-sm">
                    <span>
                      {profileData.graduation_year_start && profileData.graduation_year_end
                        ? `${profileData.graduation_year_start} – ${profileData.graduation_year_end}`
                        : 'Years not specified'}
                    </span>
                  </div>
                </div>
                <div className="text-gray-700 text-sm italic">
                  <span>
                    {profileData.degree_major ? `B.A. in ${profileData.degree_major}` : 'Degree not specified'}
                    {profileData.minor && `, Minor in ${profileData.minor}`}
                  </span>
                </div>
                <ul className="list-disc list-inside text-gray-600 text-sm mt-1">
                  <li>
                    GPA: {profileData.gpa ? `${profileData.gpa}/4.0` : 'Not specified'}
                  </li>
                  <li>
                    Relevant Coursework: {profileData.relevant_coursework?.join(', ') || 'Not specified'}
                  </li>
                </ul>
              </div>
            </div>

            {/* Professional Experience */}
            <div>
              <h2 className="text-xl font-bold mb-2">Professional Experience</h2>
              <div className="space-y-4">
                {profileData.professional_experience?.length > 0 ? (
                  profileData.professional_experience.map((exp: any, index: number) => (
                    <div key={index} className="mb-2">
                      <div className="flex justify-between items-center">
                        <span className="font-semibold text-gray-900">
                          {exp.title}{exp.company && `, ${exp.company}`}
                        </span>
                        <span className="text-gray-500 text-sm">
                          {exp.start_date && exp.end_date && 
                            `${new Date(exp.start_date).toLocaleDateString()} - ${new Date(exp.end_date).toLocaleDateString()}`
                          }
                        </span>
                      </div>
                      {exp.responsibilities && exp.responsibilities.length > 0 && (
                        <ul className="list-disc list-inside text-gray-600 text-sm mt-1">
                          {exp.responsibilities.map((resp: string, respIndex: number) => (
                            <li key={respIndex}>{resp}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500 italic">No professional experience listed.</p>
                )}
              </div>
            </div>

            {/* Projects */}
            <div>
              <h2 className="text-xl font-bold mb-2">Projects</h2>
              <div className="space-y-4">
                {profileData.projects?.length > 0 ? (
                  profileData.projects.map((project: any, index: number) => (
                    <div key={index} className="mb-2">
                      <div className="flex justify-between items-center">
                        <span className="font-semibold text-gray-900">{project.name}</span>
                        <span className="text-gray-500 text-sm">{project.year}</span>
                      </div>
                      {project.description && (
                        <p className="text-gray-600 text-sm mt-1">{project.description}</p>
                      )}
                      {project.details && project.details.length > 0 && (
                        <ul className="list-disc list-inside text-gray-600 text-sm mt-1">
                          {project.details.map((detail: string, detailIndex: number) => (
                            <li key={detailIndex}>{detail}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500 italic">No projects listed.</p>
                )}
              </div>
            </div>

            {/* Extracurricular/Volunteering */}
            {profileData.extracurricular && profileData.extracurricular.length > 0 && (
              <div>
                <h2 className="text-xl font-bold mb-2">Extracurricular & Volunteering</h2>
                <div className="space-y-4">
                  {profileData.extracurricular.map((activity: any, index: number) => (
                    <div key={index} className="mb-2">
                      <div className="flex justify-between items-center">
                        <span className="font-semibold text-gray-900">{activity.title}</span>
                        <span className="text-gray-500 text-sm">{activity.duration}</span>
                      </div>
                      {activity.description && (
                        <p className="text-gray-600 text-sm mt-1">{activity.description}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Skills */}
            <div>
              <h2 className="text-xl font-bold mb-2">Skills</h2>
              <ul className="flex flex-wrap gap-2 mt-1">
                {profileData.skills?.length > 0 ? (
                  profileData.skills.map((skill: string, index: number) => (
                    <li key={index} className="bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-sm font-semibold">
                      {skill}
                    </li>
                  ))
                ) : (
                  <li className="text-gray-500 italic">No skills listed.</li>
                )}
              </ul>
            </div>

            {/* Industries of Interest */}
            <div>
              <h2 className="text-xl font-bold mb-2">Industries of Interest</h2>
              <ul className="flex flex-wrap gap-2 mt-1">
                {profileData.industries_of_interest?.length > 0 ? (
                  profileData.industries_of_interest.map((industry: string, index: number) => (
                    <li key={index} className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-semibold">
                      {industry}
                    </li>
                  ))
                ) : (
                  <li className="text-gray-500 italic">No industries specified.</li>
                )}
              </ul>
            </div>

            {/* Comp Achievements */}
            <div>
              <h2 className="text-xl font-bold mb-1 mt-2">Comp Achievements</h2>
              
              {/* Summary Stats */}
              <div className="mb-4 grid grid-cols-2 gap-4">
                <div className="bg-purple-50 rounded-lg p-4">
                  <div className="text-lg font-bold text-purple-700">{profileData.total_lessons_completed}</div>
                  <div className="text-sm text-purple-600">Lessons Completed</div>
                </div>
                <div className="bg-blue-50 rounded-lg p-4">
                  <div className="text-lg font-bold text-blue-700">{profileData.total_challenges_completed}</div>
                  <div className="text-sm text-blue-600">Challenges Completed</div>
                </div>
                <div className="bg-green-50 rounded-lg p-4">
                  <div className="text-lg font-bold text-green-700">{profileData.total_competitions_participated}</div>
                  <div className="text-sm text-green-600">Competitions Participated</div>
                </div>
                <div className="bg-orange-50 rounded-lg p-4">
                  <div className="text-lg font-bold text-orange-700">{profileData.total_investment_theses_written}</div>
                  <div className="text-sm text-orange-600">Investment Theses Written</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
} 