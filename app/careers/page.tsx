'use client';

import { useState, useEffect } from 'react';
import { Search, MapPin, Briefcase, Clock, Building, ChevronRight } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { fetchJobPostings } from '@/utils/supabase';



function JobSummaryCard({ job, selected, onClick, matchScore }: any) {
  const getScoreColor = (score: number) => {
    if (score >= 95) return 'text-green-600 bg-green-100';
    if (score >= 85) return 'text-blue-600 bg-blue-100';
    if (score >= 75) return 'text-yellow-600 bg-yellow-100';
    if (score >= 65) return 'text-orange-600 bg-orange-100';
    return 'text-gray-600 bg-gray-100';
  };

  const getScoreLabel = (score: number) => {
    if (score >= 95) return 'Excellent';
    if (score >= 85) return 'Very Good';
    if (score >= 75) return 'Good';
    if (score >= 65) return 'Fair';
    return 'Poor';
  };

  return (
    <div
      className={cn(
        'cursor-pointer p-4 mb-3 rounded-2xl border-2 transition-all duration-300 ease-in-out',
        'hover:shadow-lg hover:border-purple-300 hover:scale-[1.02]',
        selected
          ? 'bg-purple-50 border-purple-400 shadow-xl scale-[1.03]'
          : 'bg-white border-gray-100'
      )}
      onClick={onClick}
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center">
          <Building className="h-5 w-5 mr-3 text-gray-400" />
          <span className="font-bold text-lg text-gray-800">{job.title}</span>
        </div>
        {matchScore && (
          <div className={`px-3 py-1 rounded-full text-xs font-semibold ${getScoreColor(matchScore.overall_score)}`}>
            {matchScore.overall_score}% {getScoreLabel(matchScore.overall_score)}
          </div>
        )}
      </div>
      <div className="text-sm text-gray-600 pl-8 mb-3">{job.company}</div>
      <div className="flex items-center text-xs text-gray-500 pl-8 space-x-4">
        <div className="flex items-center">
          <Briefcase className="h-4 w-4 mr-1.5" />
          <span>{job.type}</span>
        </div>
        <div className="flex items-center">
          <MapPin className="h-4 w-4 mr-1.5" />
          <span>{job.location}</span>
        </div>
        <div className="flex items-center">
          <Clock className="h-4 w-4 mr-1.5" />
          <span>{job.posted}</span>
        </div>
      </div>
      <p className="text-sm text-gray-700 mt-3 pl-8 line-clamp-2">{job.summary}</p>
    </div>
  );
}

