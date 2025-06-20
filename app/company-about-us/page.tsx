'use client';

import { Building2, Users, Trophy, Target, MapPin, Briefcase } from 'lucide-react';

// This would come from your API/database in a real app
const companyData = {
  name: "Goldman Sachs",
  logo: "/goldman-logo.png", // You'll need to add this
  coverImage: "/goldman-cover.jpg", // You'll need to add this
  location: "New York, NY",
  industry: "Investment Banking & Financial Services",
  employees: "40,000+",
  about: `Goldman Sachs is a leading global investment banking, securities and investment management firm that provides a wide range of financial services to corporations, financial institutions, governments and individuals worldwide.`,
  whyUs: [
    {
      title: "Innovation at Scale",
      description: "Work on cutting-edge technology and financial products that impact global markets."
    },
    {
      title: "Professional Growth",
      description: "Extensive training programs and mentorship opportunities to accelerate your career."
    },
    {
      title: "Global Impact",
      description: "Collaborate with talented professionals worldwide on meaningful projects."
    }
  ],
  lookingFor: {
    qualitative: [
      "Strong analytical and problem-solving abilities",
      "Excellent communication and interpersonal skills",
      "Ability to thrive in a fast-paced environment",
      "Leadership potential and initiative"
    ],
    quantitative: [
      "Bachelor's degree in Finance, Economics, or related field",
      "3.5+ GPA from top-tier universities",
      "Previous internship experience in finance",
      "Proficiency in financial modeling and Excel"
    ],
    culture: [
      "Collaborative team player",
      "Intellectual curiosity",
      "Client-first mindset",
      "Commitment to excellence"
    ]
  },
  openPositions: [
    {
      title: "Investment Banking Summer Analyst",
      location: "New York, NY",
      type: "Internship",
      posted: "2 days ago",
      applicants: 156
    },
    {
      title: "Global Markets Associate",
      location: "London, UK",
      type: "Full-time",
      posted: "5 days ago",
      applicants: 89
    },
    {
      title: "Technology Analyst",
      location: "San Francisco, CA",
      type: "Full-time",
      posted: "1 week ago",
      applicants: 234
    },
    {
      title: "Asset Management Analyst",
      location: "Hong Kong",
      type: "Full-time",
      posted: "2 weeks ago",
      applicants: 167
    }
  ]
};

export default function CompanyAboutPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Cover Image and Company Info */}
      <div className="relative h-[300px] bg-gradient-to-r from-blue-400 to-blue-600">
        <div className="absolute bottom-0 left-0 right-0 bg-black/20 p-6">
          <div className="flex items-end gap-6 text-white">
            <div className="w-32 h-32 bg-white rounded-lg shadow-lg flex items-center justify-center">
              <Building2 className="w-16 h-16 text-blue-600" />
            </div>
            <div className="mb-4">
              <h1 className="text-3xl font-bold">{companyData.name}</h1>
              <div className="flex items-center gap-4 mt-2 text-gray-200">
                <span className="flex items-center gap-1">
                  <MapPin className="w-4 h-4" />
                  {companyData.location}
                </span>
                <span className="flex items-center gap-1">
                  <Briefcase className="w-4 h-4" />
                  {companyData.industry}
                </span>
                <span className="flex items-center gap-1">
                  <Users className="w-4 h-4" />
                  {companyData.employees}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* About Section */}
            <div className="bg-white rounded-xl shadow p-6">
              <h2 className="text-xl font-bold mb-4">About Us</h2>
              <p className="text-gray-600 leading-relaxed">{companyData.about}</p>
            </div>

            {/* Why Work With Us */}
            <div className="bg-white rounded-xl shadow p-6">
              <h2 className="text-xl font-bold mb-4">Why Work With Us</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {companyData.whyUs.map((reason, index) => (
                  <div key={index} className="bg-blue-50 rounded-lg p-4">
                    <h3 className="font-semibold text-blue-700 mb-2">{reason.title}</h3>
                    <p className="text-sm text-gray-600">{reason.description}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* What We're Looking For */}
            <div className="bg-white rounded-xl shadow p-6">
              <h2 className="text-xl font-bold mb-4">What We're Looking For</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Qualitative Skills */}
                <div>
                  <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                    <Trophy className="w-5 h-5 text-blue-600" />
                    Qualitative Skills
                  </h3>
                  <ul className="space-y-2">
                    {companyData.lookingFor.qualitative.map((skill, index) => (
                      <li key={index} className="text-sm text-gray-600 flex items-start gap-2">
                        <span className="text-blue-500 mt-1">•</span>
                        {skill}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Quantitative Requirements */}
                <div>
                  <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                    <Target className="w-5 h-5 text-blue-600" />
                    Quantitative Requirements
                  </h3>
                  <ul className="space-y-2">
                    {companyData.lookingFor.quantitative.map((req, index) => (
                      <li key={index} className="text-sm text-gray-600 flex items-start gap-2">
                        <span className="text-blue-500 mt-1">•</span>
                        {req}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Culture Fit */}
                <div>
                  <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                    <Users className="w-5 h-5 text-blue-600" />
                    Culture Fit
                  </h3>
                  <ul className="space-y-2">
                    {companyData.lookingFor.culture.map((trait, index) => (
                      <li key={index} className="text-sm text-gray-600 flex items-start gap-2">
                        <span className="text-blue-500 mt-1">•</span>
                        {trait}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Job Listings */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow p-6 sticky top-6">
              <h2 className="text-xl font-bold mb-4">Open Positions</h2>
              <div className="space-y-4">
                {companyData.openPositions.map((position, index) => (
                  <div
                    key={index}
                    className="border border-gray-200 rounded-lg p-4 hover:border-blue-500 transition-colors cursor-pointer"
                  >
                    <h3 className="font-semibold text-gray-800">{position.title}</h3>
                    <div className="mt-2 space-y-1">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <MapPin className="w-4 h-4" />
                        {position.location}
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-blue-600">{position.type}</span>
                        <span className="text-gray-500">{position.posted}</span>
                      </div>
                      <div className="text-sm text-gray-500">
                        {position.applicants} applicants
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <button className="w-full mt-4 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors">
                View All Positions
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
