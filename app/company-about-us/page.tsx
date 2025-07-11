'use client';

import { useState, useEffect } from 'react';
import { 
  Building2, 
  Users, 
  Trophy, 
  Target, 
  MapPin, 
  Briefcase, 
  Sparkles, 
  Lightbulb, 
  Rocket, 
  CheckCircle, 
  ArrowRight,
  Edit,
  Save,
  X,
  Plus,
  Trash2
} from 'lucide-react';
import { supabase, getCurrentUser } from '@/utils/supabase';

// Company profile interface
interface CompanyProfile {
  company_name: string;
  company_location: string;
  company_industry: string;
  company_employee_count: string;
  company_description: string;
  why_work_here: Array<{
    title: string;
    description: string;
  }>;
  looking_for_qualitative: string[];
  looking_for_quantitative: string[];
  looking_for_culture: string[];
}

// Job posting interface
interface JobPosting {
  id: string;
  job_title: string;
  location: string;
  job_type: string;
  created_at: string;
  applicant_count: number;
}

export default function CompanyAboutPage() {
  const [companyProfile, setCompanyProfile] = useState<CompanyProfile | null>(null);
  const [jobPostings, setJobPostings] = useState<JobPosting[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editedData, setEditedData] = useState<Partial<CompanyProfile>>({});
  const [currentUser, setCurrentUser] = useState<any>(null);

  // Default values for new companies
  const getDefaultProfile = (): CompanyProfile => ({
    company_name: 'Your Company Name',
    company_location: 'City, State',
    company_industry: 'Your Industry',
    company_employee_count: '1-10',
    company_description: 'Add a description of your company...',
    why_work_here: [
      { title: 'Great Culture', description: 'Why should people want to work here?' },
      { title: 'Growth Opportunities', description: 'What opportunities do you offer?' },
      { title: 'Impact', description: 'How will they make an impact?' }
    ],
    looking_for_qualitative: [
      'Strong analytical skills',
      'Excellent communication',
      'Team player'
    ],
    looking_for_quantitative: [
      'Bachelor\'s degree or equivalent',
      'Relevant experience',
      'Technical skills'
    ],
    looking_for_culture: [
      'Collaborative mindset',
      'Growth oriented',
      'Customer focused'
    ]
  });

  // Fetch company profile and job postings
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      
      // Get current user
      const { user, profile: userProfile } = await getCurrentUser();
      if (!user) {
        setError('Please log in to view this page');
        setLoading(false);
        return;
      }
      
      setCurrentUser({ user, profile: userProfile });

      // Get company profile data
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select(`
          company_name,
          company_location,
          company_industry,
          company_employee_count,
          company_description,
          why_work_here,
          looking_for_qualitative,
          looking_for_quantitative,
          looking_for_culture
        `)
        .eq('user_id', user.id)
        .single();

      if (profileError) {
        console.error('Error fetching profile:', profileError);
        setError('Error loading company profile');
        setLoading(false);
        return;
      }

      // Use default values if fields are null/empty
      const companyProfileData: CompanyProfile = {
        company_name: profileData?.company_name || getDefaultProfile().company_name,
        company_location: profileData?.company_location || getDefaultProfile().company_location,
        company_industry: profileData?.company_industry || getDefaultProfile().company_industry,
        company_employee_count: profileData?.company_employee_count || getDefaultProfile().company_employee_count,
        company_description: profileData?.company_description || getDefaultProfile().company_description,
        why_work_here: profileData?.why_work_here || getDefaultProfile().why_work_here,
        looking_for_qualitative: profileData?.looking_for_qualitative || getDefaultProfile().looking_for_qualitative,
        looking_for_quantitative: profileData?.looking_for_quantitative || getDefaultProfile().looking_for_quantitative,
        looking_for_culture: profileData?.looking_for_culture || getDefaultProfile().looking_for_culture
      };

      setCompanyProfile(companyProfileData);

      // Get job postings for this recruiter with applicant counts
      const { data: jobsData, error: jobsError } = await supabase
        .from('job_postings')
        .select(`
          id, 
          job_title, 
          location, 
          job_type, 
          created_at,
          job_applications(count)
        `)
        .eq('recruiter_id', user.id)
        .order('created_at', { ascending: false })
        .limit(5);

      if (jobsError) {
        console.error('Error fetching jobs:', jobsError);
      } else {
        // Process the data to include applicant counts
        const jobsWithCounts = (jobsData || []).map(job => ({
          ...job,
          applicant_count: job.job_applications?.[0]?.count || 0
        }));
        setJobPostings(jobsWithCounts);
      }

    } catch (err) {
      console.error('Error in fetchData:', err);
      setError('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const updateEditedField = (field: keyof CompanyProfile, value: any) => {
    setEditedData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSave = async () => {
    if (!currentUser?.user) return;
    
    try {
      setIsSaving(true);
      setError(null);

      const updates = {
        ...editedData,
        updated_at: new Date().toISOString()
      };

      const { error: updateError } = await supabase
        .from('profiles')
        .update(updates)
        .eq('user_id', currentUser.user.id);

      if (updateError) {
        throw updateError;
      }

      // Update local state
      setCompanyProfile(prev => prev ? { ...prev, ...editedData } : null);
      setEditedData({});
      setIsEditing(false);

    } catch (err) {
      console.error('Error saving profile:', err);
      setError('Failed to save changes. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setEditedData({});
    setIsEditing(false);
  };

  // Helper functions for array editing
  const addWhyWorkHereItem = () => {
    const current = editedData.why_work_here || companyProfile?.why_work_here || [];
    updateEditedField('why_work_here', [...current, { title: '', description: '' }]);
  };

  const removeWhyWorkHereItem = (index: number) => {
    const current = editedData.why_work_here || companyProfile?.why_work_here || [];
    updateEditedField('why_work_here', current.filter((_, i) => i !== index));
  };

  const updateWhyWorkHereItem = (index: number, field: 'title' | 'description', value: string) => {
    const current = editedData.why_work_here || companyProfile?.why_work_here || [];
    const updated = [...current];
    updated[index] = { ...updated[index], [field]: value };
    updateEditedField('why_work_here', updated);
  };

  const addArrayItem = (field: 'looking_for_qualitative' | 'looking_for_quantitative' | 'looking_for_culture') => {
    const current = editedData[field] || companyProfile?.[field] || [];
    updateEditedField(field, [...current, '']);
  };

  const removeArrayItem = (field: 'looking_for_qualitative' | 'looking_for_quantitative' | 'looking_for_culture', index: number) => {
    const current = editedData[field] || companyProfile?.[field] || [];
    updateEditedField(field, current.filter((_, i) => i !== index));
  };

  const updateArrayItem = (field: 'looking_for_qualitative' | 'looking_for_quantitative' | 'looking_for_culture', index: number, value: string) => {
    const current = editedData[field] || companyProfile?.[field] || [];
    const updated = [...current];
    updated[index] = value;
    updateEditedField(field, updated);
  };

  const formatTimeAgo = (dateString: string) => {
    const now = new Date();
    const date = new Date(dateString);
    const diffInMs = now.getTime() - date.getTime();
    const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));
    
    if (diffInDays === 0) return 'Today';
    if (diffInDays === 1) return '1 day ago';
    if (diffInDays < 7) return `${diffInDays} days ago`;
    if (diffInDays < 14) return '1 week ago';
    if (diffInDays < 30) return `${Math.floor(diffInDays / 7)} weeks ago`;
    return `${Math.floor(diffInDays / 30)} months ago`;
  };

  const formatJobType = (jobType: string) => {
    // Capitalize job types properly
    return jobType
      .split('-')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join('-');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading company profile...</p>
        </div>
      </div>
    );
  }

  if (error && !companyProfile) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <button 
            onClick={fetchData}
            className="bg-purple-600 text-white px-4 py-2 rounded-xl font-semibold hover:bg-purple-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!companyProfile) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">No company profile found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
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

      {/* Header */}
      <div className="bg-gradient-to-r from-blue-800 via-indigo-800 to-purple-900 py-12 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-white">
          <div className="flex items-center gap-6">
            <div className="w-20 h-20 bg-white/10 rounded-lg flex items-center justify-center flex-shrink-0">
              <Building2 className="w-10 h-10 text-white" />
            </div>
            <div className="flex-1">
              {isEditing ? (
                <input
                  type="text"
                  value={editedData.company_name ?? companyProfile.company_name}
                  onChange={(e) => updateEditedField('company_name', e.target.value)}
                  className="text-4xl md:text-5xl font-extrabold bg-transparent border-b-2 border-white/30 text-white placeholder-white/70 outline-none"
                  placeholder="Company Name"
                />
              ) : (
                <h1 className="text-4xl md:text-5xl font-extrabold">{companyProfile.company_name}</h1>
              )}
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 mt-2 text-gray-300">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  {isEditing ? (
                    <input
                      type="text"
                      value={editedData.company_location ?? companyProfile.company_location}
                      onChange={(e) => updateEditedField('company_location', e.target.value)}
                      className="bg-transparent border-b border-white/30 text-white placeholder-white/70 outline-none"
                      placeholder="Location"
                    />
                  ) : (
                    companyProfile.company_location
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <Briefcase className="w-4 h-4" />
                  {isEditing ? (
                    <input
                      type="text"
                      value={editedData.company_industry ?? companyProfile.company_industry}
                      onChange={(e) => updateEditedField('company_industry', e.target.value)}
                      className="bg-transparent border-b border-white/30 text-white placeholder-white/70 outline-none"
                      placeholder="Industry"
                    />
                  ) : (
                    companyProfile.company_industry
                  )}
                </div>
                                 <div className="flex items-center gap-2">
                   <Users className="w-4 h-4" />
                   {isEditing ? (
                     <select
                       value={editedData.company_employee_count ?? companyProfile.company_employee_count}
                       onChange={(e) => updateEditedField('company_employee_count', e.target.value)}
                       className="bg-white/10 border border-white/30 text-white rounded px-2 py-1 outline-none focus:border-white/50"
                     >
                       <option value="1-10" className="text-gray-900">1-10 employees</option>
                       <option value="11-50" className="text-gray-900">11-50 employees</option>
                       <option value="51-100" className="text-gray-900">51-100 employees</option>
                       <option value="101-250" className="text-gray-900">101-250 employees</option>
                                                <option value="251-500" className="text-gray-900">251-500 employees</option>
                       <option value="501-1,000" className="text-gray-900">501-1,000 employees</option>
                       <option value="1,001-2,500" className="text-gray-900">1,001-2,500 employees</option>
                       <option value="2,501-5,000" className="text-gray-900">2,501-5,000 employees</option>
                       <option value="5,001-10,000" className="text-gray-900">5,001-10,000 employees</option>
                       <option value="10,000+" className="text-gray-900">10,000+ employees</option>
                     </select>
                   ) : (
                     `${companyProfile.company_employee_count} Employees`
                   )}
                 </div>
              </div>
            </div>
          </div>
        </div>

        {/* Edit/Save/Cancel Buttons */}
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

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* About Us */}
            <div className="bg-white rounded-2xl shadow-xl p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-3">About Us</h2>
              {isEditing ? (
                <textarea
                  value={editedData.company_description ?? companyProfile.company_description}
                  onChange={(e) => updateEditedField('company_description', e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg text-gray-700 resize-none"
                  rows={6}
                  placeholder="Describe your company..."
                />
              ) : (
                <p className="text-gray-600 leading-relaxed">{companyProfile.company_description}</p>
              )}
            </div>

            {/* Why Work With Us */}
            <div className="bg-white rounded-2xl shadow-xl p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800 text-center">Why Work With Us</h2>
                {isEditing && (
                  <button
                    onClick={addWhyWorkHereItem}
                    className="bg-purple-600 text-white px-3 py-1 rounded-lg text-sm hover:bg-purple-700 flex items-center gap-1"
                  >
                    <Plus className="w-4 h-4" /> Add
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {(editedData.why_work_here || companyProfile.why_work_here).map((reason, index) => (
                  <div key={index} className="text-center p-4 relative">
                    {isEditing && (
                      <button
                        onClick={() => removeWhyWorkHereItem(index)}
                        className="absolute top-0 right-0 text-red-500 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                    <div className="flex-shrink-0 h-16 w-16 mx-auto rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 text-white flex items-center justify-center mb-3">
                      <Rocket className="w-8 h-8" />
                    </div>
                    {isEditing ? (
                      <>
                        <input
                          type="text"
                          value={reason.title}
                          onChange={(e) => updateWhyWorkHereItem(index, 'title', e.target.value)}
                          className="font-semibold text-gray-800 text-lg w-full text-center border-b border-gray-300 mb-2 outline-none"
                          placeholder="Title"
                        />
                        <textarea
                          value={reason.description}
                          onChange={(e) => updateWhyWorkHereItem(index, 'description', e.target.value)}
                          className="text-sm text-gray-600 w-full text-center border border-gray-300 rounded p-2 resize-none outline-none"
                          rows={3}
                          placeholder="Description"
                        />
                      </>
                    ) : (
                      <>
                        <h3 className="font-semibold text-gray-800 text-lg">{reason.title}</h3>
                        <p className="text-sm text-gray-600 mt-1">{reason.description}</p>
                      </>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* What We're Looking For */}
            <div className="bg-white rounded-2xl shadow-xl p-6">
              <h2 className="text-2xl font-bold mb-4 text-gray-800 flex items-center gap-2">
                <Sparkles className="w-6 h-6 text-yellow-500" />
                What We're Looking For
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-x-8 gap-y-6">
                {/* Qualitative */}
                <div>
                  <div className="flex justify-between items-center mb-3">
                    <h3 className="font-semibold text-gray-800 flex items-center gap-2 text-lg">
                      <Lightbulb className="w-5 h-5 text-purple-600" />
                      Qualitative
                    </h3>
                    {isEditing && (
                      <button
                        onClick={() => addArrayItem('looking_for_qualitative')}
                        className="text-purple-600 hover:text-purple-800"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  <ul className="space-y-2">
                    {(editedData.looking_for_qualitative || companyProfile.looking_for_qualitative).map((skill, index) => (
                      <li key={index} className="flex items-start gap-2 text-gray-600">
                        <CheckCircle className="w-4 h-4 text-green-500 mt-1 flex-shrink-0" />
                        {isEditing ? (
                          <div className="flex-1 flex gap-1">
                            <input
                              type="text"
                              value={skill}
                              onChange={(e) => updateArrayItem('looking_for_qualitative', index, e.target.value)}
                              className="flex-1 border-b border-gray-300 outline-none"
                              placeholder="Skill or requirement"
                            />
                            <button
                              onClick={() => removeArrayItem('looking_for_qualitative', index)}
                              className="text-red-500 hover:text-red-700"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        ) : (
                          <span>{skill}</span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Quantitative */}
                <div>
                  <div className="flex justify-between items-center mb-3">
                    <h3 className="font-semibold text-gray-800 flex items-center gap-2 text-lg">
                      <Target className="w-5 h-5 text-purple-600" />
                      Quantitative
                    </h3>
                    {isEditing && (
                      <button
                        onClick={() => addArrayItem('looking_for_quantitative')}
                        className="text-purple-600 hover:text-purple-800"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  <ul className="space-y-2">
                    {(editedData.looking_for_quantitative || companyProfile.looking_for_quantitative).map((req, index) => (
                      <li key={index} className="flex items-start gap-2 text-gray-600">
                        <CheckCircle className="w-4 h-4 text-green-500 mt-1 flex-shrink-0" />
                        {isEditing ? (
                          <div className="flex-1 flex gap-1">
                            <input
                              type="text"
                              value={req}
                              onChange={(e) => updateArrayItem('looking_for_quantitative', index, e.target.value)}
                              className="flex-1 border-b border-gray-300 outline-none"
                              placeholder="Requirement"
                            />
                            <button
                              onClick={() => removeArrayItem('looking_for_quantitative', index)}
                              className="text-red-500 hover:text-red-700"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        ) : (
                          <span>{req}</span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Culture */}
                <div>
                  <div className="flex justify-between items-center mb-3">
                    <h3 className="font-semibold text-gray-800 flex items-center gap-2 text-lg">
                      <Users className="w-5 h-5 text-purple-600" />
                      Culture
                    </h3>
                    {isEditing && (
                      <button
                        onClick={() => addArrayItem('looking_for_culture')}
                        className="text-purple-600 hover:text-purple-800"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  <ul className="space-y-2">
                    {(editedData.looking_for_culture || companyProfile.looking_for_culture).map((trait, index) => (
                      <li key={index} className="flex items-start gap-2 text-gray-600">
                        <CheckCircle className="w-4 h-4 text-green-500 mt-1 flex-shrink-0" />
                        {isEditing ? (
                          <div className="flex-1 flex gap-1">
                            <input
                              type="text"
                              value={trait}
                              onChange={(e) => updateArrayItem('looking_for_culture', index, e.target.value)}
                              className="flex-1 border-b border-gray-300 outline-none"
                              placeholder="Cultural trait"
                            />
                            <button
                              onClick={() => removeArrayItem('looking_for_culture', index)}
                              className="text-red-500 hover:text-red-700"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        ) : (
                          <span>{trait}</span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-xl p-6 sticky top-8">
              <h2 className="text-2xl font-bold mb-4 text-gray-800">Open Positions</h2>
              <div className="space-y-4">
                {jobPostings.length > 0 ? (
                  jobPostings.map((position) => (
                                         <div key={position.id} className="border border-gray-200 rounded-xl p-4 hover:border-purple-500 hover:bg-purple-50 transition-all duration-300">
                       <div className="flex justify-between items-start">
                         <h3 className="font-semibold text-gray-900">{position.job_title}</h3>
                         {formatTimeAgo(position.created_at) === 'Today' && (
                           <span className="bg-green-100 text-green-800 text-xs font-medium px-2.5 py-0.5 rounded-full">New</span>
                         )}
                       </div>
                       <p className={`text-sm font-semibold mt-1 ${
                         position.job_type === 'internship' ? 'text-blue-600' : 'text-orange-600'
                       }`}>
                         {formatJobType(position.job_type)}
                       </p>
                       <div className="flex items-center justify-between text-sm text-gray-500 mt-3">
                         <div className="flex items-center gap-1.5">
                           <MapPin className="w-4 h-4" />
                           {position.location}
                         </div>
                         <span className="text-xs">{formatTimeAgo(position.created_at)}</span>
                       </div>
                       <div className="flex items-center justify-between text-xs text-gray-400 mt-2">
                         <span>{position.applicant_count} applicant{position.applicant_count !== 1 ? 's' : ''}</span>
                       </div>
                     </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <p className="mb-4">No job postings yet</p>
                    <a 
                      href="/recruit/post-job"
                      className="inline-flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Post Your First Job
                    </a>
                  </div>
                )}
              </div>
              {jobPostings.length > 0 && (
                <a
                  href="/recruit"
                  className="w-full mt-6 bg-gradient-to-r from-purple-600 to-indigo-700 text-white font-bold py-3 px-4 rounded-xl hover:opacity-90 transition-all duration-300 shadow-md hover:shadow-lg flex items-center justify-center gap-2"
                >
                  View All Positions
                  <ArrowRight className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