function JobPreviewPane({ job, matchScores, setMatchScores }: any) {
  const router = useRouter();
  
  if (!job) {
    return (
      <div className="flex items-center justify-center h-full bg-gray-50 text-gray-400 text-xl rounded-2xl">
        <div className="text-center">
          <Briefcase size={64} className="mx-auto text-gray-300" />
          <p className="mt-4">Select a job to see the details</p>
        </div>
      </div>
    );
  }

  const handleApplyNow = () => {
    console.log('🚀 handleApplyNow called with job data:', {
      id: job.id,
      title: job.title,
      educationModules: job.educationModules,
      challenges: job.challenges,
      educationModulesType: typeof job.educationModules,
      challengesType: typeof job.challenges
    });

    // Debug the job.id value specifically
    console.log('🔍 Detailed job.id analysis:', {
      jobId: job.id,
      jobIdType: typeof job.id,
      jobIdValue: JSON.stringify(job.id),
      jobIdString: String(job.id),
      isUuid: /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(job.id))
    });

    // Validate job.id before proceeding
    if (!job.id || typeof job.id !== 'string' || job.id.trim() === '') {
      console.error('❌ Invalid job.id detected:', {
        jobId: job.id,
        jobIdType: typeof job.id,
        jobObject: job
      });
      alert('Error: Invalid job ID. Please try refreshing the page and selecting a different job.');
      return;
    }

    // Check if job ID is a valid UUID format
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(job.id)) {
      console.error('❌ Job ID is not a valid UUID:', {
        jobId: job.id,
        jobIdType: typeof job.id,
        isUuid: false,
        jobObject: job
      });
      alert('Error: Invalid job ID format. This job posting may be from test data. Please contact support.');
      return;
    }

    // Create URL parameters with job data
    const params = new URLSearchParams({
      jobId: String(job.id).trim(),
      jobTitle: job.title,
      companyName: job.company,
      aboutCompany: job.aboutCompany || 'We are a leading financial services company committed to excellence and innovation.',
      jobDescription: job.jobDescription || 'This role involves analyzing investment opportunities and supporting portfolio managers in making informed decisions.',
      tasks: job.tasks || '• Analyze market trends and investment opportunities\n• Support portfolio managers with research\n• Prepare investment reports and presentations\n• Collaborate with team members on various projects',
      minQualifications: job.minQualifications || '• Currently pursuing a degree in Finance, Economics, or related field\n• Strong analytical and quantitative skills\n• Proficiency in Excel and financial modeling\n• Excellent communication skills',
      niceToHaves: job.niceToHaves || '• Experience with Bloomberg Terminal\n• Knowledge of programming languages (Python, R)\n• Previous internship experience in finance\n• CFA or progress toward CFA designation',
      salaryBenefits: job.salaryBenefits || '• Competitive salary\n• Health, dental, and vision insurance\n• 401(k) matching\n• Professional development opportunities\n• Flexible work arrangements',
      additionalInfo: job.additionalInfo || 'This is a great opportunity to gain hands-on experience in the investment industry and work with experienced professionals.',
      educationModules: JSON.stringify(job.educationModules || []),
      challenges: JSON.stringify(job.challenges || []),
      competitionRanking: job.competitionRanking || '',
      investmentThesisRequired: String(job.investmentThesisRequired || false),
      resumeRequirement: job.resumeRequirement || 'required',
      coverLetterRequirement: job.coverLetterRequirement || 'optional',
      portfolioRequirement: job.portfolioRequirement || 'optional',
      otherRequirement: job.otherRequirement || 'none',
      otherText: job.otherText || ''
    });

    console.log('📄 URL params being created:', {
      jobId: job.id,
      educationModules: JSON.stringify(job.educationModules || []),
      challenges: JSON.stringify(job.challenges || [])
    });

    console.log('🔗 Full URL being generated:', `/careers/apply?${params.toString()}`);

    router.push(`/careers/apply?${params.toString()}`);
  };

  return (
    <div className="p-8 bg-white rounded-2xl shadow-sm h-full overflow-y-auto max-h-[calc(100vh-10rem)]">
      <h2 className="text-3xl font-extrabold text-gray-900 mb-2">{job.title}</h2>
      <div className="flex items-center text-lg text-gray-600 mb-4">
        <span className="font-semibold">{job.company}</span>
        <span className="mx-2">•</span>
        <span>{job.location}</span>
      </div>
      <div className="flex items-center gap-4 text-sm text-gray-500 mb-6 pb-6 border-b border-gray-100">
          <div className="flex items-center gap-1.5 bg-gray-100 px-3 py-1 rounded-full">
            <Briefcase size={14} /> {job.type}
          </div>
          <div className="flex items-center gap-1.5 bg-gray-100 px-3 py-1 rounded-full">
            <Clock size={14} /> {job.posted}
          </div>
      </div>
      
      <div className="space-y-6 text-gray-700">
        {job.aboutCompany && (
          <div>
            <h3 className="font-bold text-xl mb-3 text-gray-800">About the Company</h3>
            <div dangerouslySetInnerHTML={{ __html: job.aboutCompany }} />
          </div>
        )}
        {job.jobDescription && (
          <div>
            <h3 className="font-bold text-xl mb-3 text-gray-800">About the Role</h3>
            <div dangerouslySetInnerHTML={{ __html: job.jobDescription }} />
          </div>
        )}
        {job.tasks && (
          <div>
            <h3 className="font-bold text-xl mb-3 text-gray-800">Responsibilities</h3>
            <div dangerouslySetInnerHTML={{ __html: job.tasks }} />
          </div>
        )}
        {job.minQualifications && (
          <div>
            <h3 className="font-bold text-xl mb-3 text-gray-800">Minimum Qualifications</h3>
            <div dangerouslySetInnerHTML={{ __html: job.minQualifications }} />
          </div>
        )}
        {job.niceToHaves && (
          <div>
            <h3 className="font-bold text-xl mb-3 text-gray-800">Nice to Haves</h3>
            <div dangerouslySetInnerHTML={{ __html: job.niceToHaves }} />
          </div>
        )}
        {job.salaryBenefits && (
          <div>
            <h3 className="font-bold text-xl mb-3 text-gray-800">Salary & Benefits</h3>
            <div dangerouslySetInnerHTML={{ __html: job.salaryBenefits }} />
          </div>
        )}
        {job.additionalInfo && (
          <div>
            <h3 className="font-bold text-xl mb-3 text-gray-800">Additional Information</h3>
            <div dangerouslySetInnerHTML={{ __html: job.additionalInfo }} />
          </div>
        )}
      </div>

      <div className="mt-8 space-y-4">
        {/* Match Score Section */}
        <div className="bg-gray-50 p-4 rounded-xl">
          <h3 className="font-semibold text-gray-800 mb-2">Your Match Score</h3>
          <div className="flex items-center justify-between">
            <div className="text-2xl font-bold text-purple-600">
              {matchScores[job.id] ? `${matchScores[job.id].overall_score}%` : '--'}
            </div>
            <button 
              onClick={async () => {
                try {
                  console.log('🎯 Generating match score for job:', job.id);
                  alert('Match score generation coming soon!');
                } catch (error) {
                  console.error('❌ Error generating match score:', error);
                  alert('Failed to generate match score. Please try again.');
                }
              }}
              className="px-4 py-2 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 text-sm font-medium"
            >
              {matchScores[job.id] ? 'Regenerate Score' : 'Generate Score'}
            </button>
          </div>
          {matchScores[job.id] && (
            <div className="mt-2 text-sm text-gray-600">
              {matchScores[job.id].summary}
            </div>
          )}
        </div>

        <button 
          onClick={handleApplyNow}
          className="w-full bg-purple-600 text-white px-6 py-4 rounded-xl font-semibold hover:bg-purple-700 transition-transform transform hover:scale-105 flex items-center justify-center gap-2 group"
        >
          Apply Now
          <ChevronRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
        </button>
      </div>
    </div>
  );
}

