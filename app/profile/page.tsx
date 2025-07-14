'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  User,
  Edit,
  Save,
  X,
  Camera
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
  company_name?: string | null; // Optional for students, required for recruiters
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
}

const TABS = [
  { key: 'applicant', label: 'Applicant Info' },
  { key: 'applications', label: 'Applications' },
  { key: 'settings', label: 'Settings' },
];

export default function ProfilePage() {
  const router = useRouter();
  const [pushNotifications, setPushNotifications] = useState(true);
  const [emailNotifications, setEmailNotifications] = useState(false);
  const [biometricAuth, setBiometricAuth] = useState(true);
  const [activeTab, setActiveTab] = useState('applicant');
  
  // Profile data state
  const [profileData, setProfileData] = useState<ProfileData | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editedData, setEditedData] = useState<Partial<ProfileData>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Image upload state
  const [uploadingImage, setUploadingImage] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Education progress state
  const [chapterProgress, setChapterProgress] = useState<any[]>([]);
  const [loadingEducation, setLoadingEducation] = useState(false);

  // Challenge progress state
  const [challengeProgress, setChallengeProgress] = useState<any[]>([]);
  const [loadingChallenges, setLoadingChallenges] = useState(false);

  // Fetch challenge progress
  const fetchChallengeProgress = async (userId: string) => {
    try {
      setLoadingChallenges(true);
      
      // Define your local challenge structure (matches the new simplified structure)
      const challengeCategories = [
        {
          id: 'financial-ratios',
          title: 'Financial Ratios',
          difficulties: [
            { level: 'easy', totalChallenges: 1 },
            { level: 'medium', totalChallenges: 1 },
            { level: 'hard', totalChallenges: 1 }
          ]
        },
        {
          id: 'mental-math',
          title: 'Mental Math',
          difficulties: [
            { level: 'easy', totalChallenges: 1 },
            { level: 'medium', totalChallenges: 1 },
            { level: 'hard', totalChallenges: 1 }
          ]
        },
        {
          id: 'excel-formulas',
          title: 'Excel Formulas',
          difficulties: [
            { level: 'easy', totalChallenges: 1 },
            { level: 'medium', totalChallenges: 1 },
            { level: 'hard', totalChallenges: 1 }
          ]
        },
        {
          id: 'dcf-model',
          title: 'DCF Model',
          difficulties: [
            { level: 'easy', totalChallenges: 1 },
            { level: 'medium', totalChallenges: 1 },
            { level: 'hard', totalChallenges: 1 }
          ]
        },
        {
          id: 'market-analysis',
          title: 'Market Analysis',
          difficulties: [
            { level: 'easy', totalChallenges: 1 },
            { level: 'medium', totalChallenges: 1 },
            { level: 'hard', totalChallenges: 1 }
          ]
        },
        {
          id: 'three-statement',
          title: 'Three-Statement Analysis',
          difficulties: [
            { level: 'easy', totalChallenges: 1 },
            { level: 'medium', totalChallenges: 1 },
            { level: 'hard', totalChallenges: 1 }
          ]
        }
      ];

      // Get user's completed challenges with challenge details
      const { data: completedChallenges } = await supabase
        .from('challenge_results')
        .select(`
          challenge_id,
          completed_at,
          score_percentage,
          challenges!inner(
            category,
            difficulty
          )
        `)
        .eq('user_id', userId)
        .eq('completed', true);

      if (!completedChallenges) {
        setChallengeProgress([]);
        return;
      }

      // Group completions by category and difficulty
      const challengeProgressData = challengeCategories.map(category => {
        // Find completions for this category
        const categoryCompletions = completedChallenges.filter((completion: any) => 
          completion.challenges?.category === category.id
        );

        const difficultyProgress = category.difficulties.map(diff => {
          // Find completions for this specific difficulty
          const difficultyCompletions = categoryCompletions.filter((completion: any) => 
            completion.challenges?.difficulty === diff.level
          );
          
          const mostRecentCompletion = difficultyCompletions.length > 0
            ? difficultyCompletions.reduce((latest, current) => 
                new Date(current.completed_at) > new Date(latest.completed_at) ? current : latest
              )
            : null;

          return {
            difficulty: diff.level,
            completed: difficultyCompletions.length,
            total: diff.totalChallenges,
            isFullyCompleted: difficultyCompletions.length === diff.totalChallenges,
            hasStarted: difficultyCompletions.length > 0,
            lastCompletedAt: mostRecentCompletion?.completed_at,
            averageScore: difficultyCompletions.length > 0 
              ? Math.round(difficultyCompletions.reduce((sum, c) => sum + (c.score_percentage || 0), 0) / difficultyCompletions.length)
              : 0
          };
        }).filter(diff => diff.hasStarted); // Only show started difficulties

        return {
          id: category.id,
          title: category.title,
          difficulties: difficultyProgress,
          totalCompleted: categoryCompletions.length,
          totalPossible: category.difficulties.reduce((sum, diff) => sum + diff.totalChallenges, 0),
          hasAnyProgress: difficultyProgress.length > 0
        };
      }).filter(category => category.hasAnyProgress);

      setChallengeProgress(challengeProgressData);
    } catch (err) {
      console.error('Error fetching challenge data:', err);
    } finally {
      setLoadingChallenges(false);
    }
  };

  // Fetch education progress by chapters
  const fetchEducationProgress = async (userId: string) => {
    try {
      setLoadingEducation(true);
      
      // First get all chapters
      const { data: chaptersData } = await supabase
        .from('education_chapters')
        .select('id, title, order_index')
        .order('order_index', { ascending: true });

      // Get all lessons for those chapters
      const { data: lessonsData } = await supabase
        .from('education_lessons')
        .select('id, chapter_id, title')
        .order('order_index', { ascending: true });

      // Get user's completed lessons
      const { data: completedData } = await supabase
        .from('education_user_progress')
        .select('lesson_id, created_at')
        .eq('user_id', userId)
        .eq('completed', true);

      if (!chaptersData || !lessonsData) {
        setChapterProgress([]);
        return;
      }

      // Create a set of completed lesson IDs for quick lookup
      const completedLessonIds = new Set((completedData || []).map(item => item.lesson_id));

      // Group lessons by chapter and calculate progress
      const chapterProgressData = chaptersData.map(chapter => {
        const chapterLessons = lessonsData.filter(lesson => lesson.chapter_id === chapter.id);
        const completedLessons = chapterLessons.filter(lesson => completedLessonIds.has(lesson.id));
        
        // Find the most recent completion date for this chapter
        const chapterCompletedData = (completedData || []).filter(completed => 
          chapterLessons.some(lesson => lesson.id === completed.lesson_id)
        );
        const mostRecentCompletion = chapterCompletedData.length > 0 
          ? chapterCompletedData.reduce((latest, current) => 
              new Date(current.created_at) > new Date(latest.created_at) ? current : latest
            ).created_at
          : null;

        return {
          id: chapter.id,
          title: chapter.title,
          completedLessons: completedLessons.length,
          totalLessons: chapterLessons.length,
          isFullyCompleted: completedLessons.length === chapterLessons.length && chapterLessons.length > 0,
          hasStarted: completedLessons.length > 0,
          lastCompletedAt: mostRecentCompletion,
          order_index: chapter.order_index
        };
      }).filter(chapter => chapter.hasStarted); // Only show chapters that have been started

             // Sort by: 1) Fully completed first, 2) Within completed: oldest first, 3) Within in-progress: most recent first
       chapterProgressData.sort((a, b) => {
         // First, put fully completed chapters at the top
         if (a.isFullyCompleted && !b.isFullyCompleted) return -1;
         if (!a.isFullyCompleted && b.isFullyCompleted) return 1;
         
         // If both are fully completed, sort by oldest completion date first
         if (a.isFullyCompleted && b.isFullyCompleted) {
           if (a.lastCompletedAt && b.lastCompletedAt) {
             return new Date(a.lastCompletedAt).getTime() - new Date(b.lastCompletedAt).getTime();
           }
         }
         
         // If both are in-progress, sort by most recent activity
         if (!a.isFullyCompleted && !b.isFullyCompleted) {
           if (a.lastCompletedAt && b.lastCompletedAt) {
             return new Date(b.lastCompletedAt).getTime() - new Date(a.lastCompletedAt).getTime();
           }
         }
         
         // Fallback to chapter order
         return a.order_index - b.order_index;
       });

      setChapterProgress(chapterProgressData);
    } catch (err) {
      console.error('Error fetching education data:', err);
    } finally {
      setLoadingEducation(false);
    }
  };

  // Fetch profile data from Supabase
  const fetchProfileData = async () => {
    try {
      setLoading(true);
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      
      if (userError || !user) {
        setError('User not authenticated');
        return;
      }

      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (profileError) {
        setError('Error fetching profile data');
        console.error('Profile fetch error:', profileError);
        return;
      }

      setProfileData(profile);
      setError(null);

      // Also fetch education progress and challenge progress
      await fetchEducationProgress(user.id);
      await fetchChallengeProgress(user.id);
    } catch (err) {
      setError('An unexpected error occurred');
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  // Update profile data in Supabase
  const updateProfileData = async (updates: Partial<ProfileData>) => {
    try {
      setIsSaving(true);
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      
      if (userError || !user) {
        setError('User not authenticated');
        return;
      }

      // Filter out system fields and prepare clean updates
      const systemFields = ['id', 'user_id', 'total_earnings', 'streak_days', 'rank_title', 'total_challenges_completed', 'total_lessons_completed', 'total_competitions_participated', 'total_investment_theses_written'];
      const cleanUpdates = Object.fromEntries(
        Object.entries(updates).filter(([key, value]) => 
          !systemFields.includes(key) && value !== undefined
        )
      );

      console.log('Clean updates being sent:', cleanUpdates);

      const { data, error } = await supabase
        .from('profiles')
        .update({ ...cleanUpdates, updated_at: new Date().toISOString() })
        .eq('user_id', user.id)
        .select()
        .single();

      if (error) {
        setError('Error updating profile');
        console.error('Profile update error:', error);
        console.error('Error details:', {
          message: error.message,
          details: error.details,
          hint: error.hint,
          code: error.code
        });
        console.error('Updates being sent:', updates);
        return;
      }

      setProfileData(data);
      setEditedData({});
      setIsEditing(false);
      setError(null);
    } catch (err) {
      setError('An unexpected error occurred');
      console.error('Error:', err);
    } finally {
      setIsSaving(false);
    }
  };

  // Handle save action
  const handleSave = () => {
    if (Object.keys(editedData).length > 0) {
      updateProfileData(editedData);
    } else {
      setIsEditing(false);
    }
  };

  // Handle cancel action
  const handleCancel = () => {
    setEditedData({});
    setIsEditing(false);
  };

  // Update edited data
  const updateEditedField = (field: keyof ProfileData, value: any) => {
    setEditedData(prev => ({ ...prev, [field]: value }));
  };

  // Handle image upload
  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setError('Please upload a valid image file (JPEG, PNG, GIF, or WebP)');
      return;
    }

    // Validate file size (max 5MB)
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      setError('Image file size must be less than 5MB');
      return;
    }

    try {
      setUploadingImage(true);
      setError(null);

      // Get current user
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) {
        setError('User not authenticated');
        return;
      }

      // Create unique filename
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}-${Date.now()}.${fileExt}`;
      const filePath = `profile-pictures/${fileName}`;

      // Upload image to Supabase storage
      const { data, error: uploadError } = await supabase.storage
        .from('profile-images')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false
        });

      if (uploadError) {
        console.error('Upload error:', uploadError);
        setError('Failed to upload image. Please try again.');
        return;
      }

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('profile-images')
        .getPublicUrl(filePath);

      // Update profile with new image URL
      const { error: updateError } = await supabase
        .from('profiles')
        .update({ profile_picture_url: publicUrl, updated_at: new Date().toISOString() })
        .eq('user_id', user.id);

      if (updateError) {
        console.error('Update error:', updateError);
        setError('Failed to update profile picture. Please try again.');
        return;
      }

      // Update local state
      setProfileData(prev => prev ? { ...prev, profile_picture_url: publicUrl } : null);
      setImagePreview(publicUrl);
      setError(null);
      setSuccessMessage('Profile picture updated successfully!');

    } catch (err) {
      console.error('Error uploading image:', err);
      setError('An unexpected error occurred while uploading the image.');
    } finally {
      setUploadingImage(false);
    }
  };

  // Fetch profile data on mount
  useEffect(() => {
    fetchProfileData();
  }, []);

  // Auto-dismiss success message after 3 seconds
  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => {
        setSuccessMessage(null);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [successMessage]);

  // Handle loading and error states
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

  if (error && !profileData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <button 
            onClick={fetchProfileData}
            className="bg-purple-600 text-white px-4 py-2 rounded-xl font-semibold hover:bg-purple-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!profileData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">No profile data found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Error Message */}
      {error && (
        <div className="mx-8 mt-4 mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
          <p>{error}</p>
          <button 
            onClick={() => setError(null)}
            className="mt-2 text-sm underline hover:no-underline"
          >
            Dismiss
          </button>
        </div>
      )}
      
      {/* Success Message */}
      {successMessage && (
        <div className="mx-8 mt-4 mb-4 p-4 bg-green-100 border border-green-400 text-green-700 rounded-lg">
          <p>{successMessage}</p>
          <button 
            onClick={() => setSuccessMessage(null)}
            className="mt-2 text-sm underline hover:no-underline"
          >
            Dismiss
          </button>
        </div>
      )}
      
      {/* Header */}
      <div className="relative bg-gradient-to-r from-purple-100 to-blue-100 h-40 rounded-b-3xl flex items-end">
        <div className="absolute left-8 bottom-2 flex items-center">
          <div className="relative">
            <div className="w-24 h-24 rounded-full bg-white border-4 border-purple-200 flex items-center justify-center shadow-lg overflow-hidden">
              {profileData.profile_picture_url || imagePreview ? (
                <img 
                  src={imagePreview || profileData.profile_picture_url} 
                  alt="Profile" 
                  className="w-full h-full object-cover"
                />
              ) : (
            <User className="w-12 h-12 text-purple-500" />
              )}
            </div>
            {isEditing && (
              <button
                onClick={() => document.getElementById('profile-image-upload')?.click()}
                disabled={uploadingImage}
                className="absolute -bottom-2 -right-2 w-8 h-8 bg-purple-600 text-white rounded-full shadow-lg hover:bg-purple-700 flex items-center justify-center disabled:opacity-50"
              >
                {uploadingImage ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Camera className="w-4 h-4" />
                )}
              </button>
            )}
          </div>
          <div className="ml-6">
            <div className="text-2xl font-bold text-gray-800">
              {profileData.first_name} {profileData.last_name}
          </div>
            <div className="text-sm text-gray-500">Lvl. {profileData.current_level}</div>
        </div>
        </div>
        
        {/* Hidden file input for image upload */}
        <input
          id="profile-image-upload"
          type="file"
          accept="image/*"
          onChange={handleImageUpload}
          className="hidden"
        />
        <div className="absolute right-8 top-8 flex gap-2">
          {isEditing ? (
            <>
              <button 
                onClick={handleSave}
                disabled={isSaving}
                className="bg-green-600 text-white px-4 py-2 rounded-xl font-semibold shadow hover:bg-green-700 flex items-center gap-2 disabled:opacity-50"
              >
                <Save className="w-4 h-4" /> {isSaving ? 'Saving...' : 'Save'}
              </button>
              <button 
                onClick={handleCancel}
                className="bg-gray-600 text-white px-4 py-2 rounded-xl font-semibold shadow hover:bg-gray-700 flex items-center gap-2"
              >
                <X className="w-4 h-4" /> Cancel
              </button>
            </>
          ) : (
            <button 
              onClick={() => setIsEditing(true)}
              className="bg-purple-600 text-white px-4 py-2 rounded-xl font-semibold shadow hover:bg-purple-700 flex items-center gap-2"
            >
          <Edit className="w-4 h-4" /> Edit Profile
        </button>
          )}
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
              <p className="text-gray-600">This tab will show detailed competition information and achievements.</p>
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
                <div className="text-2xl font-bold text-orange-700">{profileData.rank_title}</div>
                <div className="text-sm text-orange-600">Current Rank</div>
                  </div>
              </div>

            <div className="text-center text-gray-500">
              <p>Competition features and detailed analytics coming soon...</p>
            </div>
          </div>
        )}

        {activeTab === 'applicant' && (
          <div className="bg-white rounded-2xl p-8 shadow flex flex-col gap-8">
            {/* Summary */}
            <div>
              <h2 className="text-xl font-bold mb-2">Summary</h2>
              {isEditing ? (
                <textarea
                  value={editedData.summary_text ?? profileData.summary_text ?? ''}
                  onChange={(e) => updateEditedField('summary_text', e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg text-gray-700 resize-none"
                  rows={4}
                  placeholder="Enter your professional summary..."
                />
              ) : (
                <p className="text-gray-700">
                  {profileData.summary_text || 'No summary provided yet. Click Edit Profile to add one.'}
                </p>
              )}
            </div>

            {/* Education */}
            <div>
              <h2 className="text-xl font-bold mb-2">Education</h2>
              <div className="mb-2">
                <div className="flex justify-between items-center">
                  {isEditing ? (
                    <input
                      value={editedData.university ?? profileData.university ?? ''}
                      onChange={(e) => updateEditedField('university', e.target.value)}
                      className="font-semibold text-gray-900 border-b border-gray-300 bg-transparent"
                      placeholder="University name"
                    />
                  ) : (
                    <span className="font-semibold text-gray-900">
                      {profileData.university || 'University not specified'}
                    </span>
                  )}
                  <div className="text-gray-500 text-sm">
                    {isEditing ? (
                      <div className="flex gap-2">
                        <input
                          type="number"
                          value={editedData.graduation_year_start ?? profileData.graduation_year_start ?? ''}
                          onChange={(e) => updateEditedField('graduation_year_start', parseInt(e.target.value))}
                          className="w-20 border-b border-gray-300 bg-transparent text-center"
                          placeholder="Start"
                        />
                        –
                        <input
                          type="number"
                          value={editedData.graduation_year_end ?? profileData.graduation_year_end ?? ''}
                          onChange={(e) => updateEditedField('graduation_year_end', parseInt(e.target.value))}
                          className="w-20 border-b border-gray-300 bg-transparent text-center"
                          placeholder="End"
                        />
                </div>
                    ) : (
                      <span>
                        {profileData.graduation_year_start && profileData.graduation_year_end
                          ? `${profileData.graduation_year_start} – ${profileData.graduation_year_end}`
                          : 'Years not specified'}
                      </span>
                    )}
                  </div>
                </div>
                <div className="text-gray-700 text-sm italic">
                  {isEditing ? (
                    <div className="flex gap-2 mt-2">
                      <input
                        value={editedData.degree_major ?? profileData.degree_major ?? ''}
                        onChange={(e) => updateEditedField('degree_major', e.target.value)}
                        className="flex-1 border-b border-gray-300 bg-transparent"
                        placeholder="Major"
                      />
                      <input
                        value={editedData.minor ?? profileData.minor ?? ''}
                        onChange={(e) => updateEditedField('minor', e.target.value)}
                        className="flex-1 border-b border-gray-300 bg-transparent"
                        placeholder="Minor (optional)"
                      />
                    </div>
                  ) : (
                    <span>
                      {profileData.degree_major ? `B.A. in ${profileData.degree_major}` : 'Degree not specified'}
                      {profileData.minor && `, Minor in ${profileData.minor}`}
                    </span>
                  )}
                </div>
                <ul className="list-disc list-inside text-gray-600 text-sm mt-1">
                  <li>
                    GPA: {isEditing ? (
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        max="4.0"
                        value={editedData.gpa ?? profileData.gpa ?? ''}
                        onChange={(e) => updateEditedField('gpa', parseFloat(e.target.value))}
                        className="w-16 border-b border-gray-300 bg-transparent"
                        placeholder="3.8"
                      />
                    ) : (
                      profileData.gpa ? `${profileData.gpa}/4.0` : 'Not specified'
                    )}
                  </li>
                  <li>
                    Relevant Coursework: {isEditing ? (
                      <input
                        value={editedData.relevant_coursework?.join(', ') ?? profileData.relevant_coursework?.join(', ') ?? ''}
                        onChange={(e) => updateEditedField('relevant_coursework', e.target.value.split(', ').filter(c => c.trim()))}
                        className="border-b border-gray-300 bg-transparent"
                        placeholder="Course 1, Course 2, Course 3"
                      />
                    ) : (
                      profileData.relevant_coursework?.join(', ') || 'Not specified'
                    )}
                  </li>
                </ul>
              </div>
            </div>

            {/* Professional Experience */}
            <div>
              <h2 className="text-xl font-bold mb-2">Professional Experience</h2>
              {isEditing ? (
                <div className="space-y-4">
                  {(editedData.professional_experience || profileData.professional_experience || []).map((exp: any, index: number) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex justify-between items-start mb-2">
                        <div className="flex-1 space-y-2">
                          <div className="flex gap-2">
                            <input
                              value={exp.title || ''}
                              onChange={(e) => {
                                const newExp = [...(editedData.professional_experience || profileData.professional_experience || [])];
                                newExp[index] = { ...newExp[index], title: e.target.value };
                                updateEditedField('professional_experience', newExp);
                              }}
                              className="flex-1 border-b border-gray-300 bg-transparent font-semibold"
                              placeholder="Job title"
                            />
                            <input
                              value={exp.company || ''}
                              onChange={(e) => {
                                const newExp = [...(editedData.professional_experience || profileData.professional_experience || [])];
                                newExp[index] = { ...newExp[index], company: e.target.value };
                                updateEditedField('professional_experience', newExp);
                              }}
                              className="flex-1 border-b border-gray-300 bg-transparent font-semibold"
                              placeholder="Company"
                            />
                </div>
                          <div className="flex gap-2">
                            <input
                              type="date"
                              value={exp.start_date || ''}
                              onChange={(e) => {
                                const newExp = [...(editedData.professional_experience || profileData.professional_experience || [])];
                                newExp[index] = { ...newExp[index], start_date: e.target.value };
                                updateEditedField('professional_experience', newExp);
                              }}
                              className="border-b border-gray-300 bg-transparent text-sm"
                            />
                            <input
                              type="date"
                              value={exp.end_date || ''}
                              onChange={(e) => {
                                const newExp = [...(editedData.professional_experience || profileData.professional_experience || [])];
                                newExp[index] = { ...newExp[index], end_date: e.target.value };
                                updateEditedField('professional_experience', newExp);
                              }}
                              className="border-b border-gray-300 bg-transparent text-sm"
                            />
              </div>
                          <textarea
                            value={exp.responsibilities?.join('\n') || ''}
                            onChange={(e) => {
                              const newExp = [...(editedData.professional_experience || profileData.professional_experience || [])];
                              newExp[index] = { ...newExp[index], responsibilities: e.target.value.split('\n').filter(r => r.trim()) };
                              updateEditedField('professional_experience', newExp);
                            }}
                            className="w-full border border-gray-300 rounded p-2 text-sm"
                            rows={3}
                            placeholder="Enter responsibilities (one per line)"
                          />
                        </div>
                        <button
                          onClick={() => {
                            const newExp = [...(editedData.professional_experience || profileData.professional_experience || [])];
                            newExp.splice(index, 1);
                            updateEditedField('professional_experience', newExp);
                          }}
                          className="ml-2 text-red-500 hover:text-red-700"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                  <button
                    onClick={() => {
                      const newExp = [...(editedData.professional_experience || profileData.professional_experience || [])];
                      newExp.push({ title: '', company: '', start_date: '', end_date: '', responsibilities: [] });
                      updateEditedField('professional_experience', newExp);
                    }}
                    className="w-full border-2 border-dashed border-gray-300 rounded-lg p-4 text-gray-500 hover:border-purple-300 hover:text-purple-500"
                  >
                    + Add Experience
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {profileData.professional_experience?.length > 0 ? (
                    profileData.professional_experience.map((exp: any, index: number) => (
                      <div key={index} className="mb-4">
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
                    <p className="text-gray-500 italic">No professional experience added yet. Click Edit Profile to add some.</p>
                  )}
                </div>
              )}
            </div>

            {/* Projects */}
            <div>
              <h2 className="text-xl font-bold mb-2">Projects</h2>
              {isEditing ? (
                <div className="space-y-4">
                  {(editedData.projects || profileData.projects || []).map((project: any, index: number) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex justify-between items-start mb-2">
                        <div className="flex-1 space-y-2">
                          <div className="flex gap-2">
                            <input
                              value={project.name || ''}
                              onChange={(e) => {
                                const newProjects = [...(editedData.projects || profileData.projects || [])];
                                newProjects[index] = { ...newProjects[index], name: e.target.value };
                                updateEditedField('projects', newProjects);
                              }}
                              className="flex-1 border-b border-gray-300 bg-transparent font-semibold"
                              placeholder="Project name"
                            />
                            <input
                              value={project.year || ''}
                              onChange={(e) => {
                                const newProjects = [...(editedData.projects || profileData.projects || [])];
                                newProjects[index] = { ...newProjects[index], year: e.target.value };
                                updateEditedField('projects', newProjects);
                              }}
                              className="w-20 border-b border-gray-300 bg-transparent text-center"
                              placeholder="Year"
                            />
                </div>
                          <textarea
                            value={project.description || ''}
                            onChange={(e) => {
                              const newProjects = [...(editedData.projects || profileData.projects || [])];
                              newProjects[index] = { ...newProjects[index], description: e.target.value };
                              updateEditedField('projects', newProjects);
                            }}
                            className="w-full border border-gray-300 rounded p-2 text-sm"
                            rows={2}
                            placeholder="Project description"
                          />
                          <textarea
                            value={project.details?.join('\n') || ''}
                            onChange={(e) => {
                              const newProjects = [...(editedData.projects || profileData.projects || [])];
                              newProjects[index] = { ...newProjects[index], details: e.target.value.split('\n').filter(d => d.trim()) };
                              updateEditedField('projects', newProjects);
                            }}
                            className="w-full border border-gray-300 rounded p-2 text-sm"
                            rows={3}
                            placeholder="Project details (one per line)"
                          />
              </div>
                        <button
                          onClick={() => {
                            const newProjects = [...(editedData.projects || profileData.projects || [])];
                            newProjects.splice(index, 1);
                            updateEditedField('projects', newProjects);
                          }}
                          className="ml-2 text-red-500 hover:text-red-700"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                  <button
                    onClick={() => {
                      const newProjects = [...(editedData.projects || profileData.projects || [])];
                      newProjects.push({ name: '', year: '', description: '', details: [] });
                      updateEditedField('projects', newProjects);
                    }}
                    className="w-full border-2 border-dashed border-gray-300 rounded-lg p-4 text-gray-500 hover:border-purple-300 hover:text-purple-500"
                  >
                    + Add Project
                  </button>
                </div>
              ) : (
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
                    <p className="text-gray-500 italic">No projects added yet. Click Edit Profile to add some.</p>
                  )}
                </div>
              )}
            </div>

            {/* Extracurricular/Volunteering */}
            <div>
              <h2 className="text-xl font-bold mb-2">Extracurricular & Volunteering</h2>
              <div className="mb-2">
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-gray-900">Finance Club, Carnegie Mellon University</span>
                  <span className="text-gray-500 text-sm">2022 – Present</span>
                </div>
                <ul className="list-disc list-inside text-gray-600 text-sm mt-1">
                  <li>Organized weekly workshops on stock analysis and portfolio management.</li>
                </ul>
              </div>
              <div>
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-gray-900">Volunteer, Junior Achievement</span>
                  <span className="text-gray-500 text-sm">2021 – 2022</span>
                </div>
                <ul className="list-disc list-inside text-gray-600 text-sm mt-1">
                  <li>Taught financial literacy to high school students in Pittsburgh.</li>
                </ul>
              </div>
            </div>

            {/* Skills */}
            <div>
              <h2 className="text-xl font-bold mb-2">Skills</h2>
              {isEditing ? (
                <div className="space-y-2">
                  <input
                    value={editedData.skills?.join(', ') ?? profileData.skills?.join(', ') ?? ''}
                    onChange={(e) => updateEditedField('skills', e.target.value.split(', ').filter(s => s.trim()))}
                    className="w-full border border-gray-300 rounded-lg p-3"
                    placeholder="Enter skills separated by commas (e.g., Financial Modeling, Excel, Python)"
                  />
                  <p className="text-sm text-gray-500">Separate skills with commas</p>
                </div>
              ) : (
              <ul className="flex flex-wrap gap-2 mt-1">
                  {profileData.skills?.length > 0 ? (
                    profileData.skills.map((skill: string, index: number) => (
                      <li key={index} className="bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-sm font-semibold">
                        {skill}
                      </li>
                    ))
                  ) : (
                    <li className="text-gray-500 italic">No skills added yet. Click Edit Profile to add some.</li>
                  )}
              </ul>
              )}
            </div>
            <div>
              <h2 className="text-xl font-bold mb-2">Industries of Interest</h2>
              {isEditing ? (
                <div className="space-y-2">
                  <input
                    value={editedData.industries_of_interest?.join(', ') ?? profileData.industries_of_interest?.join(', ') ?? ''}
                    onChange={(e) => updateEditedField('industries_of_interest', e.target.value.split(', ').filter(i => i.trim()))}
                    className="w-full border border-gray-300 rounded-lg p-3"
                    placeholder="Enter industries separated by commas (e.g., Technology, Healthcare, Retail)"
                  />
                  <p className="text-sm text-gray-500">Separate industries with commas</p>
                </div>
              ) : (
              <ul className="flex flex-wrap gap-2 mt-1">
                  {profileData.industries_of_interest?.length > 0 ? (
                    profileData.industries_of_interest.map((industry: string, index: number) => (
                      <li key={index} className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-semibold">
                        {industry}
                      </li>
                    ))
                  ) : (
                    <li className="text-gray-500 italic">No industries specified yet. Click Edit Profile to add some.</li>
                  )}
              </ul>
              )}
            </div>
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

            {/* Education Progress - Completed Lessons */}
                        <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-3">Education Progress:</h3>
              {loadingEducation ? (
                <div className="ml-4 text-gray-500">Loading education progress...</div>
              ) : chapterProgress.length > 0 ? (
                <div className="ml-4 space-y-2">
                  {chapterProgress.map((chapter: any, index: number) => (
                    <div key={index} className={`flex items-center px-4 py-2 rounded-xl ${
                      chapter.isFullyCompleted 
                        ? 'bg-purple-50 text-purple-700' 
                        : 'bg-gray-50 text-gray-600'
                    }`}>
                      <span className="text-sm mr-2">📖</span>
                      <div className="flex-1">
                        <div className="text-sm font-medium">
                          {chapter.title} - {chapter.completedLessons}/{chapter.totalLessons} lessons completed
                        </div>
                        {chapter.lastCompletedAt && (
                          <div className={`text-xs ${chapter.isFullyCompleted ? 'text-purple-600' : 'text-gray-500'}`}>
                            Last updated {new Date(chapter.lastCompletedAt).toLocaleDateString()}
                          </div>
                        )}
                      </div>
                      {chapter.isFullyCompleted && (
                        <span className="text-green-600 text-sm">✓</span>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="ml-4 text-gray-500 italic">
                  No education modules completed yet. Start learning to track your progress!
                </div>
              )}
            </div>

            {/* Challenge Progress */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-3">Challenge Progress:</h3>
              {loadingChallenges ? (
                <div className="ml-4 text-gray-500">Loading challenge progress...</div>
              ) : challengeProgress.length > 0 ? (
                <div className="ml-4 space-y-2">
                  {challengeProgress.map((category: any, categoryIndex: number) => (
                    <div key={categoryIndex} className="space-y-1">
                      {category.difficulties.map((diff: any, diffIndex: number) => (
                        <div key={diffIndex} className={`flex items-center px-4 py-2 rounded-xl ml-4 ${
                          diff.isFullyCompleted 
                            ? 'bg-yellow-50 text-yellow-700' 
                            : 'bg-gray-50 text-gray-600'
                        }`}>
                          <span className="text-sm mr-2">🏆</span>
                          <div className="flex-1">
                            <div className={`text-sm ${diff.isFullyCompleted ? 'font-semibold' : 'font-medium'}`}>
                              {category.title}: {diff.difficulty.charAt(0).toUpperCase() + diff.difficulty.slice(1)} - {diff.completed > 0 ? 'Completed' : 'Not Started'}
                            </div>
                            {diff.lastCompletedAt && (
                              <div className={`text-xs ${diff.isFullyCompleted ? 'text-yellow-600 font-medium' : 'text-gray-500'}`}>
                                Last completed {new Date(diff.lastCompletedAt).toLocaleDateString()}
                              </div>
                            )}
                          </div>
                          {diff.isFullyCompleted && (
                            <span className="text-green-600 text-sm font-bold">✓</span>
                          )}
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="ml-4 text-gray-500 italic">
                  No challenges completed yet. Start challenging yourself to track your progress!
                </div>
              )}
            </div>

            {/* Other Progress */}
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Other Achievements:</h3>
              <div className="ml-4 space-y-2">
                <div className="flex items-center px-4 py-2 rounded-xl bg-blue-50 text-blue-700">
                  <span className="text-sm mr-2">🏅</span>
                  <span className="text-sm font-medium">Competition Progress</span>
                  <span className="ml-auto text-sm font-semibold">{profileData.total_competitions_participated} competitions participated</span>
                  </div>
                <div className="flex items-center px-4 py-2 rounded-xl bg-green-50 text-green-700">
                      <span className="text-sm mr-2">📊</span>
                  <span className="text-sm font-medium">Investment Analysis</span>
                  <span className="ml-auto text-sm font-semibold">{profileData.total_investment_theses_written} theses written</span>
                    </div>
                  </div>
                </div>

            {/* User Level and Earnings */}
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Performance Metrics:</h3>
              <div className="ml-4 space-y-2">
                <div className="flex items-center px-4 py-2 rounded-xl bg-indigo-50 text-indigo-700">
                  <span className="text-sm mr-2">⭐</span>
                  <span className="text-sm font-medium">Current Level</span>
                  <span className="ml-auto text-sm font-semibold">Level {profileData.current_level} - {profileData.rank_title}</span>
                    </div>
                <div className="flex items-center px-4 py-2 rounded-xl bg-red-50 text-red-700">
                  <span className="text-sm mr-2">🔥</span>
                  <span className="text-sm font-medium">Current Streak</span>
                  <span className="ml-auto text-sm font-semibold">{profileData.streak_days} days</span>
                  </div>
                </div>
              </div>

            <div className="text-center mt-6 p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600">
                Detailed progress tracking and individual achievement records are maintained in separate systems.
                The above statistics represent your overall performance summary.
              </p>
            </div>
          </div>
        )}

        {activeTab === 'applications' && (
          <div className="grid grid-cols-1 gap-6">
            {/* Jobs Applied For */}
            <div className="bg-white rounded-2xl p-6 shadow">
              <div className="text-lg font-bold mb-2">Jobs Applied For</div>
              <ul className="space-y-2">
                <li className="flex justify-between items-center">
                  <span>Investment Analyst Intern @ BlackRock</span>
                  <span className="text-xs text-green-600">Interview</span>
                </li>
                <li className="flex justify-between items-center">
                  <span>Equity Research Intern @ Goldman Sachs</span>
                  <span className="text-xs text-yellow-600">Message Sent</span>
                </li>
                <li className="flex justify-between items-center">
                  <span>Private Markets Analyst @ NYSIF</span>
                  <span className="text-xs text-gray-400">No Response</span>
                </li>
              </ul>
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Preferences */}
            <div className="bg-white rounded-2xl p-6 shadow">
              <div className="text-lg font-bold mb-2">Preferences</div>
              <div className="text-gray-700">Notification, theme, and privacy settings here.</div>
            </div>
            {/* Account */}
            <div className="bg-white rounded-2xl p-6 shadow">
              <div className="text-lg font-bold mb-2">Account</div>
              <div className="text-gray-700">Change password, email, and manage account.</div>
            </div>
          </div>
        )}
      </div>

    </div>
  );
} 