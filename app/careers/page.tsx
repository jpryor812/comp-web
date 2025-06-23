'use client';

import { useState } from 'react';
import { Search, MapPin, Briefcase, Clock, Building, ChevronRight } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';

const fakeJobs = [
  {
    id: 1,
    title: 'Investment Analyst Intern',
    company: 'BlackRock',
    location: 'New York, NY',
    type: 'Internship',
    posted: '2 days ago',
    summary: 'Analyze investment opportunities and support portfolio managers.',
  },
  {
    id: 2,
    title: 'Equity Research Intern',
    company: 'Goldman Sachs',
    location: 'Chicago, IL',
    type: 'Internship',
    posted: '1 day ago',
    summary: 'Assist in equity research and financial modeling.',
  },
  {
    id: 3,
    title: 'Private Equity Associate',
    company: 'KKR',
    location: 'San Francisco, CA',
    type: 'Full-time',
    posted: '5 days ago',
    summary: 'Source, evaluate, and execute private equity investments.',
  },
  {
    id: 4,
    title: 'Quantitative Analyst',
    company: 'Jane Street',
    location: 'Remote',
    type: 'Full-time',
    posted: '1 week ago',
    summary: 'Develop and implement quantitative models for trading strategies.',
  },
  {
    id: 5,
    title: 'Quantitative Analyst',
    company: 'Jane Street',
    location: 'Remote',
    type: 'Full-time',
    posted: '1 week ago',
    summary: 'Develop and implement quantitative models for trading strategies.',
  },
  {
    id: 6,
    title: 'Quantitative Analyst',
    company: 'Jane Street',
    location: 'Remote',
    type: 'Full-time',
    posted: '1 week ago',
    summary: 'Develop and implement quantitative models for trading strategies.',
  },
  {
    id: 7,
    title: 'Quantitative Analyst',
    company: 'Jane Street',
    location: 'Remote',
    type: 'Full-time',
    posted: '1 week ago',
    summary: 'Develop and implement quantitative models for trading strategies.',
  },
  {
    id: 8,
    title: 'Quantitative Analyst',
    company: 'Jane Street',
    location: 'Remote',
    type: 'Full-time',
    posted: '1 week ago',
    summary: 'Develop and implement quantitative models for trading strategies.',
  },
  {
    id: 9,
    title: 'Quantitative Analyst',
    company: 'Jane Street',
    location: 'Remote',
    type: 'Full-time',
    posted: '1 week ago',
    summary: 'Develop and implement quantitative models for trading strategies.',
  },
];

