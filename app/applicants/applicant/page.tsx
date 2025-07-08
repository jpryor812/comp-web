"use client";

import React, { useState, useEffect } from 'react';
import { MessageCircle, ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';
import MessagingChatPopup from '@/components/MessagingChatPopup';
import { getCurrentUser } from '@/utils/supabase';

export default function ApplicantDetailPage() {
  const router = useRouter();
  const [messagingPopup, setMessagingPopup] = useState({
    isOpen: false,
    recipientId: 'mock-student-1', // This would come from URL params in a real app
    recipientName: 'Alex Johnson'
  });
  const [currentUser, setCurrentUser] = useState<any>(null);

  useEffect(() => {
    loadCurrentUser();
  }, []);

  const loadCurrentUser = async () => {
    const { user, profile } = await getCurrentUser();
    if (user && profile) {
      setCurrentUser({ user, profile });
    }
  };

  const handleMessageCandidate = () => {
    setMessagingPopup({
      ...messagingPopup,
      isOpen: true
    });
  };

  const closeMessaging = () => {
    setMessagingPopup({
      ...messagingPopup,
      isOpen: false
    });
  };
      return (
    <div className="bg-blue-50 min-h-screen py-10 px-2 sm:px-6">
      <div className="max-w-5xl mx-auto flex flex-col gap-8">
        {/* Header with Navigation and Message Button */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-800 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Applicants
          </button>
          
          <div className="flex items-center gap-4">
            <h1 className="text-2xl font-bold text-gray-900">Alex Johnson</h1>
            <button
              onClick={handleMessageCandidate}
              className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Message Candidate
            </button>
          </div>
        </div>
        {/* Split Pane: Resume Info & Cover Letter */}
        <div className="flex flex-col md:flex-row gap-8">
          {/* Left: Resume Info (Resume Style) */}
          <div className="flex-1 bg-white rounded-2xl shadow-lg border border-blue-100 p-8 font-sans min-w-[320px]">
            <h2 className="text-2xl font-bold mb-6 text-gray-900 tracking-tight">Alex Johnson</h2>
            <div className="text-gray-700 text-sm mb-8">alex.johnson@email.com &nbsp;|&nbsp; Stanford, CA &nbsp;|&nbsp; (555) 123-4567</div>
            <div className="mb-7">
              <h3 className="text-lg font-bold text-blue-700 mb-2 tracking-wide">Education</h3>
              <div className="flex flex-col gap-0.5">
                <div className="font-semibold text-gray-900">Stanford University</div>
                <div className="text-gray-700">B.S. Computer Science, 2025</div>
                <div className="text-gray-500 text-xs mb-1">Relevant Coursework: Algorithms, Data Structures, Finance</div>
              </div>
            </div>
            <div className="mb-7">
              <h3 className="text-lg font-bold text-blue-700 mb-2 tracking-wide">Professional Experience</h3>
              <div className="mb-2">
                <div className="font-semibold text-gray-900">Finance Intern, BlackRock <span className='text-gray-500 font-normal'>(Summer 2024)</span></div>
                <ul className="list-disc list-inside ml-5 text-gray-700 text-sm">
                  <li>Built financial models for equity research team</li>
                  <li>Presented investment thesis to senior analysts</li>
                </ul>
              </div>
              <div>
                <div className="font-semibold text-gray-900">Research Assistant, Stanford AI Lab <span className='text-gray-500 font-normal'>(2023-2024)</span></div>
                <ul className="list-disc list-inside ml-5 text-gray-700 text-sm">
                  <li>Analyzed market data for AI-driven trading strategies</li>
                  <li>Co-authored a paper on ML in finance</li>
                </ul>
              </div>
            </div>
            <div className="mb-7">
              <h3 className="text-lg font-bold text-blue-700 mb-2 tracking-wide">Projects</h3>
              <div className="mb-2">
                <div className="font-semibold text-gray-900">Stock Market Simulator Web App</div>
                <ul className="list-disc list-inside ml-5 text-gray-700 text-sm">
                  <li>Developed a React/Node app for paper trading and analytics</li>
                </ul>
              </div>
              <div>
                <div className="font-semibold text-gray-900">Personal Portfolio Tracker</div>
                <ul className="list-disc list-inside ml-5 text-gray-700 text-sm">
                  <li>Built a dashboard for tracking investments and returns</li>
                </ul>
              </div>
            </div>
            <div className="mb-2">
              <h3 className="text-lg font-bold text-blue-700 mb-2 tracking-wide">Extra Curriculum / Volunteer</h3>
              <div className="mb-1">
                <div className="font-semibold text-gray-900">President, Stanford Investment Club</div>
                <div className="text-gray-700 text-sm ml-5">Organized workshops and managed $50k student fund</div>
              </div>
              <div>
                <div className="font-semibold text-gray-900">Volunteer, Habitat for Humanity</div>
                <div className="text-gray-700 text-sm ml-5">Participated in local builds and fundraising</div>
              </div>
            </div>
          </div>
          {/* Right: Cover Letter */}
          <div className="flex-1 bg-white rounded-2xl shadow-lg border border-blue-100 p-6 min-w-[320px]">
            <h2 className="text-xl font-bold mb-4 text-gray-900">Cover Letter</h2>
            <div className="text-gray-700 text-sm leading-relaxed">
              Dear Hiring Manager,<br /><br />
              I am excited to apply for the Analyst position at your firm. My academic background in computer science and finance, combined with hands-on experience at BlackRock and Stanford AI Lab, have equipped me with a unique blend of technical and analytical skills. I am passionate about leveraging data-driven insights to inform investment decisions and am eager to contribute to your team.<br /><br />
              I am excited to apply for the Analyst position at your firm. My academic background in computer science and finance, combined with hands-on experience at BlackRock and Stanford AI Lab, have equipped me with a unique blend of technical and analytical skills. I am passionate about leveraging data-driven insights to inform investment decisions and am eager to contribute to your team.<br /><br />
              Thank you for your consideration.<br />
              Sincerely,<br />
              Alex Johnson
            </div>
          </div>
        </div>
        {/* Comp Information Pane */}
        <div className="bg-white rounded-2xl shadow-lg border border-blue-100 p-6">
          <h2 className="text-xl font-bold mb-6 text-gray-900">Comp Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Education Modules */}
            <div className="mb-4">
              <div className="font-bold text-lg text-pink-600 mb-2 flex items-center gap-2">📚 Education Modules</div>
              <ul className="space-y-2">
                <li className="rounded-xl px-4 py-2 text-base font-semibold flex items-center gap-2 shadow-sm bg-purple-100 text-purple-800">📖 Intro to Financial Markets</li>
                <li className="rounded-xl px-4 py-2 text-base font-semibold flex items-center gap-2 shadow-sm bg-purple-100 text-purple-800">📖 Equity Valuation</li>
                <li className="rounded-xl px-4 py-2 text-base font-semibold flex items-center gap-2 shadow-sm bg-purple-100 text-purple-800">📖 Portfolio Management</li>
              </ul>
            </div>
            {/* Challenges */}
            <div className="mb-4">
              <div className="font-bold text-lg text-blue-600 mb-2 flex items-center gap-2">🎯 Challenges</div>
              <ul className="space-y-2">
                <li className="rounded-xl px-4 py-2 text-base font-semibold flex items-center gap-2 shadow-sm bg-blue-100 text-blue-800">🏆 DCF Valuation Challenge (Top 10%)</li>
                <li className="rounded-xl px-4 py-2 text-base font-semibold flex items-center gap-2 shadow-sm bg-blue-100 text-blue-800">🏆 Options Trading Simulation</li>
              </ul>
            </div>
            {/* Competition Performance */}
            <div className="mb-4">
              <div className="font-bold text-lg text-violet-600 mb-2 flex items-center gap-2">📈 Competition Performance</div>
              <ul className="space-y-2">
                <li className="rounded-xl px-4 py-2 text-base font-semibold flex items-center gap-2 shadow-sm bg-violet-100 text-violet-800">🏅 PPS Investment League: 93rd percentile (Active)</li>
                <li className="rounded-xl px-4 py-2 text-base font-semibold flex items-center gap-2 shadow-sm bg-violet-100 text-violet-800">🏅 Jane Street Options Trading: 67th percentile (Past)</li>
              </ul>
            </div>
            {/* Investment Theses */}
            <div className="mb-4">
              <div className="font-bold text-lg text-green-700 mb-2 flex items-center gap-2">📝 Investment Theses</div>
              <ul className="space-y-2">
                <li className="rounded-xl px-4 py-2 text-base font-semibold flex items-center gap-2 shadow-sm bg-green-100 text-green-800">📨 "Why I'm Bullish on Renewable Energy" (Apr 2024)</li>
                <li className="rounded-xl px-4 py-2 text-base font-semibold flex items-center gap-2 shadow-sm bg-green-100 text-green-800">📨 "The Case for Diversification in Tech" (Feb 2024)</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Messaging Popup */}
      {currentUser && (
        <MessagingChatPopup
          isOpen={messagingPopup.isOpen}
          onClose={closeMessaging}
          recipientId={messagingPopup.recipientId}
          currentUserId={currentUser.user.id}
        />
      )}
    </div>
  );
}
