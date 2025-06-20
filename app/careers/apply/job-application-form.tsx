'use client';

import { useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { Share2 } from 'lucide-react';
import { useState, Suspense } from 'react';

export default function JobApplicationForm() {
  const searchParams = useSearchParams();
  const jobTitle = decodeURIComponent(searchParams.get('jobTitle') || '');
  const companyName = decodeURIComponent(searchParams.get('companyName') || '');
  const aboutCompany = decodeURIComponent(searchParams.get('aboutCompany') || '');
  const jobDescription = decodeURIComponent(searchParams.get('jobDescription') || '');
  const tasks = decodeURIComponent(searchParams.get('tasks') || '');
  const minQualifications = decodeURIComponent(searchParams.get('minQualifications') || '');
  const niceToHaves = decodeURIComponent(searchParams.get('niceToHaves') || '');
  const salaryBenefits = decodeURIComponent(searchParams.get('salaryBenefits') || '');
  const additionalInfo = decodeURIComponent(searchParams.get('additionalInfo') || '');
  const educationModules = searchParams.get('educationModules')
    ? JSON.parse(decodeURIComponent(searchParams.get('educationModules')!))
    : [];
  const challenges = searchParams.get('challenges')
    ? JSON.parse(decodeURIComponent(searchParams.get('challenges')!))
    : [];
  const competitionRanking = searchParams.get('competitionRanking') || '';
  const investmentThesisRequired = searchParams.get('investmentThesisRequired');
  const resumeRequirement = searchParams.get('resumeRequirement') || '';
  const coverLetterRequirement = searchParams.get('coverLetterRequirement') || '';
  const portfolioRequirement = searchParams.get('portfolioRequirement') || '';
  const otherRequirement = searchParams.get('otherRequirement') || '';
  const otherText = searchParams.get('otherText') || '';
  const [shared, setShared] = useState(false);

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setShared(true);
    setTimeout(() => setShared(false), 2000);
  };

  // Map competition ranking codes to display text
  const competitionRankingDisplay =
    competitionRanking === 'top_50'
      ? '🏅 Top 50%'
      : competitionRanking === 'top_25'
      ? '🏅 Top 25%'
      : competitionRanking === 'top_10'
      ? '🏅 Top 10%'
      : competitionRanking;

  return (
    <Suspense fallback={<div>Loading...</div>}>
      <div className="min-h-screen flex flex-col items-center py-10 bg-white">
        <div className="w-full max-w-2xl">
          {/* Share Button */}
          <button
            className="absolute top-4 left-4 text-gray-400 hover:text-blue-500 text-2xl z-10"
            onClick={handleShare}
            aria-label="Share"
          >
            <Share2 className="w-7 h-7" />
          </button>
          {shared && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="absolute top-16 left-1/2 -translate-x-1/2 bg-green-400 text-white px-4 py-2 rounded-xl shadow-lg text-sm font-bold z-20"
            >
              Link copied!
            </motion.div>
          )}
          {/* Fun Energetic Intro */}
          <motion.div
            initial={{ y: -30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="text-center text-3xl md:text-4xl font-extrabold text-gray-900 py-8 select-none"
          >
            🚀 You Got This! Apply Now!
          </motion.div>
          {/* Job Title & Company */}
          <div className="text-center mb-2 flex flex-col items-center">
            <span className="text-2xl font-bold text-purple-700 drop-shadow-sm">{jobTitle || 'Job Title'}</span>
            <span className="flex items-center justify-center gap-2 mt-1 mr-10">
              <img src="/finance-company-logo.jpg" alt="Company Logo" className="w-8 h-8 rounded-full object-cover border border-gray-200" />
              <span className="block text-xl font-semibold text-blue-600">{companyName || 'Company Name'}</span>
            </span>
          </div>
          {/* About our Company */}
          <div className="mb-8">
            <h2 className="text-xl font-bold text-blue-600 mb-2">About our Company</h2>
            <div className="prose prose-lg text-gray-700" dangerouslySetInnerHTML={{ __html: aboutCompany || '<em>No information provided.</em>' }} />
          </div>
          {/* Job Description */}
          <div className="mb-8">
            <h2 className="text-xl font-bold text-blue-600 mb-2">Job Description</h2>
            <div className="prose prose-lg text-gray-700" dangerouslySetInnerHTML={{ __html: jobDescription || '<em>No description provided.</em>' }} />
          </div>
          {/* Expected Tasks and Responsibilities */}
          <div className="mb-8">
            <h2 className="text-xl font-bold text-blue-600 mb-2">Expected Tasks and Responsibilities</h2>
            <div
              className="prose prose-lg text-gray-700"
              dangerouslySetInnerHTML={{ __html: tasks || '<em>No information provided.</em>' }}
            />
          </div>
          {/* Minimum Qualifications */}
          <div className="mb-8">
            <h2 className="text-xl font-bold text-blue-600 mb-2">Minimum Qualifications</h2>
            <div className="prose prose-lg text-gray-700" dangerouslySetInnerHTML={{ __html: minQualifications || '<em>No information provided.</em>' }} />
          </div>
          {/* Nice to Haves */}
          <div className="mb-8">
            <h2 className="text-xl font-bold text-blue-600 mb-2">Nice to Haves</h2>
            <div className="prose prose-lg text-gray-700" dangerouslySetInnerHTML={{ __html: niceToHaves || '<em>No information provided.</em>' }} />
          </div>
          {/* Salary and Benefits */}
          <div className="mb-8">
            <h2 className="text-xl font-bold text-green-600 mb-2">Salary and Benefits</h2>
            <div className="prose prose-lg text-gray-700" dangerouslySetInnerHTML={{ __html: salaryBenefits || '<em>No information provided.</em>' }} />
          </div>
          {/* Additional Information */}
          <div className="mb-8">
            <h2 className="text-xl font-bold text-blue-600 mb-2">Additional Information</h2>
            <div className="prose prose-lg text-gray-700" dangerouslySetInnerHTML={{ __html: additionalInfo || '<em>No information provided.</em>' }} />
          </div>
          {/* Education Modules */}
          <motion.div
            initial={{ x: -40, opacity: 0 }}
            whileInView={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.3, type: 'spring', bounce: 0.4 }}
            viewport={{ once: true }}
            className="mb-6"
          >
            <div className="font-bold text-lg text-pink-600 mb-2 flex items-center gap-2">📚 Education Modules</div>
            <ul className="space-y-2">
              {educationModules.length > 0 ? educationModules.map((mod: { id: string, label: string }) => (
                <motion.li
                  key={mod.id}
                  initial={{ x: -20, opacity: 0 }}
                  whileInView={{ x: 0, opacity: 1 }}
                  transition={{ type: 'spring', bounce: 0.5 }}
                  className={`rounded-xl px-4 py-2 text-base font-semibold flex items-center gap-2 shadow-sm bg-purple-100 text-purple-800`}
                >
                  📖 {mod.label}
                </motion.li>
              )) : <li className="text-gray-400">No modules required</li>}
            </ul>
          </motion.div>
          {/* Challenges */}
          <motion.div
            initial={{ x: 40, opacity: 0 }}
            whileInView={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.4, type: 'spring', bounce: 0.4 }}
            viewport={{ once: true }}
            className="mb-8"
          >
            <div className="font-bold text-lg text-blue-600 mb-2 flex items-center gap-2">🎯 Challenges</div>
            <ul className="space-y-2">
              {challenges.length > 0 ? challenges.map((chal: { id: string, label: string }) => (
                <motion.li
                  key={chal.id}
                  initial={{ x: 20, opacity: 0 }}
                  whileInView={{ x: 0, opacity: 1 }}
                  transition={{ type: 'spring', bounce: 0.5 }}
                  className={`rounded-xl px-4 py-2 text-base font-semibold flex items-center gap-2 shadow-sm bg-blue-100 text-blue-800`}
                >
                  🏆 {chal.label}
                </motion.li>
              )) : <li className="text-gray-400">No challenges required</li>}
            </ul>
          </motion.div>
          {/* Competition Performance */}
          <motion.div
            initial={{ x: -40, opacity: 0 }}
            whileInView={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.5, type: 'spring', bounce: 0.4 }}
            viewport={{ once: true }}
            className="mb-6"
          >
            <div className="font-bold text-lg text-violet-600 mb-2 flex items-center gap-2">📈 Competition Performance</div>
            <ul className="space-y-2">
              <motion.li
                initial={{ x: -20, opacity: 0 }}
                whileInView={{ x: 0, opacity: 1 }}
                transition={{ type: 'spring', bounce: 0.5 }}
                className="rounded-xl px-4 py-2 text-base font-semibold flex items-center gap-2 shadow-sm bg-violet-100 text-violet-800"
              >
                {competitionRankingDisplay ? competitionRankingDisplay : <span className="text-gray-400">No competition ranking required</span>}
              </motion.li>
            </ul>
          </motion.div>
          {/* Investment Thesis Submission */}
          <motion.div
            initial={{ x: 40, opacity: 0 }}
            whileInView={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.6, type: 'spring', bounce: 0.4 }}
            viewport={{ once: true }}
            className="mb-8"
          >
            <div className="font-bold text-lg text-green-700 mb-2 flex items-center gap-2">📝 Investment Thesis Submission</div>
            <ul className="space-y-2">
              <motion.li
                initial={{ x: 20, opacity: 0 }}
                whileInView={{ x: 0, opacity: 1 }}
                transition={{ type: 'spring', bounce: 0.5 }}
                className="rounded-xl px-4 py-2 text-base font-semibold flex items-center gap-2 shadow-sm bg-green-100 text-green-800"
              >
                {investmentThesisRequired === 'true' ? <><span role="img" aria-label="money bag">📨</span> Required</> : investmentThesisRequired === 'false' ? 'Not required' : <span className="text-gray-400">No investment thesis requirement</span>}
              </motion.li>
            </ul>
          </motion.div>
          {/* Submission Requirements Section */}
          {(resumeRequirement !== 'none' || coverLetterRequirement !== 'none' || portfolioRequirement !== 'none' || (otherRequirement !== 'none' && otherText) || investmentThesisRequired === 'true') && (
            <div className="bg-white rounded-2xl p-6 shadow-sm mb-8">
              <h2 className="text-lg font-bold text-blue-600 mb-4">Submission Requirements</h2>
              <div className="space-y-4">
                {resumeRequirement !== 'none' && (
                  <div>
                    <label className="block font-semibold mb-1">Resume {resumeRequirement === 'required' && <span className="text-red-500">*</span>}</label>
                    <input type="file" className="block w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
                  </div>
                )}
                {coverLetterRequirement !== 'none' && (
                  <div>
                    <label className="block font-semibold mb-1">Cover Letter {coverLetterRequirement === 'required' && <span className="text-red-500">*</span>}</label>
                    <input type="file" className="block w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
                  </div>
                )}
                {portfolioRequirement !== 'none' && (
                  <div>
                    <label className="block font-semibold mb-1">Portfolio/Website {portfolioRequirement === 'required' && <span className="text-red-500">*</span>}</label>
                    <input type="text" className="block w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" placeholder="Enter portfolio or website URL" />
                  </div>
                )}
                {investmentThesisRequired === 'true' && (
                  <div>
                    <label className="block font-semibold mb-1">Investment Thesis <span className="text-red-500">*</span></label>
                    <input type="file" className="block w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
                    <p className="text-xs text-gray-500 mt-1">Please upload your investment thesis document (PDF preferred)</p>
                  </div>
                )}
                {otherRequirement !== 'none' && otherText && (
                  <div>
                    <label className="block font-semibold mb-1">{otherText} {otherRequirement === 'required' && <span className="text-red-500">*</span>}</label>
                    <input type="file" className="block w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
                  </div>
                )}
              </div>
              {/* Submit Button */}
              <div className="mt-6">
                <button className="w-full bg-purple-600 text-white py-3 px-6 rounded-xl font-semibold hover:bg-purple-700 transition-colors">
                  Submit Application
                </button>
              </div>
            </div>
          )}
          
          {/* Video Submission Section */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.7, type: 'spring', bounce: 0.4 }}
            viewport={{ once: true }}
            className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-2xl p-6 shadow-sm mb-8 border border-purple-100"
          >
            <h2 className="text-lg font-bold text-purple-700 mb-2 flex items-center gap-2">
              🎥 Video Introduction
            </h2>
            <p className="text-sm text-gray-600 mb-4">
              Stand out with a 90-second video introducing yourself, experience, and skills, while touching on why you're interested in the job
            </p>
            <div className="space-y-3">
              <div>
                <label className="block font-semibold mb-1 text-gray-700">Video Upload</label>
                <input 
                  type="file" 
                  accept="video/*"
                  className="block w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white" 
                />
              </div>
              <div className="text-xs text-gray-500">
                <p>• Maximum file size: 50MB</p>
                <p>• Supported formats: MP4, MOV, AVI</p>
                <p>• Recommended duration: 60-90 seconds</p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </Suspense>
  );
}