export default function CareersPage() {
  const [selectedJobIdx, setSelectedJobIdx] = useState(0);
  const [jobs, setJobs] = useState<any[]>([]);
  const [matchScores, setMatchScores] = useState<{[key: string]: any}>({});
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilters, setActiveFilters] = useState<string[]>([]);

  // Fetch job postings on component mount
  useEffect(() => {
    const loadJobs = async () => {
      try {
        setLoading(true);
        console.log('🔄 Fetching job postings...');
        const jobPostings = await fetchJobPostings();
        console.log('📋 Job postings received:', { 
          count: jobPostings.length, 
          jobs: jobPostings 
        });
        
        // Debug: Log the first job's education modules and challenges
        if (jobPostings.length > 0) {
          console.log('🔍 First job data structure:', {
            id: jobPostings[0].id,
            title: jobPostings[0].title,
            educationModules: jobPostings[0].educationModules,
            challenges: jobPostings[0].challenges,
            educationModulesType: typeof jobPostings[0].educationModules,
            challengesType: typeof jobPostings[0].challenges
          });
          
          // Debug all job IDs
          console.log('🆔 All job IDs loaded:', jobPostings.map((job: any) => ({
            id: job.id,
            title: job.title,
            idType: typeof job.id,
            idString: String(job.id)
          })));
        }
        
        setJobs(jobPostings);

        // Note: Match scores will be fetched on-demand when needed
        // This avoids TypeScript import issues for now
        
      } catch (error) {
        console.error('❌ Error loading job postings:', error);
      } finally {
        setLoading(false);
      }
    };

    loadJobs();
  }, []);

  const filteredJobs = jobs.filter(job => {
    const matchesSearch = job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         job.company.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilters = activeFilters.length === 0 || activeFilters.includes(job.type);
    return matchesSearch && matchesFilters;
  });

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const handleFilterToggle = (filter: string) => {
    setActiveFilters(prev => 
      prev.includes(filter) 
        ? prev.filter(f => f !== filter)
        : [...prev, filter]
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-purple-50/20 text-gray-800 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading job postings...</p>
        </div>
      </div>
    );
  }

  // Show message if no jobs are available
  if (!loading && jobs.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-purple-50/20 text-gray-800 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">No Job Postings Available</h2>
          <p className="text-gray-600 mb-6">
            There are currently no active job postings. Please check back later or contact support.
          </p>
          <button 
            onClick={() => window.location.reload()}
            className="bg-purple-600 text-white px-6 py-3 rounded-lg hover:bg-purple-700 transition-colors"
          >
            Refresh Page
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-purple-50/20 text-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Header */}
        <div className="text-center mb-6">
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-3xl md:text-4xl bg-clip-text text-transparent bg-gradient-to-r from-purple-600 to-blue-500">
            Find Your Next Opportunity
          </h1>
          <p className="mt-2 max-w-md mx-auto text-base text-gray-500 sm:text-md md:text-lg md:max-w-3xl">
            Land your next job or internship!
          </p>
          <button 
            onClick={async () => {
              console.log('🔄 Manual refresh triggered');
              setLoading(true);
              try {
                const jobPostings = await fetchJobPostings();
                console.log('📋 Manual refresh result:', jobPostings);
                setJobs(jobPostings);
                alert(`Refreshed! Found ${jobPostings.length} job postings.`);
              } catch (error) {
                console.error('❌ Manual refresh error:', error);
                alert('Error refreshing jobs. Check console.');
              } finally {
                setLoading(false);
              }
            }}
            className="mt-4 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 text-sm"
          >
            🔄 Refresh Jobs (Debug)
          </button>
        </div>

        {/* Search and Filter Bar */}
        <div className="mb-4 p-2 bg-purple-50 backdrop-blur-sm rounded-2xl border-2 border-gray-100 flex items-center justify-between gap-4 sticky top-4 z-20">
          <div className="relative flex-grow max-w-lg">
            <input
              type="text"
              placeholder="Search jobs, companies, or keywords..."
              value={searchTerm}
              onChange={handleSearch}
              className="w-full pl-12 pr-4 py-3 rounded-xl border-2 border-transparent bg-white/80 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent transition-all"
            />
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-6 w-6 text-gray-400" />
          </div>
          <div className="flex items-center gap-2">
            {['internship', 'full-time', 'remote'].map(filter => (
              <button 
                key={filter} 
                onClick={() => handleFilterToggle(filter)}
                className={`px-4 py-2.5 rounded-xl font-semibold text-sm transition-colors shadow-sm whitespace-nowrap ${
                  activeFilters.includes(filter)
                    ? 'bg-purple-600 text-white'
                    : 'bg-white text-gray-700 hover:bg-purple-100 hover:text-purple-800'
                }`}
              >
                {filter.charAt(0).toUpperCase() + filter.slice(1)}
              </button>
            ))}
            <button className="px-4 py-2.5 rounded-xl bg-white text-gray-700 font-semibold text-sm hover:bg-purple-100 hover:text-purple-800 transition-colors shadow-sm flex items-center gap-1.5 whitespace-nowrap">
              Location <span className="text-lg">↓</span>
            </button>
          </div>
        </div>

        {/* Double Pane Layout */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Left Pane: Job List */}
          <div className="md:col-span-5 lg:col-span-5">
            <div>
              <h2 className="text-2xl font-bold mb-4 pl-2">Jobs ({filteredJobs.length})</h2>
              {filteredJobs.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  {jobs.length === 0 ? (
                    <div>
                      <p className="text-lg">No job postings available yet.</p>
                      <p className="text-sm mt-2">Companies will post jobs here soon!</p>
                      <p className="text-xs mt-2 text-gray-400">Loaded {jobs.length} jobs from database</p>
                    </div>
                  ) : (
                    <div>
                      <p>No jobs match your search criteria.</p>
                      {searchTerm && <p className="text-sm mt-2">Try adjusting your search terms.</p>}
                      <p className="text-xs mt-2 text-gray-400">Showing 0 of {jobs.length} total jobs</p>
                    </div>
                  )}
                </div>
              ) : (
                filteredJobs.map((job, idx) => (
                  <JobSummaryCard
                    key={job.id}
                    job={job}
                    selected={selectedJobIdx === idx}
                    onClick={() => setSelectedJobIdx(idx)}
                    matchScore={matchScores[job.id]}
                  />
                ))
              )}
            </div>
          </div>

          {/* Right Pane: Job Preview */}
          <div className="md:col-span-7 lg:col-span-7">
            {/* This empty div acts as a spacer to align the top of the JobPreviewPane with the first job card */}
            <div className="h-12" />
            <div className="sticky top-26">
              {/* Debug: Log the selected job */}
              {filteredJobs.length > 0 && (() => {
                const selectedJob = filteredJobs[selectedJobIdx];
                console.log('🎯 Selected job for JobPreviewPane:', {
                  selectedJobIdx,
                  selectedJob,
                  jobId: selectedJob?.id,
                  jobIdType: typeof selectedJob?.id,
                  filteredJobsLength: filteredJobs.length
                });
                return null;
              })()}
              
              {/* Safety check: Ensure selectedJobIdx is valid and job exists */}
              {filteredJobs.length > 0 && selectedJobIdx < filteredJobs.length && filteredJobs[selectedJobIdx] ? (
                <JobPreviewPane 
                  job={filteredJobs[selectedJobIdx]} 
                  matchScores={matchScores}
                  setMatchScores={setMatchScores}
                />
              ) : (
                <div className="p-8 bg-white rounded-2xl shadow-sm h-full flex items-center justify-center">
                  <div className="text-center text-gray-500">
                    <p>No job selected or job data unavailable</p>
                    <p className="text-sm mt-2">
                      Jobs loaded: {filteredJobs.length}, Selected index: {selectedJobIdx}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 