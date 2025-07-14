"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { MessageCircle, Eye, User } from 'lucide-react';
import MessagingChatPopup from '@/components/MessagingChatPopup';
import ApplicationViewerModal from '@/components/ApplicationViewerModal';
import { getCurrentUser, getJobApplicants, getRecruiterLastViewedApplicants, updateRecruiterLastViewedApplicants } from '@/utils/supabase';

interface Applicant {
  id: string;
  applied_at: string;
  status: string;
  job_postings: {
    id: string;
    job_title: string;
    company_name: string;
  };
  profiles: {
    user_id: string;
    first_name: string;
    last_name: string;
    email: string;
    university: string;
    graduation_year_end: number;
    current_level: string;
  };
}

export default function ApplicantsPage() {
  const router = useRouter();
  const [applicants, setApplicants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [messagingPopup, setMessagingPopup] = useState({
    isOpen: false,
    recipientId: '',
    recipientName: ''
  });
  const [applicationViewer, setApplicationViewer] = useState({
    isOpen: false,
    application: null
  });
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [lastViewedTimestamp, setLastViewedTimestamp] = useState<string | null>(null);

  useEffect(() => {
    loadCurrentUser();
    loadLastViewedTimestamp();
    loadApplicants();
  }, []);

  useEffect(() => {
    // Update last viewed timestamp when applicants are loaded and user is available
    if (applicants.length > 0 && currentUser && !loading) {
      updateRecruiterLastViewedApplicants();
    }
  }, [applicants, currentUser, loading]);

  const loadCurrentUser = async () => {
    const { user, profile } = await getCurrentUser();
    if (user && profile) {
      setCurrentUser({ user, profile });
    }
  };

  const loadLastViewedTimestamp = async () => {
    const result = await getRecruiterLastViewedApplicants();
    if (result.success) {
      setLastViewedTimestamp(result.lastViewed);
    }
  };

  const loadApplicants = async () => {
    try {
      setLoading(true);
      console.log('🔄 Loading applicants...');
      const result = await getJobApplicants();
      
      console.log('📋 Applicants result:', {
        success: result.success,
        applicantsCount: result.applicants?.length || 0,
        applicants: result.applicants,
        error: result.error
      });
      
      if (result.success) {
        // Debug each applicant's profile data
        result.applicants?.forEach((applicant: any, index: number) => {
          console.log(`👤 Applicant ${index + 1}:`, {
            id: applicant.id,
            user_id: applicant.user_id,
            hasProfiles: !!applicant.profiles,
            profiles: applicant.profiles
          });
        });
        
        setApplicants(result.applicants || []);
        setError(null);
      } else {
        setError(result.error || 'Failed to load applicants');
      }
    } catch (error) {
      console.error('Error loading applicants:', error);
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleMessageCandidate = (applicant: any) => {
    if (!applicant.profiles) {
      alert('Cannot message this candidate - profile information is not available.');
      return;
    }
    
    setMessagingPopup({
      isOpen: true,
      recipientId: applicant.profiles.user_id,
      recipientName: `${applicant.profiles.first_name} ${applicant.profiles.last_name}`
    });
  };

  const closeMessaging = () => {
    setMessagingPopup({
      isOpen: false,
      recipientId: '',
      recipientName: ''
    });
  };

  const handleViewApplication = (applicant: any) => {
    setApplicationViewer({
      isOpen: true,
      application: applicant
    });
  };

  const closeApplicationViewer = () => {
    setApplicationViewer({
      isOpen: false,
      application: null
    });
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'submitted':
        return 'bg-blue-50 border-blue-400 text-blue-700';
      case 'reviewed':
        return 'bg-yellow-50 border-yellow-400 text-yellow-700';
      case 'interviewing':
        return 'bg-purple-50 border-purple-400 text-purple-700';
      case 'offered':
        return 'bg-green-50 border-green-400 text-green-700';
      case 'hired':
        return 'bg-emerald-50 border-emerald-400 text-emerald-700';
      case 'rejected':
        return 'bg-red-50 border-red-400 text-red-600';
      default:
        return 'bg-gray-50 border-gray-400 text-gray-700';
    }
  };

  const getStatusText = (status: string) => {
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  const isNewApplicant = (appliedAt: string) => {
    if (!lastViewedTimestamp) {
      // If no last viewed timestamp, consider all applicants as potentially new
      // But only show as new if applied within last 7 days to avoid overwhelming
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      return new Date(appliedAt) > sevenDaysAgo;
    }
    
    return new Date(appliedAt) > new Date(lastViewedTimestamp);
  };

  if (loading) {
    return (
      <div className="bg-blue-50 min-h-screen py-10 px-2 sm:px-6 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading applicants...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-blue-50 min-h-screen py-10 px-2 sm:px-6 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-600 text-lg font-semibold mb-2">Error</div>
          <p className="text-gray-600">{error}</p>
          <button 
            onClick={() => {
              loadApplicants();
              // Update timestamp when retrying to clear "new" status
              updateRecruiterLastViewedApplicants();
            }}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-blue-50 min-h-screen py-10 px-2 sm:px-6">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold px-2 pt-2 pb-6 text-gray-900">Job Applicants</h1>
          <button 
            onClick={() => {
              loadApplicants();
              // Update timestamp when manually refreshing to clear "new" status
              updateRecruiterLastViewedApplicants();
            }}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
          >
            Refresh
          </button>
        </div>

        {applicants.length === 0 ? (
          <div className="text-center py-12">
            <User className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No applicants yet</h3>
            <p className="text-gray-500">
              Applications will appear here when students apply to your job postings.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            {applicants.map((applicant) => {
              const isNew = isNewApplicant(applicant.applied_at);
              return (
                <div
                  key={applicant.id}
                  className={`rounded-2xl shadow-lg border p-6 flex flex-col gap-4 relative ${
                    isNew ? 'border-4 border-yellow-400' : 'bg-white border-blue-100'
                  }`}
                >
                  {/* New Applicant Banner */}
                  {isNew && (
                    <div className="absolute top-1 right-4 bg-yellow-400 border-2 border-yellow-300 text-white text-xs font-bold px-3 py-1 rounded-full shadow-sm uppercase tracking-wide z-10">
                      New Applicant
                    </div>
                  )}
                  
                  {/* Job Title */}
                  <div className="text-sm font-medium text-blue-600 mb-2">
                    Applied for: {applicant.job_postings.job_title}
                  </div>

                  {/* Applicant Info */}
                  <div className="flex flex-wrap gap-x-8 gap-y-2 items-center justify-between">
                    <div className="min-w-[200px]">
                      <div className="text-xs text-gray-400 uppercase font-semibold mb-1 tracking-wide">Applicant Info</div>
                      <div className="font-bold text-lg text-gray-900">
                        {applicant.profiles ? 
                          `${applicant.profiles.first_name} ${applicant.profiles.last_name}` : 
                          'Profile not found'
                        }
                      </div>
                      <div className="text-gray-700 text-sm">
                        {applicant.profiles ? 
                          `${applicant.profiles.university || 'University not specified'} • ${applicant.profiles.graduation_year_end || 'Year not specified'}` :
                          'Profile details unavailable'
                        }
                      </div>
                      <div className="text-gray-500 text-sm">
                        {applicant.profiles?.email || 'Email not available'}
                      </div>
                      {!applicant.profiles && (
                        <div className="text-red-500 text-xs mt-1">
                          ⚠️ Profile data missing for user ID: {applicant.user_id}
                        </div>
                      )}
                    </div>
                    
                    {/* Comp Level - commented out for now */}
                    {/* <div>
                      <div className="text-xs text-gray-400 uppercase font-semibold mb-1 tracking-wide">Comp Lvl.</div>
                      <div className="font-semibold text-lg text-purple-600 whitespace-nowrap">
                        {applicant.profiles.current_level || 'N/A'}
                      </div>
                    </div> */}
                    
                    <div className="min-w-[120px]">
                      <div className="text-xs text-gray-400 uppercase font-semibold mb-1 tracking-wide">Applied</div>
                      <div className="text-gray-700 text-sm">{formatDate(applicant.applied_at)}</div>
                    </div>
                  </div>

                  {/* Bottom row: Status and Actions */}
                  <div className="flex flex-wrap items-center gap-4 justify-between border-t pt-4 mt-2">
                    <div className="flex items-center gap-4">
                      <span className="font-semibold text-gray-700 mr-2">Status:</span>
                      <div className={`px-3 py-1 rounded-lg border text-sm font-semibold ${getStatusColor(applicant.status)}`}>
                        {getStatusText(applicant.status)}
                      </div>
                    </div>
                    
                    <div className="flex gap-3 items-center">
                      <button
                        onClick={() => handleMessageCandidate(applicant)}
                        className="p-3 bg-emerald-100 hover:bg-emerald-200 text-emerald-700 rounded-full transition-colors"
                        title="Send message to candidate"
                      >
                        <MessageCircle className="w-5 h-5" />
                      </button>
                      
                      <button
                        onClick={() => handleMessageCandidate(applicant)}
                        className="bg-indigo-500 hover:bg-indigo-600 text-white font-semibold px-4 py-2 rounded-lg shadow-sm transition flex items-center gap-2"
                      >
                        <MessageCircle className="w-4 h-4" />
                        Message Candidate
                      </button>
                      
                      <button 
                        onClick={() => {
                          if (applicant.profiles?.user_id) {
                            router.push(`/profile/${applicant.profiles.user_id}`);
                          } else {
                            alert('Profile not available for this applicant');
                          }
                        }}
                        className="bg-blue-500 hover:bg-blue-600 text-white font-semibold px-4 py-2 rounded-lg shadow-sm transition flex items-center gap-2"
                      >
                        <Eye className="w-4 h-4" />
                        View Profile
                      </button>
                      
                      <button 
                        onClick={() => handleViewApplication(applicant)}
                        className="bg-purple-500 hover:bg-purple-600 text-white font-semibold px-4 py-2 rounded-lg shadow-sm transition"
                      >
                        View Application
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {applicants.length > 0 && (
          <div className="mt-8 text-center">
            <p className="text-gray-500 text-sm">
              Showing {applicants.length} applicant{applicants.length === 1 ? '' : 's'}
            </p>
          </div>
        )}
      </div>

      {/* Messaging Popup */}
      {currentUser && (
        <MessagingChatPopup
          isOpen={messagingPopup.isOpen}
          onClose={closeMessaging}
          recipientId={messagingPopup.recipientId}
          currentUserId={currentUser.user.id}
        />
      )}

      {/* Application Viewer Modal */}
      <ApplicationViewerModal
        isOpen={applicationViewer.isOpen}
        onClose={closeApplicationViewer}
        application={applicationViewer.application}
      />
    </div>
  );
}
