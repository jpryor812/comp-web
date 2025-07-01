'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { supabase } from '@/utils/supabase';
import { CheckCircle, ArrowRight, Users, TrendingUp, Award } from 'lucide-react';

export default function LandingPage() {
  const router = useRouter();

  // Check if user is already logged in and redirect to dashboard
  useEffect(() => {
    const checkUser = async () => {
      const { data } = await supabase.auth.getSession();
      if (data.session) {
        router.push('/dashboard');
      }
    };
    
    checkUser();
  }, [router]);

  return (
    <div className="min-h-screen bg-white relative overflow-hidden">
      {/* Subtle Stock Chart Background */}
      <div className="absolute inset-0 pointer-events-none">
        <svg
          className="absolute inset-0 w-full h-full"
          viewBox="0 0 1200 1400"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            {/* Green gradient for upward lines */}
            <radialGradient id="greenGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(34, 197, 94, 0.16)" />
              <stop offset="70%" stopColor="rgba(34, 197, 94, 0.12)" />
              <stop offset="100%" stopColor="rgba(34, 197, 94, 0)" />
            </radialGradient>
            {/* Red gradient for downward line */}
            <radialGradient id="redGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(239, 68, 68, 0.12)" />
              <stop offset="70%" stopColor="rgba(239, 68, 68, 0.08)" />
              <stop offset="100%" stopColor="rgba(239, 68, 68, 0)" />
            </radialGradient>
            {/* Blur filter */}
            <filter id="blur" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur in="SourceGraphic" stdDeviation="20" />
            </filter>
          </defs>
          
          {/* Left vertical line of N (green) */}
          <ellipse
            cx="100"
            cy="600"
            rx="160"
            ry="740"
            fill="url(#greenGlow)"
            filter="url(#blur)"
            transform="rotate(30 200 700)"
          />
          
          {/* Diagonal middle line of N (red) */}
          <ellipse
            cx="900"
            cy="380"
            rx="140"
            ry="350"
            fill="url(#redGlow)"
            filter="url(#blur)"
            transform="rotate(-40 600 700)"
          />
          
          {/* Right vertical line of N (green) */}
          <ellipse
            cx="800"
            cy="300"
            rx="160"
            ry="500"
            fill="url(#greenGlow)"
            filter="url(#blur)"
            transform="rotate(30 1000 700)"
          />
          
        </svg>
      </div>

      {/* Navigation */}
      <nav className="bg-white/80 backdrop-blur-sm border-b border-gray-200 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-14">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-gray-900">Comp</h1>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={() => router.push('/login')}
                className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium transition-colors"
              >
                Sign In
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Hero Section */}
      <section className="py-8 lg:py-12 relative z-10">
        <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-14">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            
            {/* Left Side - Video */}
            <div className="order-2 lg:order-1">
              <div className="relative bg-gray-100 rounded-lg overflow-hidden shadow-lg aspect-video">
                <video
                  className="w-full h-full object-cover"
                  controls
                  poster="/chart-bg.png" // Using one of your existing images as poster
                >
                  <source src="/comp-demo-video-landing-page.mp4" type="video/mp4" />
                  Your browser does not support the video tag.
                </video>
              </div>
            </div>

            {/* Right Side - Hero Content */}
            <div className="order-1 lg:order-2">
              <div className="max-w-xl px-12 ml-6">
                <h1 className="text-4xl lg:text-6xl font-bold text-gray-900 mb-4 leading-tight">
                  Do The Job to Get The 
                  <span className="text-blue-600"> Job!</span>
                </h1>
                
                <p className="text-xl text-gray-600 mb-6">
                  Become the first applicant employers see by proving your skills.
                </p>

                {/* Benefits List */}
                <div className="space-y-4 mb-6">
                  <div className="flex items-start">
                    <CheckCircle className="h-6 w-6 text-green-500 mt-0.5 mr-3 flex-shrink-0" />
                    <span className="text-gray-700">Read education modules and complete applicable quizzes based on the CFA Level 1 curriculum (but less boring 😉)</span>
                  </div>
                  <div className="flex items-start">
                    <CheckCircle className="h-6 w-6 text-green-500 mt-0.5 mr-3 flex-shrink-0" />
                    <span className="text-gray-700">Prove your skills in Excel, Financial Modeling, and more through employer-certified challenges</span>
                  </div>
                  <div className="flex items-start">
                    <CheckCircle className="h-6 w-6 text-green-500 mt-0.5 mr-3 flex-shrink-0" />
                    <span className="text-gray-700">Compete in national challenges for rewards and recognition from top employers</span>
                  </div>
                  <div className="flex items-start">
                    <CheckCircle className="h-6 w-6 text-green-500 mt-0.5 mr-3 flex-shrink-0" />
                    <span className="text-gray-700">Learn how to value any company and publish price targets just like a real analyst</span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="space-y-4">
                  <button
                    onClick={() => router.push('/login')}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-lg text-lg font-semibold transition-colors flex items-center justify-center group"
                  >
                    Earn Your Next Job for Free
                    <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                  </button>
                  
                  <button
                    onClick={() => router.push('/login')}
                    className="w-full bg-white hover:bg-gray-100 border-gray-300 border-1 text-blue-600 px-8 py-4 rounded-lg text-lg font-semibold transition-colors flex items-center justify-center group"
                  >
                    Recruit Your Next Great Hire
                    <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gray-50/80 backdrop-blur-sm relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Trusted by students and employers worldwide</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              From beginner to expert, our platform grows with you
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <TrendingUp className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2 text-gray-900">Learn by Doing</h3>
              <p className="text-gray-600">
                Interactive financial modeling, real market data, and hands-on case studies from top firms
              </p>
            </div>
            
            <div className="text-center">
              <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Award className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2 text-gray-900">Compete & Win</h3>
              <p className="text-gray-600">
                Global competitions with real prizes, scholarships, and recognition from industry leaders
              </p>
            </div>
            
            <div className="text-center">
              <div className="bg-purple-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="h-8 w-8 text-purple-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2 text-gray-900">Get Hired</h3>
              <p className="text-gray-600">
                Direct connections to recruiters, exclusive job postings, and portfolio showcasing
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-gray-50/80 backdrop-blur-sm relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Would You Rather Be One of 500 Applicants or 
            <span className="text-green-600"> One of 20?</span>

              </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Easy Applies and AI-powered resumes are becoming more common. But, Comp is the only platform that allows you to prove your skills and stand out. Trade the time you spend applying for jobs for the time you spend doing the work and land a job as soon as you're ready. College students and new grads spend 40+ hours a week applying for jobs, hoping to stand out in the crowd with each applicaiton. Instead, ensure you stand out in the crowd. Spend 40+ hours a week on Comp for a month and land a job much quicker. 
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <TrendingUp className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2 text-gray-900">Learn by Doing</h3>
              <p className="text-gray-600">
                Interactive financial modeling, real market data, and hands-on case studies from top firms
              </p>
            </div>
            
            <div className="text-center">
              <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Award className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2 text-gray-900">Compete & Win</h3>
              <p className="text-gray-600">
                Global competitions with real prizes, scholarships, and recognition from industry leaders
              </p>
            </div>
            
            <div className="text-center">
              <div className="bg-purple-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="h-8 w-8 text-purple-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2 text-gray-900">Get Hired</h3>
              <p className="text-gray-600">
                Direct connections to recruiters, exclusive job postings, and portfolio showcasing
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="h-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 mt-4 lg:px-8">
          <div className="text-center">
            <h2 className="text-lg text-gray-900 mb-4">Side by side of regular resume and animation of Comp resume, clicking through view report buttons to see results and DCFs - link to the DCF presentatino page after that's built</h2>
          </div>
        </div>
      </div>
      <div className="h-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-lg text-gray-900 mb-4">Something about AI makes applying easier, but harder to stand out. Now, agency and proof of work are more vluable than ever. Recruiters will be thrilled to see proven work. Agency is becoming more valuable than credentialism everyday, and the alpha for standing out has never been higher.</h2>
          </div>
        </div>
      </div>


      {/* Footer */}
      <footer className="bg-white/80 backdrop-blur-sm border-t border-gray-200 py-12 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Comp</h3>
            <p className="text-gray-600 mb-4">
              Empowering the next generation of finance professionals
            </p>
            <div className="flex justify-center space-x-6 text-sm text-gray-500">
              <button className="hover:text-gray-700">Privacy Policy</button>
              <button className="hover:text-gray-700">Terms of Service</button>
              <button className="hover:text-gray-700">Contact Us</button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
