'use client';

import { Search, MapPin, BookOpen, Clock } from 'lucide-react';

export default function CareerPage() {
  return (
    <div className="min-h-screen flex-1 px-12 pt-3 max-w-3xl mx-auto">
      <div >
        <h1 className="text-2xl font-bold text-gray-800 mb-2 mt-4">Career Center</h1>
        <p className="text-base text-gray-600">Find opportunities in finance and investing</p>
      </div>

      <div className="relative mb-5">
        <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
          <Search className="h-5 w-5 text-gray-400" />
        </div>
        <input
          type="text"
          placeholder="Search jobs, internships..."
          className="w-full h-12 pl-12 pr-4 bg-gray-50 border border-gray-200 rounded-full focus:outline-none focus:ring-2 focus:ring-purple-500"
        />
      </div>

      <div className="flex space-x-2 overflow-x-auto pb-4 mb-6 scrollbar-hide">
        {['Entry Level', 'Internships', 'Remote', 'Finance', 'Tech'].map((filter) => (
          <button
            key={filter}
            className="px-4 py-2 bg-gray-50 border border-gray-200 rounded-full text-sm font-medium text-gray-600 whitespace-nowrap hover:bg-gray-100"
          >
            {filter}
          </button>
        ))}
      </div>

      <div className="mb-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold text-gray-800">Featured Opportunities</h2>
          <button className="text-sm font-medium text-purple-600 hover:text-purple-700">
            See All
          </button>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
          <div className="flex justify-between mb-3">
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-1.5">Investment Analyst Intern</h3>
              <div className="flex items-center text-sm">
                <span className="text-gray-600 font-medium">BlackRock</span>
                <span className="mx-1.5 text-gray-400">•</span>
                <div className="flex items-center text-gray-500">
                  <MapPin className="h-3.5 w-3.5 mr-1" />
                  <span>New York, NY</span>
                </div>
              </div>
            </div>
            <span className="text-sm text-gray-500">2 days ago</span>
          </div>

          <div className="flex space-x-2 mb-4">
            <span className="px-3 py-1.5 bg-gray-100 rounded-xl text-sm font-medium text-gray-600">
              Internship
            </span>
            <span className="px-3 py-1.5 bg-gray-100 rounded-xl text-sm font-medium text-gray-600">
              High School Possible
            </span>
          </div>

          <div className="mb-5">
            <h4 className="text-base font-semibold text-gray-800 mb-3">Requirements:</h4>
            <div className="space-y-2">
              <div className="flex items-start">
                <BookOpen className="h-4 w-4 text-gray-500 mt-0.5 mr-2.5" />
                <p className="text-sm text-green-600">
                  Completed Investing Fundamentals, Risk Management, and Portfolio Management
                </p>
              </div>
              <div className="flex items-start">
                <Clock className="h-4 w-4 text-gray-500 mt-0.5 mr-2.5" />
                <p className="text-sm text-green-600">
                  Completed Mental Math Quiz: Intermediate, Excel Formula Quiz: Hard, Financial Ratios Quiz: Hard
                </p>
              </div>
            </div>
          </div>

          <button className="w-full bg-purple-600 text-white font-semibold py-3.5 rounded-xl hover:bg-purple-700 transition-colors">
            Apply Now
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm mt-6">
        <div className="flex justify-between mb-3">
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-1.5">Equity Research Intern</h3>
            <div className="flex items-center text-sm">
              <span className="text-gray-600 font-medium">Goldman Sachs</span>
              <span className="mx-1.5 text-gray-400">•</span>
              <div className="flex items-center text-gray-500">
                <MapPin className="h-3.5 w-3.5 mr-1" />
                <span>Chicago, IL</span>
              </div>
            </div>
          </div>
          <span className="text-sm text-gray-500">1 day ago</span>
        </div>

        <div className="flex space-x-2 mb-4">
          <span className="px-3 py-1.5 bg-gray-100 rounded-xl text-sm font-medium text-gray-600">
            Internship
          </span>
          <span className="px-3 py-1.5 bg-gray-100 rounded-xl text-sm font-medium text-gray-600">
            Undergraduate
          </span>
        </div>

        <div className="mb-5">
          <h4 className="text-base font-semibold text-gray-800 mb-3">Requirements:</h4>
          <div className="space-y-2">
            <div className="flex items-start">
              <BookOpen className="h-4 w-4 text-gray-500 mt-0.5 mr-2.5" />
              <p className="text-sm">
                <span className="text-green-600">Completed Investing Fundamentals, Risk Management, </span>
                <span className="text-orange-500 font-semibold">Valuation Fundamentals</span>
              </p>
            </div>
            <div className="flex items-start">
              <Clock className="h-4 w-4 text-gray-500 mt-0.5 mr-2.5" />
              <p className="text-sm">
                <span className="text-green-600">Completed Mental Math Quiz: Intermediate, Excel Formula Quiz: Hard, </span>
                <span className="text-orange-500 font-semibold">Financial Ratios Quiz: Medium</span>
              </p>
            </div>
          </div>
        </div>

        <button className="w-full bg-purple-200 text-white font-semibold py-3.5 rounded-xl">
          Apply Now
        </button>
      </div>
    </div>
  );
} 