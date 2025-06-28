'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { supabase } from '@/utils/supabase';
import { BookOpen, Trophy, Briefcase, Target, ArrowRight, Users, TrendingUp, Award } from 'lucide-react';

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
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-[#6C5CE7]">Comp</h1>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={() => router.push('/login')}
                className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium"
              >
                Sign In
              </button>
              <button
                onClick={() => router.push('/login')}
                className="bg-[#6C5CE7] hover:bg-[#5B4BC4] text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
              >
                Get Started
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="bg-gradient-to-r from-[#6C5CE7] to-[#8B75F2] text-white py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-5xl md:text-6xl font-bold mb-6">
            Master Finance, 
            <span className="block">Compete Globally</span>
          </h1>
          <p className="text-xl md:text-2xl opacity-90 mb-8 max-w-3xl mx-auto">
            Join thousands of students learning financial analysis, competing in challenges, and connecting with top employers worldwide.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => router.push('/login')}
              className="bg-white text-[#6C5CE7] hover:bg-gray-100 px-8 py-4 rounded-lg text-lg font-semibold transition-colors flex items-center justify-center"
            >
              Start Learning Free
              <ArrowRight className="ml-2 h-5 w-5" />
            </button>
            <button
              onClick={() => router.push('/login')}
              className="border-2 border-white text-white hover:bg-white hover:text-[#6C5CE7] px-8 py-4 rounded-lg text-lg font-semibold transition-colors"
            >
              Join as Employer
            </button>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-3xl font-bold text-[#6C5CE7] mb-2">10,000+</div>
              <div className="text-gray-600">Active Students</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-[#6C5CE7] mb-2">500+</div>
              <div className="text-gray-600">Partner Companies</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-[#6C5CE7] mb-2">50+</div>
              <div className="text-gray-600">Learning Modules</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-[#6C5CE7] mb-2">$2M+</div>
              <div className="text-gray-600">In Scholarships</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Why Choose Comp?</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Comprehensive financial education platform designed for the next generation of finance professionals
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-[#F1F5FF] w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <BookOpen className="h-8 w-8 text-[#6C5CE7]" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Interactive Learning</h3>
              <p className="text-gray-600">
                Learn through hands-on exercises, real-world case studies, and interactive financial modeling
              </p>
            </div>
            
            <div className="text-center">
              <div className="bg-[#F1F5FF] w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Trophy className="h-8 w-8 text-[#6C5CE7]" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Global Competitions</h3>
              <p className="text-gray-600">
                Compete with peers worldwide in trading challenges, portfolio competitions, and financial quizzes
              </p>
            </div>
            
            <div className="text-center">
              <div className="bg-[#F1F5FF] w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Briefcase className="h-8 w-8 text-[#6C5CE7]" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Career Opportunities</h3>
              <p className="text-gray-600">
                Connect with top employers and discover internship and job opportunities in finance
              </p>
            </div>
            
            <div className="text-center">
              <div className="bg-[#F1F5FF] w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <TrendingUp className="h-8 w-8 text-[#6C5CE7]" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Portfolio Tracking</h3>
              <p className="text-gray-600">
                Build and track your investment portfolio with real-time market data and performance analytics
              </p>
            </div>
            
            <div className="text-center">
              <div className="bg-[#F1F5FF] w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Award className="h-8 w-8 text-[#6C5CE7]" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Certifications</h3>
              <p className="text-gray-600">
                Earn industry-recognized certifications and badges to showcase your skills to employers
              </p>
            </div>
            
            <div className="text-center">
              <div className="bg-[#F1F5FF] w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="h-8 w-8 text-[#6C5CE7]" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Community</h3>
              <p className="text-gray-600">
                Join a global community of finance enthusiasts, mentors, and industry professionals
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gray-900 text-white py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl font-bold mb-4">Ready to Start Your Finance Journey?</h2>
          <p className="text-xl opacity-90 mb-8">
            Join thousands of students already learning and competing on Comp
          </p>
          <button
            onClick={() => router.push('/login')}
            className="bg-[#6C5CE7] hover:bg-[#5B4BC4] text-white px-8 py-4 rounded-lg text-lg font-semibold transition-colors"
          >
            Get Started Today
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center">
            <h3 className="text-2xl font-bold text-[#6C5CE7] mb-4">Comp</h3>
            <p className="text-gray-600 mb-4">
              Empowering the next generation of finance professionals
            </p>
            <div className="flex justify-center space-x-6 text-sm text-gray-500">
              <span>Privacy Policy</span>
              <span>Terms of Service</span>
              <span>Contact Us</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