function JobSummaryCard({ job, selected, onClick }: any) {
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
      <div className="flex items-center mb-2">
        <Building className="h-5 w-5 mr-3 text-gray-400" />
        <span className="font-bold text-lg text-gray-800">{job.title}</span>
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

function JobPreviewPane({ job }: any) {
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
    // Create URL parameters with job data
    const params = new URLSearchParams({
      jobTitle: job.title,
      companyName: job.company,
      aboutCompany: 'We are a leading financial services company committed to excellence and innovation.',
      jobDescription: 'This role involves analyzing investment opportunities and supporting portfolio managers in making informed decisions.',
      tasks: '• Analyze market trends and investment opportunities\n• Support portfolio managers with research\n• Prepare investment reports and presentations\n• Collaborate with team members on various projects',
      minQualifications: '• Currently pursuing a degree in Finance, Economics, or related field\n• Strong analytical and quantitative skills\n• Proficiency in Excel and financial modeling\n• Excellent communication skills',
      niceToHaves: '• Experience with Bloomberg Terminal\n• Knowledge of programming languages (Python, R)\n• Previous internship experience in finance\n• CFA or progress toward CFA designation',
      salaryBenefits: '• Competitive salary\n• Health, dental, and vision insurance\n• 401(k) matching\n• Professional development opportunities\n• Flexible work arrangements',
      additionalInfo: 'This is a great opportunity to gain hands-on experience in the investment industry and work with experienced professionals.',
      educationModules: JSON.stringify([
        { id: '1', label: 'Financial Modeling Fundamentals' },
        { id: '2', label: 'Investment Analysis Techniques' }
      ]),
      challenges: JSON.stringify([
        { id: '1', label: 'Stock Pitch Competition' },
        { id: '2', label: 'Portfolio Management Challenge' }
      ]),
      competitionRanking: 'top_25',
      investmentThesisRequired: 'true',
      resumeRequirement: 'required',
      coverLetterRequirement: 'required',
      portfolioRequirement: 'optional',
      otherRequirement: 'none',
      otherText: ''
    });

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
        <div>
          <h3 className="font-bold text-xl mb-3 text-gray-800">About the Role</h3>
          <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Pellentesque euismod, nisi eu consectetur consectetur, nisl nisi consectetur nisi, eu consectetur nisl nisi euismod nisi.</p>
        </div>
        <div>
          <h3 className="font-bold text-xl mb-3 text-gray-800">Responsibilities</h3>
          <ul className="list-disc list-inside space-y-1.5">
            <li>Lorem ipsum dolor sit amet, consectetur adipiscing elit.</li>
            <li>Pellentesque euismod, nisi eu consectetur consectetur.</li>
            <li>Nisl nisi consectetur nisi, eu consectetur nisl nisi.</li>
          </ul>
        </div>
        <div>
          <h3 className="font-bold text-xl mb-3 text-gray-800">Requirements</h3>
          <ul className="list-disc list-inside space-y-1.5">
            <li>Lorem ipsum dolor sit amet, consectetur adipiscing elit.</li>
            <li>Pellentesque euismod, nisi eu consectetur consectetur.</li>
          </ul>
        </div>
        <div>
          <h3 className="font-bold text-xl mb-3 text-gray-800">Responsibilities</h3>
          <ul className="list-disc list-inside space-y-1.5">
            <li>Lorem ipsum dolor sit amet, consectetur adipiscing elit.</li>
            <li>Pellentesque euismod, nisi eu consectetur consectetur.</li>
            <li>Nisl nisi consectetur nisi, eu consectetur nisl nisi.</li>
          </ul>
        </div>
        <div>
          <h3 className="font-bold text-xl mb-3 text-gray-800">Requirements</h3>
          <ul className="list-disc list-inside space-y-1.5">
            <li>Lorem ipsum dolor sit amet, consectetur adipiscing elit.</li>
            <li>Pellentesque euismod, nisi eu consectetur consectetur.</li>
          </ul>
        </div>
      </div>

      <button 
        onClick={handleApplyNow}
        className="mt-8 w-full bg-purple-600 text-white px-6 py-4 rounded-xl font-semibold hover:bg-purple-700 transition-transform transform hover:scale-105 flex items-center justify-center gap-2 group"
      >
        Apply Now
        <ChevronRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
      </button>
    </div>
  );
}

export default function CareersPage() {
  const [selectedJobIdx, setSelectedJobIdx] = useState(0);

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
        </div>

        {/* Search and Filter Bar */}
        <div className="mb-4 p-2 bg-purple-50 backdrop-blur-sm rounded-2xl border-2 border-gray-100 flex items-center justify-between gap-4 sticky top-4 z-20">
          <div className="relative flex-grow max-w-lg">
            <input
              type="text"
              placeholder="Search jobs, companies, or keywords..."
              className="w-full pl-12 pr-4 py-3 rounded-xl border-2 border-transparent bg-white/80 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent transition-all"
            />
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-6 w-6 text-gray-400" />
          </div>
          <div className="flex items-center gap-2">
            {['Internship', 'Full-time', 'Remote'].map(filter => (
              <button key={filter} className="px-4 py-2.5 rounded-xl bg-white text-gray-700 font-semibold text-sm hover:bg-purple-100 hover:text-purple-800 transition-colors shadow-sm whitespace-nowrap">
                {filter}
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
              <h2 className="text-2xl font-bold mb-4 pl-2">Jobs ({fakeJobs.length})</h2>
              {fakeJobs.map((job, idx) => (
                <JobSummaryCard
                  key={job.id}
                  job={job}
                  selected={selectedJobIdx === idx}
                  onClick={() => setSelectedJobIdx(idx)}
                />
              ))}
            </div>
          </div>

          {/* Right Pane: Job Preview */}
          <div className="md:col-span-7 lg:col-span-7">
            {/* This empty div acts as a spacer to align the top of the JobPreviewPane with the first job card */}
            <div className="h-12" />
            <div className="sticky top-26">
              <JobPreviewPane job={fakeJobs[selectedJobIdx]} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 