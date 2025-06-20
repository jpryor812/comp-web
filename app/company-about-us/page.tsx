'use client';

import { Building2, Users, Trophy, Target, MapPin, Briefcase, Sparkles, Lightbulb, Rocket, CheckCircle, ArrowRight } from 'lucide-react';

// This would come from your API/database in a real app
const companyData = {
  name: "Goldman Sachs",
  logo: "/PPS-logo.png", // Using an existing logo as a placeholder
  coverImage: "/stock-animated-header-image.avif",
  location: "New York, NY",
  industry: "Investment Banking & Financial Services",
  employees: "40,000+",
  about: `Goldman Sachs is a leading global investment banking, securities and investment management firm that provides a wide range of financial services to corporations, financial institutions, governments and individuals worldwide. Our success is built on a foundation of attracting, developing, and retaining the best talent.`,
  whyUs: [
    {
      icon: Rocket,
      title: "Innovation at Scale",
      description: "Work on cutting-edge technology and financial products that impact global markets."
    },
    {
      icon: Trophy,
      title: "Professional Growth",
      description: "Extensive training programs and mentorship to accelerate your career."
    },
    {
      icon: Users,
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
      applicants: 156,
      isNew: true,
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
    <div className="min-h-screen bg-gray-50 font-sans">
      <div className="bg-gradient-to-r from-blue-800 via-indigo-800 to-purple-900 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-white">
          <div className="flex items-center gap-6">
            <div className="w-20 h-20 bg-white/10 rounded-lg flex items-center justify-center flex-shrink-0">
                <Building2 className="w-10 h-10 text-white" />
            </div>
            <div>
                <h1 className="text-4xl md:text-5xl font-extrabold">{companyData.name}</h1>
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 mt-2 text-gray-300">
                    <div className="flex items-center gap-2"><MapPin className="w-4 h-4" /> {companyData.location}</div>
                    <div className="flex items-center gap-2"><Briefcase className="w-4 h-4" /> {companyData.industry}</div>
                    <div className="flex items-center gap-2"><Users className="w-4 h-4" /> {companyData.employees} Employees</div>
                </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Main Content */}
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-white rounded-2xl shadow-xl p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-3">About Us</h2>
              <p className="text-gray-600 leading-relaxed">{companyData.about}</p>
            </div>

            <div className="bg-white rounded-2xl shadow-xl p-6">
              <h2 className="text-2xl font-bold mb-6 text-gray-800 text-center">Why Work With Us</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {companyData.whyUs.map((reason, index) => (
                   <div key={index} className="text-center p-4">
                    <div className="flex-shrink-0 h-16 w-16 mx-auto rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 text-white flex items-center justify-center mb-3">
                        <reason.icon className="w-8 h-8" />
                    </div>
                    <h3 className="font-semibold text-gray-800 text-lg">{reason.title}</h3>
                    <p className="text-sm text-gray-600 mt-1">{reason.description}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-xl p-6">
              <h2 className="text-2xl font-bold mb-4 text-gray-800 flex items-center gap-2">
                <Sparkles className="w-6 h-6 text-yellow-500" />
                What We're Looking For
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-x-8 gap-y-6">
                <div>
                  <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2 text-lg">
                    <Lightbulb className="w-5 h-5 text-purple-600" />
                    Qualitative
                  </h3>
                  <ul className="space-y-2">
                    {companyData.lookingFor.qualitative.map((skill, index) => (
                      <li key={index} className="flex items-start gap-2 text-gray-600">
                        <CheckCircle className="w-4 h-4 text-green-500 mt-1 flex-shrink-0" />
                        <span>{skill}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2 text-lg">
                    <Target className="w-5 h-5 text-purple-600" />
                    Quantitative
                  </h3>
                  <ul className="space-y-2">
                    {companyData.lookingFor.quantitative.map((req, index) => (
                      <li key={index} className="flex items-start gap-2 text-gray-600">
                        <CheckCircle className="w-4 h-4 text-green-500 mt-1 flex-shrink-0" />
                        <span>{req}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2 text-lg">
                    <Users className="w-5 h-5 text-purple-600" />
                    Culture
                  </h3>
                  <ul className="space-y-2">
                    {companyData.lookingFor.culture.map((trait, index) => (
                      <li key={index} className="flex items-start gap-2 text-gray-600">
                        <CheckCircle className="w-4 h-4 text-green-500 mt-1 flex-shrink-0" />
                        <span>{trait}</span>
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
                {companyData.openPositions.map((position, index) => (
                  <a href="#" key={index} className="block border border-gray-200 rounded-xl p-4 group hover:border-purple-500 hover:bg-purple-50 transition-all duration-300 transform hover:scale-[1.02]">
                    <div className="flex justify-between items-start">
                        <h3 className="font-semibold text-gray-900 group-hover:text-purple-700">{position.title}</h3>
                        {position.isNew && <span className="bg-green-100 text-green-800 text-xs font-medium px-2.5 py-0.5 rounded-full">New</span>}
                    </div>
                    <p className={`text-sm font-semibold mt-1 ${position.type === 'Internship' ? 'text-blue-600' : 'text-orange-600'}`}>{position.type}</p>
                    <div className="flex items-center justify-between text-sm text-gray-500 mt-3">
                        <div className="flex items-center gap-1.5">
                            <MapPin className="w-4 h-4" />
                            {position.location}
                        </div>
                        <span className="text-xs">{position.posted}</span>
                    </div>
                  </a>
                ))}
              </div>
              <button className="w-full mt-6 bg-gradient-to-r from-purple-600 to-indigo-700 text-white font-bold py-3 px-4 rounded-xl hover:opacity-90 transition-all duration-300 shadow-md hover:shadow-lg flex items-center justify-center gap-2">
                View All Positions
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
