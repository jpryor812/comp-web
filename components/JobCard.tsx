'use client';

import { Building, MapPin, Clock } from 'lucide-react';

interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  type: string;
  salary: string;
  postedAt: string;
  featured: boolean;
  gradientColors?: string[];
  requirements: string[];
}

interface Props {
  job: Job;
}

export default function JobCard({ job }: Props) {
  return (
    <div className="bg-white rounded-xl p-4 mb-4 shadow-sm border border-gray-100 hover:shadow-md transition-shadow duration-200">
      <div className="flex items-center mb-3">
        <div className="w-[50px] h-[50px] rounded-lg bg-[#F1F5FF] flex items-center justify-center mr-3">
          <Building className="h-5 w-5 text-[#6C5CE7]" />
        </div>
        <div className="flex-1">
          <p className="text-sm text-[#64748B] mb-0.5 font-medium">{job.company}</p>
          <h3 className="text-lg font-semibold text-[#1E293B]">{job.title}</h3>
        </div>
      </div>
      
      <div className="flex mb-3">
        <div className="flex items-center mr-4">
          <MapPin className="h-3.5 w-3.5 text-[#94A3B8]" />
          <span className="text-sm text-[#64748B] ml-1.5">{job.location}</span>
        </div>
        <div className="flex items-center">
          <Clock className="h-3.5 w-3.5 text-[#94A3B8]" />
          <span className="text-sm text-[#64748B] ml-1.5">{job.postedAt}</span>
        </div>
      </div>
      
      <div className="flex justify-between items-center">
        <div className="flex">
          <div className="bg-[#F1F5FF] px-2.5 py-1.5 rounded mr-2">
            <span className="text-xs text-[#6C5CE7] font-medium">{job.type}</span>
          </div>
          <div className="bg-[#F1F5FF] px-2.5 py-1.5 rounded">
            <span className="text-xs text-[#6C5CE7] font-medium">{job.salary}</span>
          </div>
        </div>
        <button className="bg-[#6C5CE7] px-4 py-2 rounded-lg hover:bg-[#5B4BC4] transition-colors duration-200">
          <span className="text-sm font-semibold text-white">Apply</span>
        </button>
      </div>
    </div>
  );
} 