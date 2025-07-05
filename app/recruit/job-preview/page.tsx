'use client';

import { useSearchParams } from 'next/navigation';
import { Search, MapPin, Briefcase, Clock, Building, ChevronRight, Share2 } from 'lucide-react';
import { cn } from '@/lib/utils';

// Mock job listings for the left panel
const mockJobs = [
  {
    id: 1,
    title: 'Investment Analyst Intern',
    company: 'Finance Corp',
    location: 'New York, NY',
    type: 'Internship',
    posted: '2 days ago',
    isPreview: false
  },
  {
    id: 2,
    title: 'Equity Research Intern',
    company: 'Investment Corp',
    location: 'Chicago, IL',
    type: 'Internship',
    posted: '1 day ago',
    isPreview: false
  },
  {
    id: 3,
    title: 'Private Equity Associate',
    company: 'PE Corp',
    location: 'San Francisco, CA',
    type: 'Full-time',
    posted: '5 days ago',
    isPreview: false
  },
  {
    id: 4,
    title: 'Quantitative Analyst',
    company: 'Quant Corp',
    location: 'Remote',
    type: 'Full-time',
    posted: '1 week ago',
    isPreview: false
  }
];

function JobSummaryCard({ job, selected }: any) {
  return (
    <div
      className={cn(
        'p-4 mb-3 rounded-2xl border-2',
        selected
          ? 'bg-purple-50 border-purple-400 shadow-xl'
          : 'bg-white border-gray-100'
      )}
    >
      <div className="flex items-center mb-2">
        <Building className="h-5 w-5 mr-3 text-gray-400" />
        <span className="font-bold text-lg text-gray-800">{job.title}</span>
        {job.isPreview && (
          <span className="ml-2 px-2 py-1 bg-green-100 text-green-800 text-xs font-bold rounded-full">
            PREVIEW
          </span>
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
    </div>
  );
}

function JobPreviewPane({ job, isPreviewJob }: any) {
  const handleShare = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      // Simple alert instead of state-based notification
      alert('Link copied to clipboard!');
    }
  };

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

  return (
    <div className="p-8 bg-white rounded-2xl shadow-sm h-full overflow-y-auto max-h-[calc(100vh-10rem)] relative">
      {/* Share Button */}
      {isPreviewJob && (
        <button
          className="absolute top-4 right-4 text-gray-400 hover:text-blue-500 text-2xl z-10"
          onClick={handleShare}
          aria-label="Share"
        >
          <Share2 className="w-6 h-6" />
        </button>
      )}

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
            <h3 className="font-bold text-xl mb-3 text-gray-800">About our Company</h3>
            <div className="prose prose-lg text-gray-700" dangerouslySetInnerHTML={{ __html: job.aboutCompany }} />
          </div>
        )}

        {job.jobDescription && (
          <div>
            <h3 className="font-bold text-xl mb-3 text-gray-800">About the Role</h3>
            <div className="prose prose-lg text-gray-700" dangerouslySetInnerHTML={{ __html: job.jobDescription }} />
          </div>
        )}

        {job.tasks && (
          <div>
            <h3 className="font-bold text-xl mb-3 text-gray-800">Responsibilities</h3>
            <div className="prose prose-lg text-gray-700" dangerouslySetInnerHTML={{ __html: job.tasks }} />
          </div>
        )}

        {job.minQualifications && (
          <div>
            <h3 className="font-bold text-xl mb-3 text-gray-800">Requirements</h3>
            <div className="prose prose-lg text-gray-700" dangerouslySetInnerHTML={{ __html: job.minQualifications }} />
          </div>
        )}

        {job.niceToHaves && (
          <div>
            <h3 className="font-bold text-xl mb-3 text-gray-800">Nice to Have</h3>
            <div className="prose prose-lg text-gray-700" dangerouslySetInnerHTML={{ __html: job.niceToHaves }} />
          </div>
        )}

        {job.salaryBenefits && (
          <div>
            <h3 className="font-bold text-xl mb-3 text-green-600">Salary and Benefits</h3>
            <div className="prose prose-lg text-gray-700" dangerouslySetInnerHTML={{ __html: job.salaryBenefits }} />
          </div>
        )}

        {/* Platform-specific Requirements */}
        {isPreviewJob && (
          <>
            {/* Education Modules */}
            {job.educationModules && job.educationModules.length > 0 && (
              <div>
                <h3 className="font-bold text-xl mb-3 text-blue-600">📚 Required Education Modules</h3>
                <div className="space-y-2">
                  {job.educationModules.map((mod: any) => (
                    <div key={mod.id} className="bg-blue-50 text-blue-800 rounded-xl px-4 py-2 font-semibold">
                      📖 {mod.label}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Challenges */}
            {job.challenges && job.challenges.length > 0 && (
              <div>
                <h3 className="font-bold text-xl mb-3 text-purple-600">🎯 Required Challenges</h3>
                <div className="space-y-2">
                  {job.challenges.map((chal: any) => (
                    <div key={chal.id} className="bg-purple-50 text-purple-800 rounded-xl px-4 py-2 font-semibold">
                      🏆 {chal.label}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Competition Performance */}
            {job.competitionRankingDisplay && (
              <div>
                <h3 className="font-bold text-xl mb-3 text-violet-600">📈 Competition Performance</h3>
                <div className="bg-violet-50 text-violet-800 rounded-xl px-4 py-2 font-semibold">
                  {job.competitionRankingDisplay}
                </div>
              </div>
            )}

            {/* Investment Thesis */}
            <div>
              <h3 className="font-bold text-xl mb-3 text-green-600">📝 Investment Thesis</h3>
              <div className="bg-green-50 text-green-800 rounded-xl px-4 py-2 font-semibold">
                {job.investmentThesisRequired ? '📨 Required' : 'Not required'}
              </div>
            </div>
          </>
        )}

        {job.additionalInfo && (
          <div>
            <h3 className="font-bold text-xl mb-3 text-gray-800">Additional Information</h3>
            <div className="prose prose-lg text-gray-700" dangerouslySetInnerHTML={{ __html: job.additionalInfo }} />
          </div>
        )}
      </div>

      {isPreviewJob && (
        <div className="mt-8 p-4 bg-gray-50 rounded-2xl">
          <h3 className="font-bold text-lg mb-4 text-gray-800">Application Requirements</h3>
          <div className="space-y-3 text-sm">
            {job.resumeRequirement !== 'none' && (
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                <span>Resume {job.resumeRequirement === 'required' && <span className="text-red-500">*</span>}</span>
              </div>
            )}
            {job.coverLetterRequirement !== 'none' && (
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                <span>Cover Letter {job.coverLetterRequirement === 'required' && <span className="text-red-500">*</span>}</span>
              </div>
            )}
            {job.portfolioRequirement !== 'none' && (
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                <span>Portfolio {job.portfolioRequirement === 'required' && <span className="text-red-500">*</span>}</span>
              </div>
            )}
            {job.otherRequirement !== 'none' && job.otherText && (
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                <span>{job.otherText} {job.otherRequirement === 'required' && <span className="text-red-500">*</span>}</span>
              </div>
            )}
          </div>
        </div>
      )}

      <button 
        className="mt-8 w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white px-6 py-4 rounded-xl font-semibold hover:from-purple-700 hover:to-blue-700 transition-all transform hover:scale-105 flex items-center justify-center gap-2 group"
        disabled={!isPreviewJob}
      >
        {isPreviewJob ? 'Apply Now' : 'View Details'}
        <ChevronRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
      </button>
    </div>
  );
}

export default function JobPreviewPage() {
  const searchParams = useSearchParams();

  // Extract job data from URL parameters
  const jobTitle = searchParams.get('jobTitle') || '';
  const companyName = searchParams.get('companyName') || '';
  const aboutCompany = searchParams.get('aboutCompany') || '';
  const jobDescription = searchParams.get('jobDescription') || '';
  const tasks = searchParams.get('tasks') || '';
  const minQualifications = searchParams.get('minQualifications') || '';
  const niceToHaves = searchParams.get('niceToHaves') || '';
  const salaryBenefits = searchParams.get('salaryBenefits') || '';
  const additionalInfo = searchParams.get('additionalInfo') || '';
  const competitionRanking = searchParams.get('competitionRanking') || '';
  const investmentThesisRequired = searchParams.get('investmentThesisRequired') === 'true';
  const resumeRequirement = searchParams.get('resumeRequirement') || '';
  const coverLetterRequirement = searchParams.get('coverLetterRequirement') || '';
  const portfolioRequirement = searchParams.get('portfolioRequirement') || '';
  const otherRequirement = searchParams.get('otherRequirement') || '';
  const otherText = searchParams.get('otherText') || '';

  // Parse JSON arrays safely
  let educationModules = [];
  let challenges = [];
  
  try {
    const educationParam = searchParams.get('educationModules');
    if (educationParam) {
      educationModules = JSON.parse(educationParam);
    }
  } catch (e) {
    console.warn('Failed to parse education modules');
  }
  
  try {
    const challengesParam = searchParams.get('challenges');
    if (challengesParam) {
      challenges = JSON.parse(challengesParam);
    }
  } catch (e) {
    console.warn('Failed to parse challenges');
  }

  // Map competition ranking codes to display text
  const competitionRankingDisplay =
    competitionRanking === 'top_50' ? '🏅 Top 50%' :
    competitionRanking === 'top_25' ? '🏅 Top 25%' :
    competitionRanking === 'top_10' ? '🏅 Top 10%' :
    '';

  // Create the preview job object
  const previewJob = {
    id: 0,
    title: jobTitle || 'Job Title',
    company: companyName || 'Company Name',
    location: 'Remote',
    type: 'Full-time',
    posted: 'Just posted',
    summary: jobDescription ? jobDescription.substring(0, 100) + '...' : 'Job preview',
    isPreview: true,
    aboutCompany,
    jobDescription,
    tasks,
    minQualifications,
    niceToHaves,
    salaryBenefits,
    additionalInfo,
    educationModules,
    challenges,
    competitionRankingDisplay,
    investmentThesisRequired,
    resumeRequirement,
    coverLetterRequirement,
    portfolioRequirement,
    otherRequirement,
    otherText
  };

  // Insert the preview job at the beginning
  const allJobs = [previewJob, ...mockJobs];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-purple-50/20 text-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Header */}
        <div className="text-center mb-6">
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-3xl md:text-4xl bg-clip-text text-transparent bg-gradient-to-r from-purple-600 to-blue-500">
            Job Preview
          </h1>
          <p className="mt-2 max-w-md mx-auto text-base text-gray-500 sm:text-md md:text-lg md:max-w-3xl">
            Preview how your job posting will appear to students
          </p>
        </div>

        {/* Search and Filter Bar */}
        <div className="mb-4 p-2 bg-purple-50 backdrop-blur-sm rounded-2xl border-2 border-gray-100 flex items-center justify-between gap-4 sticky top-4 z-20">
          <div className="relative flex-grow max-w-lg">
            <input
              type="text"
              placeholder="Search jobs, companies, or keywords..."
              className="w-full pl-12 pr-4 py-3 rounded-xl border-2 border-transparent bg-white/80 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent transition-all"
              disabled
            />
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-6 w-6 text-gray-400" />
          </div>
          <div className="flex items-center gap-2">
            {['Internship', 'Full-time', 'Remote'].map(filter => (
              <button key={filter} className="px-4 py-2.5 rounded-xl bg-white text-gray-700 font-semibold text-sm hover:bg-purple-100 hover:text-purple-800 transition-colors shadow-sm whitespace-nowrap" disabled>
                {filter}
              </button>
            ))}
            <button className="px-4 py-2.5 rounded-xl bg-white text-gray-700 font-semibold text-sm hover:bg-purple-100 hover:text-purple-800 transition-colors shadow-sm flex items-center gap-1.5 whitespace-nowrap" disabled>
              Location <span className="text-lg">↓</span>
            </button>
          </div>
        </div>

        {/* Double Pane Layout */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Left Pane: Job List */}
          <div className="md:col-span-5 lg:col-span-5">
            <div>
              <h2 className="text-2xl font-bold mb-4 pl-2">Jobs</h2>
                             {allJobs.map((job, idx) => (
                 <JobSummaryCard
                   key={job.id}
                   job={job}
                   selected={idx === 0}
                 />
               ))}
            </div>
          </div>

          {/* Right Pane: Job Preview */}
          <div className="md:col-span-7 lg:col-span-7">
            {/* This empty div acts as a spacer to align the top of the JobPreviewPane with the first job card */}
            <div className="h-12" />
                         <div className="sticky top-26">
               <JobPreviewPane job={allJobs[0]} isPreviewJob={true} />
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}