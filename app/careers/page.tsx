'use client';

import { useState } from 'react';
import { Search, MapPin, BookOpen, Clock } from 'lucide-react';
import { useRouter } from 'next/navigation';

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
  // Add more fake jobs as needed
];

function JobSummaryCard({ job, selected, onClick }: any) {
  return (
    <div
      className={`cursor-pointer p-4 mb-2 rounded-xl border transition-all ${
        selected
          ? 'bg-purple-50 border-purple-400 shadow-lg'
          : 'bg-white border-gray-200 hover:bg-gray-50'
      }`}
      onClick={onClick}
    >
      <div className="font-bold text-lg text-gray-900">{job.title}</div>
      <div className="text-sm text-gray-600">{job.company} • {job.location}</div>
      <div className="text-xs text-gray-400 mt-1">{job.type} • {job.posted}</div>
      <div className="text-sm text-gray-700 mt-2 line-clamp-2">{job.summary}</div>
    </div>
  );
}

function JobPreviewPane({ job }: any) {
  const router = useRouter();
  
  if (!job) {
    return (
      <div className="flex items-center justify-center h-full text-gray-400 text-xl">
        Select a job to preview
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
    <div className="p-8">
      <div className="text-2xl font-extrabold text-purple-700 mb-2">{job.title}</div>
      <div className="text-lg text-gray-700 mb-1">{job.company} • {job.location}</div>
      <div className="text-sm text-gray-400 mb-4">{job.type} • {job.posted}</div>
      <div className="mb-6 text-gray-800">
        <p>
          <b>About the Role:</b> Lorem ipsum dolor sit amet, consectetur adipiscing elit. Pellentesque euismod, nisi eu consectetur consectetur, nisl nisi consectetur nisi, eu consectetur nisl nisi euismod nisi.
        </p>
        <p className="mt-4">
          <b>Responsibilities:</b> Lorem ipsum dolor sit amet, consectetur adipiscing elit. Pellentesque euismod, nisi eu consectetur consectetur.
        </p>
        <p className="mt-4">
          <b>Requirements:</b> Lorem ipsum dolor sit amet, consectetur adipiscing elit.
        </p>
      </div>
      <button 
        onClick={handleApplyNow}
        className="bg-purple-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-purple-700 transition"
      >
        Apply Now
      </button>
    </div>
  );
}

export default function CareersPage() {
  const [selectedJobIdx, setSelectedJobIdx] = useState(0);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Search and Filter Bar */}
      <div className="sticky top-0 z-10 bg-gray-50 px-8 pt-8 pb-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-gray-100">
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative w-full md:w-72">
            <input
              type="text"
              placeholder="Search jobs, companies, or locations..."
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-purple-200"
            />
            <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
          </div>
          <button className="ml-2 px-4 py-2 rounded-xl bg-purple-100 text-purple-700 font-semibold text-sm hover:bg-purple-200 transition">Search</button>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button className="px-4 py-2 rounded-xl bg-gray-100 text-gray-700 font-semibold text-sm hover:bg-gray-200 transition">Internship</button>
          <button className="px-4 py-2 rounded-xl bg-gray-100 text-gray-700 font-semibold text-sm hover:bg-gray-200 transition">Full-time</button>
          <button className="px-4 py-2 rounded-xl bg-gray-100 text-gray-700 font-semibold text-sm hover:bg-gray-200 transition">Remote</button>
          <button className="px-4 py-2 rounded-xl bg-gray-100 text-gray-700 font-semibold text-sm hover:bg-gray-200 transition">Location ↓</button>
        </div>
      </div>
      {/* Double Pane Layout */}
      <div className="flex flex-1 min-h-0">
        {/* Left Pane: Job List */}
        <div className="w-full max-w-xs border-r border-gray-200 bg-white p-4 overflow-y-auto h-[calc(100vh-96px)]">
          <h2 className="text-xl font-bold mb-4 text-gray-800">Jobs</h2>
          {fakeJobs.map((job, idx) => (
            <JobSummaryCard
              key={job.id}
              job={job}
              selected={selectedJobIdx === idx}
              onClick={() => setSelectedJobIdx(idx)}
            />
          ))}
        </div>
        {/* Right Pane: Job Preview */}
        <div className="flex-1 bg-gray-50 flex flex-col">
          <JobPreviewPane job={fakeJobs[selectedJobIdx]} />
        </div>
      </div>
    </div>
  );
} 