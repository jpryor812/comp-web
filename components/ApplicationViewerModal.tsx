'use client';

import { useState, useEffect } from 'react';
import { 
  X, 
  Download, 
  ExternalLink, 
  FileText, 
  Video, 
  User,
  Calendar,
  Mail,
  GraduationCap,
  Building
} from 'lucide-react';

interface ApplicationData {
  id: string;
  applied_at: string;
  status: string;
  resume_url?: string;
  cover_letter_url?: string;
  portfolio_website?: string;
  investment_thesis_url?: string;
  other_document_url?: string;
  video_url?: string;
  application_data?: any;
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
    username: string;
    university: string;
    degree_major: string;
    minor: string;
    graduation_year_start: number;
    graduation_year_end: number;
    gpa: number;
    summary_text: string;
    skills: string[];
    industries_of_interest: string[];
    current_level: number;
  };
}

interface ApplicationViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
  application: ApplicationData | null;
}

export default function ApplicationViewerModal({ isOpen, onClose, application }: ApplicationViewerModalProps) {
  if (!isOpen || !application) return null;

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString(undefined, { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'submitted':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'reviewed':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'interviewing':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'offered':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'hired':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'rejected':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const handleFileDownload = (url: string, filename: string) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const profile = application.profiles;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-r from-purple-100 to-blue-100 p-6 rounded-t-2xl border-b">
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-1">
                Job Application Review
              </h2>
              <p className="text-gray-700">
                {profile.first_name} {profile.last_name} • {application.job_postings.job_title}
              </p>
            </div>
            <button 
              onClick={onClose}
              className="p-2 hover:bg-white hover:bg-opacity-50 rounded-full transition"
            >
              <X className="w-6 h-6 text-gray-600" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-8">
          {/* Application Overview */}
          <div className="bg-gray-50 rounded-xl p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Application Overview</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <div className="text-sm text-gray-500 mb-1">Applied Date</div>
                <div className="font-semibold text-gray-900">{formatDate(application.applied_at)}</div>
              </div>
              <div>
                <div className="text-sm text-gray-500 mb-1">Status</div>
                <div className={`inline-block px-3 py-1 rounded-full text-sm font-semibold border ${getStatusColor(application.status)}`}>
                  {application.status.charAt(0).toUpperCase() + application.status.slice(1)}
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-500 mb-1">Application ID</div>
                <div className="font-mono text-sm text-gray-700">{application.id}</div>
              </div>
            </div>
          </div>

          {/* Applicant Profile Summary */}
          <div className="bg-white border rounded-xl p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <User className="w-5 h-5 text-purple-600" />
              Applicant Profile
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Personal Info */}
              <div>
                <h4 className="font-semibold text-gray-800 mb-3">Personal Information</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-gray-400" />
                    <span className="font-medium text-gray-900">{profile.first_name} {profile.last_name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-700">{profile.email}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-gray-400">@</span>
                    <span className="text-gray-700">{profile.username}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-gray-400">📊</span>
                    <span className="text-gray-700">Level {profile.current_level}</span>
                  </div>
                </div>
              </div>

              {/* Education */}
              <div>
                <h4 className="font-semibold text-gray-800 mb-3">Education</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <GraduationCap className="w-4 h-4 text-gray-400" />
                    <span className="font-medium text-gray-900">{profile.university || 'University not specified'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Building className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-700">{profile.degree_major || 'Major not specified'}</span>
                    {profile.minor && <span className="text-gray-500">• Minor in {profile.minor}</span>}
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-700">
                      {profile.graduation_year_start && profile.graduation_year_end 
                        ? `${profile.graduation_year_start} - ${profile.graduation_year_end}`
                        : 'Graduation year not specified'
                      }
                    </span>
                  </div>
                  {profile.gpa && (
                    <div className="flex items-center gap-2">
                      <span className="text-gray-400">🎓</span>
                      <span className="text-gray-700">GPA: {profile.gpa}/4.0</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Summary */}
            {profile.summary_text && (
              <div className="mt-6">
                <h4 className="font-semibold text-gray-800 mb-3">Summary</h4>
                <p className="text-gray-700 leading-relaxed bg-gray-50 p-4 rounded-lg">
                  {profile.summary_text}
                </p>
              </div>
            )}

            {/* Skills */}
            {profile.skills && profile.skills.length > 0 && (
              <div className="mt-6">
                <h4 className="font-semibold text-gray-800 mb-3">Skills</h4>
                <div className="flex flex-wrap gap-2">
                  {profile.skills.map((skill, index) => (
                    <span 
                      key={index}
                      className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-medium"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Industries of Interest */}
            {profile.industries_of_interest && profile.industries_of_interest.length > 0 && (
              <div className="mt-6">
                <h4 className="font-semibold text-gray-800 mb-3">Industries of Interest</h4>
                <div className="flex flex-wrap gap-2">
                  {profile.industries_of_interest.map((industry, index) => (
                    <span 
                      key={index}
                      className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium"
                    >
                      {industry}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Submitted Materials */}
          <div className="bg-white border rounded-xl p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <FileText className="w-5 h-5 text-blue-600" />
              Submitted Materials
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Resume */}
              {application.resume_url && (
                <div className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                        <FileText className="w-5 h-5 text-red-600" />
                      </div>
                      <div>
                        <div className="font-semibold text-gray-900">Resume</div>
                        <div className="text-sm text-gray-500">PDF Document</div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button 
                        onClick={() => window.open(application.resume_url, '_blank')}
                        className="p-2 hover:bg-gray-200 rounded-lg transition"
                        title="View Resume"
                      >
                        <ExternalLink className="w-4 h-4 text-gray-600" />
                      </button>
                      <button 
                        onClick={() => handleFileDownload(application.resume_url!, 'resume.pdf')}
                        className="p-2 hover:bg-gray-200 rounded-lg transition"
                        title="Download Resume"
                      >
                        <Download className="w-4 h-4 text-gray-600" />
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Cover Letter */}
              {application.cover_letter_url && (
                <div className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                        <FileText className="w-5 h-5 text-green-600" />
                      </div>
                      <div>
                        <div className="font-semibold text-gray-900">Cover Letter</div>
                        <div className="text-sm text-gray-500">PDF Document</div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button 
                        onClick={() => window.open(application.cover_letter_url, '_blank')}
                        className="p-2 hover:bg-gray-200 rounded-lg transition"
                        title="View Cover Letter"
                      >
                        <ExternalLink className="w-4 h-4 text-gray-600" />
                      </button>
                      <button 
                        onClick={() => handleFileDownload(application.cover_letter_url!, 'cover-letter.pdf')}
                        className="p-2 hover:bg-gray-200 rounded-lg transition"
                        title="Download Cover Letter"
                      >
                        <Download className="w-4 h-4 text-gray-600" />
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Investment Thesis */}
              {application.investment_thesis_url && (
                <div className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                        <FileText className="w-5 h-5 text-purple-600" />
                      </div>
                      <div>
                        <div className="font-semibold text-gray-900">Investment Thesis</div>
                        <div className="text-sm text-gray-500">PDF Document</div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button 
                        onClick={() => window.open(application.investment_thesis_url, '_blank')}
                        className="p-2 hover:bg-gray-200 rounded-lg transition"
                        title="View Investment Thesis"
                      >
                        <ExternalLink className="w-4 h-4 text-gray-600" />
                      </button>
                      <button 
                        onClick={() => handleFileDownload(application.investment_thesis_url!, 'investment-thesis.pdf')}
                        className="p-2 hover:bg-gray-200 rounded-lg transition"
                        title="Download Investment Thesis"
                      >
                        <Download className="w-4 h-4 text-gray-600" />
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Other Document */}
              {application.other_document_url && (
                <div className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                        <FileText className="w-5 h-5 text-orange-600" />
                      </div>
                      <div>
                        <div className="font-semibold text-gray-900">Other Document</div>
                        <div className="text-sm text-gray-500">Document</div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button 
                        onClick={() => window.open(application.other_document_url, '_blank')}
                        className="p-2 hover:bg-gray-200 rounded-lg transition"
                        title="View Document"
                      >
                        <ExternalLink className="w-4 h-4 text-gray-600" />
                      </button>
                      <button 
                        onClick={() => handleFileDownload(application.other_document_url!, 'other-document.pdf')}
                        className="p-2 hover:bg-gray-200 rounded-lg transition"
                        title="Download Document"
                      >
                        <Download className="w-4 h-4 text-gray-600" />
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Video */}
              {application.video_url && (
                <div className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-pink-100 rounded-lg flex items-center justify-center">
                        <Video className="w-5 h-5 text-pink-600" />
                      </div>
                      <div>
                        <div className="font-semibold text-gray-900">Video Introduction</div>
                        <div className="text-sm text-gray-500">Video File</div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button 
                        onClick={() => window.open(application.video_url, '_blank')}
                        className="p-2 hover:bg-gray-200 rounded-lg transition"
                        title="View Video"
                      >
                        <ExternalLink className="w-4 h-4 text-gray-600" />
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Portfolio Website */}
              {application.portfolio_website && (
                <div className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                        <ExternalLink className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <div className="font-semibold text-gray-900">Portfolio Website</div>
                        <div className="text-sm text-gray-500 truncate max-w-40">{application.portfolio_website}</div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button 
                        onClick={() => window.open(application.portfolio_website, '_blank')}
                        className="p-2 hover:bg-gray-200 rounded-lg transition"
                        title="Visit Portfolio"
                      >
                        <ExternalLink className="w-4 h-4 text-gray-600" />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* No materials submitted */}
            {!application.resume_url && 
             !application.cover_letter_url && 
             !application.investment_thesis_url && 
             !application.other_document_url && 
             !application.video_url && 
             !application.portfolio_website && (
              <div className="text-center py-8 text-gray-500">
                <FileText className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                <p>No additional materials submitted with this application.</p>
              </div>
            )}
          </div>

          {/* Application Data */}
          {application.application_data && Object.keys(application.application_data).length > 0 && (
            <div className="bg-white border rounded-xl p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Additional Application Information</h3>
              <div className="bg-gray-50 rounded-lg p-4">
                <pre className="text-sm text-gray-700 whitespace-pre-wrap">
                  {JSON.stringify(application.application_data, null, 2)}
                </pre>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
} 