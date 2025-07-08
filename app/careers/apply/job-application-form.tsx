'use client';

import { useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { Share2, ExternalLink, Lock, Upload, FileText, Video, X } from 'lucide-react';
import { useState, Suspense, useEffect, useRef } from 'react';
import { getUserCompletedEducation, getUserCompletedChallenges, submitJobApplicationWithFiles } from '@/utils/supabase';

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
  const jobId = searchParams.get('jobId') || '';
  
  // Debug the jobId value
  console.log('🔍 JobId extracted from URL:', {
    jobId,
    jobIdType: typeof jobId,
    jobIdLength: jobId.length,
    allSearchParams: Object.fromEntries(searchParams.entries())
  });

  const [shared, setShared] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState<{ 
    success?: boolean; 
    error?: string; 
    missingRequirements?: { id: string, label: string }[];
  } | null>(null);
  const [userProgress, setUserProgress] = useState<{
    completedEducationIds: string[];
    completedChallengeIds: string[];
    loading: boolean;
  }>({
    completedEducationIds: [],
    completedChallengeIds: [],
    loading: true
  });

  // File upload state
  const [uploadedFiles, setUploadedFiles] = useState<{
    resume?: File;
    coverLetter?: File;
    investmentThesis?: File;
    other?: File;
    video?: File;
  }>({});
  const [portfolioWebsite, setPortfolioWebsite] = useState('');
  const [uploadProgress, setUploadProgress] = useState<{ [key: string]: number }>({});

  // Form refs for file inputs
  const resumeRef = useRef<HTMLInputElement>(null);
  const coverLetterRef = useRef<HTMLInputElement>(null);
  const investmentThesisRef = useRef<HTMLInputElement>(null);
  const otherRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLInputElement>(null);

  // File handling functions
  const handleFileChange = (fileType: string, file: File | null) => {
    if (!file) {
      setUploadedFiles(prev => {
        const updated = { ...prev };
        delete updated[fileType as keyof typeof uploadedFiles];
        return updated;
      });
      return;
    }

    // File validation
    const allowedTypes = {
      resume: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
      coverLetter: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
      investmentThesis: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
      other: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
      video: ['video/mp4', 'video/mov', 'video/avi', 'video/quicktime']
    };

    const maxSize = fileType === 'video' ? 50 * 1024 * 1024 : 10 * 1024 * 1024; // 50MB for video, 10MB for documents

    if (!allowedTypes[fileType as keyof typeof allowedTypes]?.includes(file.type)) {
      alert(`Invalid file type for ${fileType}. Please upload a PDF, Word document${fileType === 'video' ? ', or video file' : ''}.`);
      return;
    }

    if (file.size > maxSize) {
      alert(`File too large. Maximum size: ${fileType === 'video' ? '50MB' : '10MB'}`);
      return;
    }

    setUploadedFiles(prev => ({
      ...prev,
      [fileType]: file
    }));
  };

  const removeFile = (fileType: string) => {
    setUploadedFiles(prev => {
      const updated = { ...prev };
      delete updated[fileType as keyof typeof uploadedFiles];
      return updated;
    });
    
    // Clear the file input
    const refs = {
      resume: resumeRef,
      coverLetter: coverLetterRef,
      investmentThesis: investmentThesisRef,
      other: otherRef,
      video: videoRef
    };
    
    const ref = refs[fileType as keyof typeof refs];
    if (ref?.current) {
      ref.current.value = '';
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // Fetch user progress on component mount
  useEffect(() => {
    const fetchUserProgress = async () => {
      try {
        const [educationResult, challengeResult] = await Promise.all([
          getUserCompletedEducation(),
          getUserCompletedChallenges()
        ]);

        setUserProgress({
          completedEducationIds: educationResult.success ? ((educationResult as any)?.completedChapterIds || []) : [],
          completedChallengeIds: challengeResult.success ? ((challengeResult as any)?.completedChallengeIds || []) : [],
          loading: false
        });
      } catch (error) {
        console.error('Error fetching user progress:', error);
        setUserProgress(prev => ({ ...prev, loading: false }));
      }
    };

    fetchUserProgress();
  }, []);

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

  // Check if user meets all requirements
  const checkRequirements = () => {
    if (userProgress.loading) return { canApply: false, missingItems: [], loading: true };
    
    const missingEducation = educationModules.filter(
      (mod: { id: string, label: string }) => !userProgress.completedEducationIds.includes(mod.id)
    );
    const missingChallenges = challenges.filter(
      (chal: { id: string, label: string }) => !userProgress.completedChallengeIds.includes(chal.id)
    );
    
    const canApply = missingEducation.length === 0 && missingChallenges.length === 0;
    const missingItems = [...missingEducation, ...missingChallenges];
    
    return { canApply, missingItems, loading: false };
  };

  const requirements = checkRequirements();

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsSubmitting(true);
    setSubmitResult(null);
    setUploadProgress({});

    try {
      const [educationResult, challengeResult] = await Promise.all([
        getUserCompletedEducation(),
        getUserCompletedChallenges()
      ]);

      const completedEducationIds = educationResult.success ? ((educationResult as any)?.completedChapterIds || []) : [];
      const completedChallengeIds = challengeResult.success ? ((challengeResult as any)?.completedChallengeIds || []) : [];

      // Find missing requirements
      const missingEducation = educationModules.filter((mod: { id: string, label: string }) => !completedEducationIds.includes(mod.id));
      const missingChallenges = challenges.filter((chal: { id: string, label: string }) => !completedChallengeIds.includes(chal.id));
      const canApply = missingEducation.length === 0 && missingChallenges.length === 0;

      console.log('🔍 Requirements check:', {
        requiredEducation: educationModules.map((m: { id: string, label: string }) => m.id),
        completedEducation: completedEducationIds,
        missingEducation: missingEducation.map((m: { id: string, label: string }) => m.label),
        requiredChallenges: challenges.map((c: { id: string, label: string }) => c.id),
        completedChallenges: completedChallengeIds,
        missingChallenges: missingChallenges.map((c: { id: string, label: string }) => c.label),
        canApply
      });

      if (canApply) {
        // Prepare application data
        const applicationData = {
          portfolioWebsite,
          jobRequirements: {
            educationModules,
            challenges,
            competitionRanking,
            investmentThesisRequired,
            resumeRequirement,
            coverLetterRequirement,
            portfolioRequirement,
            otherRequirement,
            otherText
          }
        };

        console.log('📋 Application data being submitted:', {
          applicationData,
          files: Object.keys(uploadedFiles)
        });

        // Submit with file uploads
        const result = await submitJobApplicationWithFiles(jobId, applicationData, uploadedFiles);

        if (result.success) {
          setSubmitResult({ success: true });
        } else {
          setSubmitResult({ error: result.error });
        }
      } else {
        // Create detailed error message showing missing requirements
        const missingItems = [...missingEducation, ...missingChallenges];
        const errorMessage = `Missing ${missingItems.length} requirement${missingItems.length === 1 ? '' : 's'}: ${missingItems.map(item => item.label).join(', ')}`;
        setSubmitResult({ 
          error: errorMessage,
          missingRequirements: missingItems
        });
      }
    } catch (error) {
      console.error('Error submitting job application:', error);
      setSubmitResult({ error: 'An error occurred while submitting your application' });
    } finally {
      setIsSubmitting(false);
      setUploadProgress({});
    }
  };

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

          {/* Requirements Progress Summary */}
          {(educationModules.length > 0 || challenges.length > 0) && (
            <motion.div
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className={`mb-6 p-4 rounded-xl border-2 ${
                requirements.loading
                  ? 'bg-gray-50 border-gray-200'
                  : requirements.canApply
                  ? 'bg-green-50 border-green-200'
                  : 'bg-red-50 border-red-200'
              }`}
            >
              <div className="text-center">
                {requirements.loading ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-gray-400 border-t-gray-700 rounded-full animate-spin"></div>
                    <span className="font-semibold text-gray-700">Checking your eligibility...</span>
                  </div>
                ) : requirements.canApply ? (
                  <div className="flex items-center justify-center gap-2">
                    <span className="text-2xl">🎉</span>
                    <span className="font-bold text-green-700">You're eligible to apply!</span>
                  </div>
                ) : (
                  <div>
                    <div className="flex items-center justify-center gap-2 mb-2">
                      <Lock className="w-5 h-5 text-red-600" />
                      <span className="font-bold text-red-700">Complete requirements to apply</span>
                    </div>
                    <div className="text-sm text-red-600">
                      <span>Progress: </span>
                      <span className="font-semibold">
                        {educationModules.length + challenges.length - requirements.missingItems.length}/
                        {educationModules.length + challenges.length} requirements completed
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
          
          {/* Missing Requirements Details */}
          {!requirements.loading && !requirements.canApply && requirements.missingItems.length > 0 && (
            <motion.div
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="mb-6 p-4 rounded-xl bg-orange-50 border-2 border-orange-200"
            >
              <div className="text-center mb-4">
                <h3 className="font-bold text-orange-800 text-lg mb-2">📋 Missing Requirements</h3>
                <p className="text-orange-700 text-sm">Complete these requirements to unlock your application:</p>
              </div>
              
              <div className="space-y-2">
                {requirements.missingItems.map((item: { id: string, label: string }) => {
                  // Determine if this is an education module or challenge
                  const isEducation = educationModules.some((mod: { id: string, label: string }) => mod.id === item.id);
                  const linkUrl = isEducation ? '/education' : '/challenges';
                  const icon = isEducation ? '📚' : '🎯';
                  const bgColor = isEducation ? 'bg-purple-100' : 'bg-blue-100';
                  const textColor = isEducation ? 'text-purple-800' : 'text-blue-800';
                  
                  return (
                    <div
                      key={item.id}
                      className={`${bgColor} ${textColor} rounded-lg px-4 py-3 flex items-center justify-between`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{icon}</span>
                        <span className="font-semibold">{item.label}</span>
                      </div>
                      <a
                        href={linkUrl}
                        className="flex items-center gap-1 text-sm bg-white px-3 py-1 rounded-full hover:bg-gray-50 transition-colors font-medium"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Complete <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  );
                })}
              </div>
              
              <div className="mt-4 text-center">
                <p className="text-orange-600 text-sm font-medium">
                  ⚡ Once you complete these requirements, come back to apply!
                </p>
              </div>
            </motion.div>
          )}
          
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
              {educationModules.length > 0 ? educationModules.map((mod: { id: string, label: string }) => {
                const isCompleted = userProgress.completedEducationIds.includes(mod.id);
                const isLoading = userProgress.loading;
                
                return (
                  <motion.li
                    key={mod.id}
                    initial={{ x: -20, opacity: 0 }}
                    whileInView={{ x: 0, opacity: 1 }}
                    transition={{ type: 'spring', bounce: 0.5 }}
                    className={`rounded-xl px-4 py-3 text-base font-semibold flex items-center justify-between gap-2 shadow-sm transition-all ${
                      isLoading
                        ? 'bg-gray-100 text-gray-400'
                        : isCompleted
                        ? 'bg-purple-100 text-purple-800'
                        : 'bg-gray-50 text-gray-500 border-2 border-dashed border-gray-300'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      {isLoading ? (
                        <>
                          <div className="w-4 h-4 border-2 border-gray-300 border-t-gray-600 rounded-full animate-spin"></div>
                          📖 {mod.label}
                        </>
                      ) : isCompleted ? (
                        <>
                          ✅ {mod.label}
                        </>
                      ) : (
                        <>
                          <Lock className="w-4 h-4" />
                          📖 {mod.label}
                        </>
                      )}
                    </div>
                    {!isLoading && !isCompleted && (
                      <div className="flex flex-col items-end text-xs">
                        <span className="text-red-600 font-medium mb-1">Complete this module to apply</span>
                        <a 
                          href="/education" 
                          className="flex items-center gap-1 text-blue-600 hover:text-blue-800 underline"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Go to Education <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    )}
                  </motion.li>
                );
              }) : <li className="text-gray-400">No modules required</li>}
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
              {challenges.length > 0 ? challenges.map((chal: { id: string, label: string }) => {
                const isCompleted = userProgress.completedChallengeIds.includes(chal.id);
                const isLoading = userProgress.loading;
                
                return (
                  <motion.li
                    key={chal.id}
                    initial={{ x: 20, opacity: 0 }}
                    whileInView={{ x: 0, opacity: 1 }}
                    transition={{ type: 'spring', bounce: 0.5 }}
                    className={`rounded-xl px-4 py-3 text-base font-semibold flex items-center justify-between gap-2 shadow-sm transition-all ${
                      isLoading
                        ? 'bg-gray-100 text-gray-400'
                        : isCompleted
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-gray-50 text-gray-500 border-2 border-dashed border-gray-300'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      {isLoading ? (
                        <>
                          <div className="w-4 h-4 border-2 border-gray-300 border-t-gray-600 rounded-full animate-spin"></div>
                          🏆 {chal.label}
                        </>
                      ) : isCompleted ? (
                        <>
                          ✅ {chal.label}
                        </>
                      ) : (
                        <>
                          <Lock className="w-4 h-4" />
                          🏆 {chal.label}
                        </>
                      )}
                    </div>
                    {!isLoading && !isCompleted && (
                      <div className="flex flex-col items-end text-xs">
                        <span className="text-red-600 font-medium mb-1">Complete this challenge to apply</span>
                        <a 
                          href="/challenges" 
                          className="flex items-center gap-1 text-blue-600 hover:text-blue-800 underline"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Go to Challenges <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    )}
                  </motion.li>
                );
              }) : <li className="text-gray-400">No challenges required</li>}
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
                    <label className="block font-semibold mb-2">
                      Resume {resumeRequirement === 'required' && <span className="text-red-500">*</span>}
                    </label>
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 hover:border-purple-400 transition-colors">
                      {uploadedFiles.resume ? (
                        <div className="flex items-center justify-between bg-gray-50 rounded-lg p-3">
                          <div className="flex items-center gap-3">
                            <FileText className="w-5 h-5 text-blue-600" />
                            <div>
                              <p className="font-medium text-gray-900">{uploadedFiles.resume.name}</p>
                              <p className="text-xs text-gray-500">{formatFileSize(uploadedFiles.resume.size)}</p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFile('resume')}
                            className="p-1 hover:bg-gray-200 rounded"
                          >
                            <X className="w-4 h-4 text-gray-500" />
                          </button>
                        </div>
                      ) : (
                        <div className="text-center">
                          <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                          <p className="text-sm text-gray-600 mb-2">Upload your resume (PDF, Word)</p>
                          <input
                            ref={resumeRef}
                            type="file"
                            accept=".pdf,.doc,.docx"
                            onChange={(e) => handleFileChange('resume', e.target.files?.[0] || null)}
                            className="hidden"
                          />
                          <button
                            type="button"
                            onClick={() => resumeRef.current?.click()}
                            className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors"
                          >
                            Choose File
                          </button>
                          <p className="text-xs text-gray-500 mt-2">Max 10MB</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
                {coverLetterRequirement !== 'none' && (
                  <div>
                    <label className="block font-semibold mb-2">
                      Cover Letter {coverLetterRequirement === 'required' && <span className="text-red-500">*</span>}
                    </label>
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 hover:border-purple-400 transition-colors">
                      {uploadedFiles.coverLetter ? (
                        <div className="flex items-center justify-between bg-gray-50 rounded-lg p-3">
                          <div className="flex items-center gap-3">
                            <FileText className="w-5 h-5 text-blue-600" />
                            <div>
                              <p className="font-medium text-gray-900">{uploadedFiles.coverLetter.name}</p>
                              <p className="text-xs text-gray-500">{formatFileSize(uploadedFiles.coverLetter.size)}</p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFile('coverLetter')}
                            className="p-1 hover:bg-gray-200 rounded"
                          >
                            <X className="w-4 h-4 text-gray-500" />
                          </button>
                        </div>
                      ) : (
                        <div className="text-center">
                          <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                          <p className="text-sm text-gray-600 mb-2">Upload your cover letter (PDF, Word)</p>
                          <input
                            ref={coverLetterRef}
                            type="file"
                            accept=".pdf,.doc,.docx"
                            onChange={(e) => handleFileChange('coverLetter', e.target.files?.[0] || null)}
                            className="hidden"
                          />
                          <button
                            type="button"
                            onClick={() => coverLetterRef.current?.click()}
                            className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors"
                          >
                            Choose File
                          </button>
                          <p className="text-xs text-gray-500 mt-2">Max 10MB</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
                {portfolioRequirement !== 'none' && (
                  <div>
                    <label className="block font-semibold mb-2">
                      Portfolio/Website {portfolioRequirement === 'required' && <span className="text-red-500">*</span>}
                    </label>
                    <input 
                      type="url" 
                      value={portfolioWebsite}
                      onChange={(e) => setPortfolioWebsite(e.target.value)}
                      className="block w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" 
                      placeholder="https://yourportfolio.com" 
                    />
                  </div>
                )}
                {investmentThesisRequired === 'true' && (
                  <div>
                    <label className="block font-semibold mb-2">
                      Investment Thesis <span className="text-red-500">*</span>
                    </label>
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 hover:border-purple-400 transition-colors">
                      {uploadedFiles.investmentThesis ? (
                        <div className="flex items-center justify-between bg-gray-50 rounded-lg p-3">
                          <div className="flex items-center gap-3">
                            <FileText className="w-5 h-5 text-blue-600" />
                            <div>
                              <p className="font-medium text-gray-900">{uploadedFiles.investmentThesis.name}</p>
                              <p className="text-xs text-gray-500">{formatFileSize(uploadedFiles.investmentThesis.size)}</p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFile('investmentThesis')}
                            className="p-1 hover:bg-gray-200 rounded"
                          >
                            <X className="w-4 h-4 text-gray-500" />
                          </button>
                        </div>
                      ) : (
                        <div className="text-center">
                          <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                          <p className="text-sm text-gray-600 mb-2">Upload your investment thesis (PDF, Word)</p>
                          <input
                            ref={investmentThesisRef}
                            type="file"
                            accept=".pdf,.doc,.docx"
                            onChange={(e) => handleFileChange('investmentThesis', e.target.files?.[0] || null)}
                            className="hidden"
                          />
                          <button
                            type="button"
                            onClick={() => investmentThesisRef.current?.click()}
                            className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors"
                          >
                            Choose File
                          </button>
                          <p className="text-xs text-gray-500 mt-2">Max 10MB</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
                {otherRequirement !== 'none' && otherText && (
                  <div>
                    <label className="block font-semibold mb-2">
                      {otherText} {otherRequirement === 'required' && <span className="text-red-500">*</span>}
                    </label>
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 hover:border-purple-400 transition-colors">
                      {uploadedFiles.other ? (
                        <div className="flex items-center justify-between bg-gray-50 rounded-lg p-3">
                          <div className="flex items-center gap-3">
                            <FileText className="w-5 h-5 text-blue-600" />
                            <div>
                              <p className="font-medium text-gray-900">{uploadedFiles.other.name}</p>
                              <p className="text-xs text-gray-500">{formatFileSize(uploadedFiles.other.size)}</p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFile('other')}
                            className="p-1 hover:bg-gray-200 rounded"
                          >
                            <X className="w-4 h-4 text-gray-500" />
                          </button>
                        </div>
                      ) : (
                        <div className="text-center">
                          <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                          <p className="text-sm text-gray-600 mb-2">Upload document (PDF, Word)</p>
                          <input
                            ref={otherRef}
                            type="file"
                            accept=".pdf,.doc,.docx"
                            onChange={(e) => handleFileChange('other', e.target.files?.[0] || null)}
                            className="hidden"
                          />
                          <button
                            type="button"
                            onClick={() => otherRef.current?.click()}
                            className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors"
                          >
                            Choose File
                          </button>
                          <p className="text-xs text-gray-500 mt-2">Max 10MB</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
              {/* Submit Button */}
              <div className="mt-6">
                {submitResult?.success ? (
                  <div className="space-y-4">
                    <div className="text-center p-4 bg-green-50 border border-green-200 rounded-xl">
                      <div className="text-green-800 font-semibold text-lg mb-1">🎉 Application Submitted!</div>
                      <p className="text-green-600 text-sm">
                        Your application has been sent to {companyName}. You can track its status in your 
                        <a href="/applied-jobs" className="underline hover:text-green-800 ml-1">Applied Jobs</a> page.
                      </p>
                    </div>
                    <a 
                      href="/applied-jobs"
                      className="w-full bg-green-600 text-white py-3 px-6 rounded-xl font-semibold hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
                    >
                      View My Applications
                    </a>
                  </div>
                ) : requirements.loading ? (
                  <button 
                    disabled 
                    className="w-full bg-gray-400 text-white py-3 px-6 rounded-xl font-semibold cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Checking Requirements...
                  </button>
                ) : requirements.canApply ? (
                  <div className="space-y-3">
                    {submitResult?.error && (
                      <div className="text-center p-4 bg-red-50 border border-red-200 rounded-xl">
                        <div className="mb-2">
                          <p className="text-red-800 font-semibold mb-1">❌ Application Not Submitted</p>
                          <p className="text-red-600 text-sm font-medium">{submitResult.error}</p>
                        </div>
                        
                        {/* Show detailed missing requirements if available */}
                        {submitResult.missingRequirements && submitResult.missingRequirements.length > 0 && (
                          <div className="mt-3 space-y-2">
                            <p className="text-red-700 text-sm font-medium">Complete these to apply:</p>
                            <div className="space-y-1">
                              {submitResult.missingRequirements.map((item: { id: string, label: string }) => {
                                const isEducation = educationModules.some((mod: { id: string, label: string }) => mod.id === item.id);
                                const linkUrl = isEducation ? '/education' : '/challenges';
                                const icon = isEducation ? '📚' : '🎯';
                                
                                return (
                                  <div key={item.id} className="flex items-center justify-between bg-white rounded-lg px-3 py-2 text-xs">
                                    <span className="flex items-center gap-1">
                                      <span>{icon}</span>
                                      <span className="font-medium text-gray-800">{item.label}</span>
                                    </span>
                                    <a
                                      href={linkUrl}
                                      className="text-blue-600 hover:text-blue-800 underline"
                                      target="_blank"
                                      rel="noopener noreferrer"
                                    >
                                      Complete
                                    </a>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                    <button 
                      onClick={handleSubmit}
                      disabled={isSubmitting}
                      className={`w-full py-3 px-6 rounded-xl font-semibold transition-colors flex items-center justify-center gap-2 ${
                        isSubmitting 
                          ? 'bg-gray-400 text-white cursor-not-allowed' 
                          : 'bg-purple-600 text-white hover:bg-purple-700'
                      }`}
                    >
                      {isSubmitting ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                          Submitting Application...
                        </>
                      ) : (
                        'Submit Application'
                      )}
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <button 
                      disabled 
                      className="w-full bg-gray-400 text-white py-3 px-6 rounded-xl font-semibold cursor-not-allowed flex items-center justify-center gap-2"
                    >
                      <Lock className="w-4 h-4" />
                      Complete Requirements to Apply
                    </button>
                    <div className="text-center text-sm text-red-600">
                      <p className="font-medium">Missing {requirements.missingItems.length} requirement{requirements.missingItems.length === 1 ? '' : 's'}:</p>
                      <div className="mt-1 space-y-1">
                        {requirements.missingItems.slice(0, 3).map((item: { id: string, label: string }, index: number) => (
                          <p key={item.id} className="text-xs">• {item.label}</p>
                        ))}
                        {requirements.missingItems.length > 3 && (
                          <p className="text-xs">• ... and {requirements.missingItems.length - 3} more</p>
                        )}
                      </div>
                    </div>
                  </div>
                )}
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
                <label className="block font-semibold mb-2 text-gray-700">Video Introduction (Optional)</label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 hover:border-purple-400 transition-colors">
                  {uploadedFiles.video ? (
                    <div className="flex items-center justify-between bg-gray-50 rounded-lg p-3">
                      <div className="flex items-center gap-3">
                        <Video className="w-5 h-5 text-red-600" />
                        <div>
                          <p className="font-medium text-gray-900">{uploadedFiles.video.name}</p>
                          <p className="text-xs text-gray-500">{formatFileSize(uploadedFiles.video.size)}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFile('video')}
                        className="p-1 hover:bg-gray-200 rounded"
                      >
                        <X className="w-4 h-4 text-gray-500" />
                      </button>
                    </div>
                  ) : (
                    <div className="text-center">
                      <Video className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                      <p className="text-sm text-gray-600 mb-2">Upload your video introduction</p>
                      <input
                        ref={videoRef}
                        type="file"
                        accept="video/mp4,video/mov,video/avi,video/quicktime"
                        onChange={(e) => handleFileChange('video', e.target.files?.[0] || null)}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => videoRef.current?.click()}
                        className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors"
                      >
                        Choose Video
                      </button>
                      <p className="text-xs text-gray-500 mt-2">Max 50MB • MP4, MOV, AVI supported</p>
                    </div>
                  )}
                </div>
              </div>
              <div className="text-xs text-gray-500">
                <p>• Recommended duration: 60-90 seconds</p>
                <p>• Introduce yourself, your experience, and why you're interested in this role</p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </Suspense>
  );
}
