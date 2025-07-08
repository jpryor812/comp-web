"use client";
import { useState, useEffect, useRef } from "react";
import { Plus, ChevronDown, Save, MessageSquare } from "lucide-react";
import { fetchChallengeOptions, fetchEducationModules, fetchCompetitionOptions, saveJobDescription, postCompleteJob, debugCurrentUserProfile } from "@/utils/supabase"; // adjust path as needed
import dynamic from 'next/dynamic';
import 'react-quill-new/dist/quill.snow.css';
import '@/app/globals.css';
import AISuggestionsChat from "@/components/AISuggestionsChat";

const ReactQuill = dynamic(() => import('react-quill-new'), { ssr: false });

export default function PostJobPage() {
  console.log("Employer page loaded"); // Top-level log
  // Log OpenAI API key (first 8 chars) for debugging
  console.log('OpenAI API key (first 8):', process.env.OPENAI_API_KEY?.slice(0, 8));

  const [customReq, setCustomReq] = useState("");
  const [customReqs, setCustomReqs] = useState<string[]>([]);
  const [bonusChecked, setBonusChecked] = useState(false);
  const [challengeOptions, setChallengeOptions] = useState<{ id: string, label: string }[]>([]);
  const [selectedChallenges, setSelectedChallenges] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [jobDescription, setJobDescription] = useState("");
  const [investmentThesisRequirement, setInvestmentThesisRequirement] = useState<boolean | null>(null);
  const [educationModules, setEducationModules] = useState<{ id: string, label: string }[]>([]);
  const [selectedModules, setSelectedModules] = useState<string[]>([]);
  const [educationDropdownOpen, setEducationDropdownOpen] = useState(false);
  const educationDropdownRef = useRef<HTMLDivElement>(null);

  // Add new state variables for each dropdown
  const [challengesDropdownOpen, setChallengesDropdownOpen] = useState(false);
  const [investmentDropdownOpen, setInvestmentDropdownOpen] = useState(false);
  const [competitionDropdownOpen, setCompetitionDropdownOpen] = useState(false);
  const [competitionOptions, setCompetitionOptions] = useState<{ id: string, label: string }[]>([]);
  const [selectedCompetitions, setSelectedCompetitions] = useState<string[]>([]);
  // Update dropdown refs if needed (optional, for outside click handling)
  const challengesDropdownRef = useRef<HTMLDivElement>(null);
  const investmentDropdownRef = useRef<HTMLDivElement>(null);
  const competitionDropdownRef = useRef<HTMLDivElement>(null);

  // Add state for competition rankings
  const competitionRankingOptions = [
    { id: 'top_50', label: 'Top 50%' },
    { id: 'top_25', label: 'Top 25%' },
    { id: 'top_10', label: 'Top 10%' },
  ];
  const [selectedCompetitionRanking, setSelectedCompetitionRanking] = useState<string | null>(null);
  
  // Add state for AI processing
  const [isSaving, setIsSaving] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [jobId, setJobId] = useState<string | null>(null);
  
  // Add state for AI chat window
  const [isAIChatOpen, setIsAIChatOpen] = useState(false);

  const [jobTitle, setJobTitle] = useState("");
  const [companyName, setCompanyName] = useState("");

  // Add state for posting job
  const [isPostingJob, setIsPostingJob] = useState(false);

  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  const [aboutCompany, setAboutCompany] = useState("");
  const [tasks, setTasks] = useState("");
  const [minQualifications, setMinQualifications] = useState("");
  const [niceToHaves, setNiceToHaves] = useState("");
  const [salaryBenefits, setSalaryBenefits] = useState("");
  const [additionalInfo, setAdditionalInfo] = useState("");

  // Add state for applicant requirements
  const [resumeRequirement, setResumeRequirement] = useState('required');
  const [coverLetterRequirement, setCoverLetterRequirement] = useState('optional');
  const [portfolioRequirement, setPortfolioRequirement] = useState('optional');
  const [otherRequirement, setOtherRequirement] = useState('none');
  const [otherText, setOtherText] = useState('');

  // Add job logistics state
  const [jobType, setJobType] = useState('full-time');
  const [location, setLocation] = useState('');
  const [workFormat, setWorkFormat] = useState('on-site');

  useEffect(() => {
    console.log("useEffect running");
    // Fetch challenge options
    fetchChallengeOptions().then((options) => {
      console.log("Challenge options fetched:", options);
      setChallengeOptions(options);
      setLoading(false);
    }).catch((err) => {
      console.error("Error fetching challenge options:", err);
      setLoading(false);
    });

    // Fetch education modules
    fetchEducationModules().then((modules) => {
      console.log("Education modules fetched:", modules);
      setEducationModules(modules);
    }).catch((err) => {
      console.error("Error fetching education modules:", err);
    });

    // Fetch competition options
    fetchCompetitionOptions().then((options) => {
      setCompetitionOptions(options);
    }).catch((err) => {
      console.error("Error fetching competition options:", err);
    });
  }, []);

  // Update useEffect for outside click to handle all dropdowns
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        challengesDropdownRef.current && !challengesDropdownRef.current.contains(event.target as Node)
      ) {
        setChallengesDropdownOpen(false);
      }
      if (
        investmentDropdownRef.current && !investmentDropdownRef.current.contains(event.target as Node)
      ) {
        setInvestmentDropdownOpen(false);
      }
      if (
        competitionDropdownRef.current && !competitionDropdownRef.current.contains(event.target as Node)
      ) {
        setCompetitionDropdownOpen(false);
      }
      if (
        educationDropdownRef.current && !educationDropdownRef.current.contains(event.target as Node)
      ) {
        setEducationDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  console.log('URL', process.env.NEXT_PUBLIC_SUPABASE_URL)
  console.log('KEY', process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.slice(0,8)+'...')

  // Calculate eligible users
  const totalUsers = 10000;
  const numEducation = selectedModules.length;
  const numChallenges = selectedChallenges.length;
  let competitionSubtract = 0;
  if (selectedCompetitionRanking === 'top_50') competitionSubtract = 2832;
  else if (selectedCompetitionRanking === 'top_25') competitionSubtract = 3721;
  else if (selectedCompetitionRanking === 'top_10') competitionSubtract = 4783;
  const eligibleUsers = Math.max(
    totalUsers - (numEducation * 1000) - (numChallenges * 2000) - competitionSubtract,
    0
  );

  // Handle saving job description to Supabase
  const handleSaveJobDescription = async () => {
    if (!jobDescription || jobDescription.trim() === '') {
      alert('Please enter a job description first');
      return;
    }
    
    setIsSaving(true);
    try {
      const savedJob = await saveJobDescription(jobDescription);
      if (savedJob) {
        setJobId(savedJob.id);
        alert('Job description saved successfully!');
      } else {
        alert('Failed to save job description');
      }
    } catch (error) {
      console.error('Error saving job description:', error);
      alert('An error occurred while saving the job description');
    } finally {
      setIsSaving(false);
    }
  };

  // Handle AI suggestions - now opens the chat window
  const handleAiSuggestions = () => {
    console.log('AI suggestions button clicked');
    if (!jobDescription || jobDescription.trim() === '') {
      alert('Please enter a job description first');
      return;
    }
    
    console.log('Setting isProcessing to true and isAIChatOpen to true');
    setIsProcessing(false); // Try setting this to false to see if it helps
    setIsAIChatOpen(true);
  };
  
  // Handle selecting a module from AI suggestions
  const handleSelectModule = (id: string) => {
    if (!selectedModules.includes(id)) {
      setSelectedModules([...selectedModules, id]);
    }
  };
  
  // Handle selecting a challenge from AI suggestions
  const handleSelectChallenge = (id: string) => {
    if (!selectedChallenges.includes(id)) {
      setSelectedChallenges([...selectedChallenges, id]);
    }
  };
  
  // Handle closing the AI chat window
  const handleCloseAIChat = () => {
    console.log('Closing AI chat, setting isAIChatOpen to false and isProcessing to false');
    setIsAIChatOpen(false);
    setIsProcessing(false);
  };

  const handlePreviewJobPost = () => {
    const queryParams = new URLSearchParams({
      jobTitle,
      companyName,
      jobType,
      location,
      workFormat,
      aboutCompany,
      jobDescription,
      tasks,
      minQualifications,
      niceToHaves,
      salaryBenefits,
      additionalInfo,
      educationModules: JSON.stringify(
        educationModules.filter(mod => selectedModules.includes(mod.id))
      ),
      challenges: JSON.stringify(
        challengeOptions.filter(opt => selectedChallenges.includes(opt.id))
      ),
      competitionRanking: selectedCompetitionRanking || '',
      investmentThesisRequired: investmentThesisRequirement !== null ? String(investmentThesisRequirement) : '',
      resumeRequirement,
      coverLetterRequirement,
      portfolioRequirement,
      otherRequirement,
      otherText,
    });
            window.open(`/recruit/job-preview?${queryParams.toString()}`, '_blank');
  };

  // Handle posting the complete job
  const handlePostJob = async () => {
    if (!jobTitle || !companyName) {
      alert('Please fill in the job title and company name');
      return;
    }

    setIsPostingJob(true);
    try {
      console.log('🚀 Posting job with data:', {
        jobTitle,
        companyName,
        selectedModules,
        selectedChallenges,
        selectedModulesType: typeof selectedModules,
        selectedChallengesType: typeof selectedChallenges,
        selectedModulesLength: selectedModules.length,
        selectedChallengesLength: selectedChallenges.length
      });

      const jobData = {
        jobTitle,
        companyName,
        jobType,
        location,
        workFormat,
        aboutCompany,
        jobDescription,
        tasks,
        minQualifications,
        niceToHaves,
        salaryBenefits,
        additionalInfo,
        resumeRequirement,
        coverLetterRequirement,
        portfolioRequirement,
        otherRequirement,
        otherText,
        selectedEducationModules: selectedModules,
        selectedChallenges,
        selectedCompetitions,
        selectedCompetitionRanking,
        investmentThesisRequired: investmentThesisRequirement,
        eligibleUsersCount: eligibleUsers
      };

      console.log('📤 Final job data being sent:', {
        selectedEducationModules: jobData.selectedEducationModules,
        selectedChallenges: jobData.selectedChallenges
      });

      const result = await postCompleteJob(jobData);
      
      if (result.success) {
        alert('Job posted successfully!');
        // Optionally redirect to job preview or dashboard
        window.location.href = '/recruit';
      } else {
        alert('Failed to post job. Please try again.');
      }
    } catch (error) {
      console.error('Error posting job:', error);
      alert('An error occurred while posting the job. Please try again.');
    } finally {
      setIsPostingJob(false);
    }
  };

  return (
    <div className="min-h-screen bg-animated-gradient flex flex-col items-center py-10">
      <div className="w-full max-w-3xl space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-1">Post a Job</h1>
          <p className="text-lg text-gray-500 mb-6">Find the perfect candidates with targeted requirements</p>
        </div>
        {/* Job Details */}
        <div className="bg-white rounded-2xl p-6 shadow-sm mb-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Job Details</h2>
            <div className="flex gap-2">
              <button
                className="px-3 py-2 rounded-xl bg-gray-500 text-white font-semibold shadow-sm hover:bg-gray-600 text-xs"
                onClick={async () => {
                  const result = await debugCurrentUserProfile();
                  console.log('Manual debug result:', result);
                  alert(`Debug Info:\nUser Type: ${result.profile?.user_type || 'Not found'}\nEmail: ${result.user?.email || 'Not found'}\nProfile Exists: ${!!result.profile}`);
                }}
              >
                Debug Profile
              </button>
              <button
                className={`px-3 py-2 rounded-xl bg-blue-500 text-white font-semibold shadow-sm hover:bg-blue-600 text-xs flex items-center ${isSaving ? 'opacity-70 cursor-not-allowed' : ''}`}
                onClick={handleSaveJobDescription}
                disabled={isSaving}
              >
                <Save className="h-4 w-4 mr-1" />
                {isSaving ? 'Saving...' : 'Save Description'}
              </button>
            </div>
          </div>
          
          {/* Company and Job Title inputs */}
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label htmlFor="companyName" className="block text-sm font-medium text-gray-700 mb-1">
                Company Name
              </label>
              <input
                type="text"
                id="companyName"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="my-black-input w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500"
                placeholder="Enter company name"
              />
            </div>
            <div>
              <label htmlFor="jobTitle" className="block text-sm font-medium text-gray-700 mb-1">
                Job Title
              </label>
              <input
                type="text"
                id="jobTitle"
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                className="my-black-input w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500"
                placeholder="Enter job title"
              />
            </div>
          </div>
          
          {/* Job Type, Location, and Work Format - All in one row */}
          <div className="grid grid-cols-11 gap-4 mb-4 items-end justify-between">
            {/* Job Type - 3 columns */}
            <div className="col-span-3">
              <label htmlFor="jobType" className="block text-sm font-medium text-gray-700 mb-1">
                Job Type
              </label>
              <select
                id="jobType"
                value={jobType}
                onChange={(e) => setJobType(e.target.value)}
                className="my-black-input w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                <option value="full-time">Full-time</option>
                <option value="part-time">Part-time</option>
                <option value="internship">Internship</option>
                <option value="contract">Contract</option>
                <option value="temporary">Temporary</option>
              </select>
            </div>

            {/* Work Format - 5 columns */}
            <div className="col-span-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Work Format
              </label>
              <div className="flex gap-2">
                {['on-site', 'hybrid', 'remote'].map(format => (
                  <label 
                    key={format} 
                    className={`flex items-center justify-center px-3 py-2 rounded-lg border cursor-pointer transition-all text-sm ${
                      workFormat === format 
                        ? 'bg-blue-50 border-blue-400 text-blue-700 font-medium' 
                        : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <input
                      type="radio"
                      name="workFormat"
                      value={format}
                      checked={workFormat === format}
                      onChange={() => setWorkFormat(format)}
                      className="hidden"
                    />
                    <span className="capitalize text-xs">{format}</span>
                  </label>
                ))}
              </div>
            </div>
                        
            {/* Location - 4 columns */}
            <div className="col-span-4">
              <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-1">
                Location
              </label>
              <input
                type="text"
                id="location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="my-black-input w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500"
                placeholder="Enter city, state, or region"
              />
            </div>
          </div>
          
          {/* Multi-section Quill editors */}
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">About our Company</label>
              <ReactQuill
                theme="snow"
                value={aboutCompany}
                onChange={setAboutCompany}
                placeholder="Tell candidates about your company..."
                className="bg-[#fdfdfd] rounded-xl"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Job Description</label>
              <ReactQuill
                theme="snow"
                value={jobDescription}
                onChange={setJobDescription}
                placeholder="Describe the role..."
                className="bg-[#fdfdfd] rounded-xl"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Expected Tasks and Responsibilities</label>
              <ReactQuill
                theme="snow"
                value={tasks}
                onChange={setTasks}
                placeholder="List the main tasks and responsibilities..."
                className="bg-[#fdfdfd] rounded-xl"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Minimum Qualifications</label>
              <ReactQuill
                theme="snow"
                value={minQualifications}
                onChange={setMinQualifications}
                placeholder="What are the must-have qualifications?"
                className="bg-[#fdfdfd] rounded-xl"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nice to Haves</label>
              <ReactQuill
                theme="snow"
                value={niceToHaves}
                onChange={setNiceToHaves}
                placeholder="What are the nice-to-have skills or experiences?"
                className="bg-[#fdfdfd] rounded-xl"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Salary and Benefits</label>
              <ReactQuill
                theme="snow"
                value={salaryBenefits}
                onChange={setSalaryBenefits}
                placeholder="Share salary range, perks, and benefits..."
                className="bg-[#fdfdfd] rounded-xl"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Additional Information</label>
              <ReactQuill
                theme="snow"
                value={additionalInfo}
                onChange={setAdditionalInfo}
                placeholder="Anything else candidates should know?"
                className="bg-[#fdfdfd] rounded-xl"
              />
            </div>
            {/* Applicant Requirements Section */}
            <div className="bg-white rounded-2xl p-6 shadow-sm mb-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4">Applicant Requirements</h2>
              <div className="grid grid-cols-4 gap-4 font-semibold text-gray-700 mb-2">
                <div></div>
                <div className="text-center">Required</div>
                <div className="text-center">Optional</div>
                <div className="text-center">None</div>
              </div>
              {/* Resume Row */}
              <div className="grid grid-cols-4 gap-6 items-center mb-2">
                <div>Resume</div>
                {['required', 'optional', 'none'].map(option => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setResumeRequirement(option)}
                    className={`w-full py-2 rounded-lg border text-center transition-all
                      ${resumeRequirement === option ? 'bg-blue-100 border-blue-500 font-bold text-blue-700' : 'bg-gray-50 border-gray-300 text-gray-500 hover:bg-gray-100'}`}
                  >
                    {option === 'required' ? 'Required' : option === 'optional' ? 'Optional' : 'None'}
                  </button>
                ))}
              </div>
              {/* Cover Letter Row */}
              <div className="grid grid-cols-4 gap-6 items-center mb-2">
                <div>Cover Letter</div>
                {['required', 'optional', 'none'].map(option => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setCoverLetterRequirement(option)}
                    className={`w-full py-2 rounded-lg border text-center transition-all
                      ${coverLetterRequirement === option ? 'bg-blue-100 border-blue-500 font-bold text-blue-700' : 'bg-gray-50 border-gray-300 text-gray-500 hover:bg-gray-100'}`}
                  >
                    {option === 'required' ? 'Required' : option === 'optional' ? 'Optional' : 'None'}
                  </button>
                ))}
              </div>
              {/* Portfolio/Website Row */}
              <div className="grid grid-cols-4 gap-6 items-center mb-2">
                <div>Portfolio/Website</div>
                {['required', 'optional', 'none'].map(option => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setPortfolioRequirement(option)}
                    className={`w-full py-2 rounded-lg border text-center transition-all
                      ${portfolioRequirement === option ? 'bg-blue-100 border-blue-500 font-bold text-blue-700' : 'bg-gray-50 border-gray-300 text-gray-500 hover:bg-gray-100'}`}
                  >
                    {option === 'required' ? 'Required' : option === 'optional' ? 'Optional' : 'None'}
                  </button>
                ))}
              </div>
              {/* Something else? Row with text input and boxes */}
              <div className="grid grid-cols-4 gap-6 items-center mb-2">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={otherText}
                    onChange={e => setOtherText(e.target.value)}
                    placeholder="Something else?"
                    className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200 bg-gray-50 placeholder-gray-400 w-full"
                  />
                </div>
                {['required', 'optional', 'none'].map(option => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setOtherRequirement(option)}
                    className={`w-full py-2 rounded-lg border text-center transition-all
                      ${otherRequirement === option ? 'bg-blue-100 border-blue-500 font-bold text-blue-700' : 'bg-gray-50 border-gray-300 text-gray-500 hover:bg-gray-100'}`}
                  >
                    {option === 'required' ? 'Required' : option === 'optional' ? 'Optional' : 'None'}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Platform Requirements */}
        <div className="bg-white rounded-2xl p-6 shadow-sm mb-2">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-lg font-semibold text-gray-900">Platform Requirements</h2>
            <button
              className={`px-3 py-2 rounded-xl bg-purple-500 text-white font-semibold shadow-sm hover:bg-purple-600 text-xs flex items-center ${isProcessing ? 'opacity-70 cursor-not-allowed' : ''}`}
              onClick={handleAiSuggestions}
              disabled={isProcessing}
            >
              <MessageSquare className="h-4 w-4 mr-1" />
              {isProcessing ? 'Processing...' : 'Get AI Suggestions'}
            </button>
          </div>
          <p className="text-xs text-gray-500 mb-4">
            Select requirements yourself or get AI-suggested recommendations based on your job description.
          </p>
          <div className="space-y-6">
            <div>
              <div className="font-medium text-gray-800 mb-1">Education Modules</div>
              <div className="text-sm text-gray-500 mb-2">Required completed learning modules</div>
              <div className="relative" ref={educationDropdownRef}>
                <button
                  type="button"
                  className="w-full flex items-center justify-between rounded-xl bg-gray-50 border border-gray-200 px-4 py-3 text-base text-gray-500 font-medium hover:bg-purple-50"
                  onClick={() => setEducationDropdownOpen((open) => !open)}
                >
                  Add education requirement
                  <ChevronDown className="h-5 w-5 ml-2" />
                </button>
                {educationDropdownOpen && (
                  <div className="absolute z-10 mt-2 w-full bg-white border border-gray-200 rounded-xl shadow-lg max-h-60 overflow-auto">
                    {educationModules.map((module, idx) => {
                      const isSelected = selectedModules.includes(module.id);
                      const isLast = idx === educationModules.length - 1;
                      return (
                        <div
                          key={module.id}
                          className={`group flex items-center justify-between w-full px-4 py-2 hover:bg-purple-50 ${
                            isSelected ? "bg-purple-100 font-semibold" : ""
                          } ${!isLast ? 'border-b border-gray-200' : ''}`}
                        >
                          <button
                            className="text-left text-gray-500 flex-1"
                            onClick={() => {
                              if (isSelected) {
                                setSelectedModules(selectedModules.filter(id => id !== module.id));
                              } else {
                                setSelectedModules([...selectedModules, module.id]);
                              }
                              setEducationDropdownOpen(false);
                            }}
                          >
                            {module.label}
                          </button>
                          <button
                            className="ml-2 px-3 py-1 bg-purple-500 text-white rounded-lg font-medium shadow-sm hover:bg-purple-600 opacity-0 group-hover:opacity-100 transition-opacity"
                            tabIndex={-1}
                          >
                            Preview
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
              
              {/* Selected education modules stack */}
              {selectedModules.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {selectedModules.map(id => {
                    const label = educationModules.find(mod => mod.id === id)?.label || id;
                    return (
                      <span
                        key={id}
                        className="flex items-center bg-purple-100 text-purple-800 rounded-lg px-3 py-1 text-sm font-medium"
                      >
                        {label}
                        <button
                          className="ml-2 text-purple-500 hover:text-purple-700 focus:outline-none"
                          onClick={() => setSelectedModules(selectedModules.filter(mid => mid !== id))}
                          aria-label={`Remove ${label}`}
                        >
                          ×
                        </button>
                      </span>
                    );
                  })}
                </div>
              )}
            </div>
            <div>
              <div className="font-medium text-gray-800 mb-1">Completed Challenges</div>
              <div className="text-sm text-gray-500 mb-2">Required skill challenges</div>
              <div className="relative" ref={challengesDropdownRef}>
                <button
                  type="button"
                  className="w-full flex items-center justify-between rounded-xl bg-gray-50 border border-gray-200 px-4 py-3 text-base text-gray-500 font-medium hover:bg-purple-50"
                  onClick={() => setChallengesDropdownOpen((open) => !open)}
                >
                  Add challenge requirement
                  <ChevronDown className="h-5 w-5 ml-2" />
                </button>
                {challengesDropdownOpen && (
                  <div className="absolute z-10 mt-2 w-full bg-white border border-gray-200 rounded-xl shadow-lg max-h-60 overflow-auto">
                    {challengeOptions.map((opt, idx) => {
                      const isSelected = selectedChallenges.includes(opt.id);
                      const isLast = idx === challengeOptions.length - 1;
                      return (
                        <div
                          key={opt.id}
                          className={`group flex items-center justify-between w-full px-4 py-2 hover:bg-purple-50 ${
                            isSelected ? "bg-purple-100 font-semibold" : ""
                          } ${!isLast ? 'border-b border-gray-200' : ''}`}
                        >
                          <button
                            className="text-left text-gray-500 flex-1"
                            onClick={() => {
                              if (isSelected) {
                                setSelectedChallenges(selectedChallenges.filter(id => id !== opt.id));
                              } else {
                                setSelectedChallenges([...selectedChallenges, opt.id]);
                              }
                              setChallengesDropdownOpen(false);
                            }}
                          >
                            {opt.label}
                          </button>
                          <button
                            className="ml-2 px-3 py-1 bg-purple-500 text-white rounded-lg font-medium shadow-sm hover:bg-purple-600 opacity-0 group-hover:opacity-100 transition-opacity"
                            tabIndex={-1}
                          >
                            Preview
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
            {/* Selected challenges stack */}
            {selectedChallenges.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {selectedChallenges.map(id => {
                  const label = challengeOptions.find(opt => opt.id === id)?.label || id;
                  return (
                    <span
                      key={id}
                      className="flex items-center bg-purple-100 text-purple-800 rounded-lg px-3 py-1 text-sm font-medium"
                    >
                      {label}
                      <button
                        className="ml-2 text-purple-500 hover:text-purple-700 focus:outline-none"
                        onClick={() => setSelectedChallenges(selectedChallenges.filter(cid => cid !== id))}
                        aria-label={`Remove ${label}`}
                      >
                        ×
                      </button>
                    </span>
                  );
                })}
              </div>
            )}
            <div>
              <div className="font-medium text-gray-800 mb-1">Competition Performance</div>
              <div className="text-sm text-gray-500 mb-2">Required competition rankings</div>
              <div className="relative" ref={competitionDropdownRef}>
                <button
                  type="button"
                  className="w-full flex items-center justify-between rounded-xl bg-gray-50 border border-gray-200 px-4 py-3 text-base text-gray-500 font-medium hover:bg-purple-50"
                  onClick={() => setCompetitionDropdownOpen((open) => !open)}
                >
                  Add competition requirement
                  <ChevronDown className="h-5 w-5" />
                </button>
                {competitionDropdownOpen && (
                  <div className="absolute z-10 mt-2 w-full bg-white border border-gray-200 rounded-xl shadow-lg max-h-60 overflow-auto">
                    {competitionRankingOptions.map((opt, idx) => {
                      const isSelected = selectedCompetitionRanking === opt.id;
                      const isLast = idx === competitionRankingOptions.length - 1;
                      return (
                        <div
                          key={opt.id}
                          className={`group flex items-center justify-between w-full px-4 py-2 hover:bg-purple-50 ${
                            isSelected ? "bg-purple-100 font-semibold" : ""
                          } ${!isLast ? 'border-b border-gray-200' : ''}`}
                        >
                          <button
                            className="text-left text-gray-500 flex-1"
                            onClick={() => {
                              setSelectedCompetitionRanking(opt.id);
                              setCompetitionDropdownOpen(false);
                            }}
                          >
                            {opt.label}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
              {/* Selected competition ranking tag */}
              {selectedCompetitionRanking && (
                <div className="flex flex-wrap gap-2 mt-2">
                  <span
                    className="flex items-center bg-purple-100 text-purple-800 rounded-lg px-3 py-1 text-sm font-medium"
                  >
                    {competitionRankingOptions.find(opt => opt.id === selectedCompetitionRanking)?.label || selectedCompetitionRanking}
                    <button
                      className="ml-2 text-purple-500 hover:text-purple-700 focus:outline-none"
                      onClick={() => setSelectedCompetitionRanking(null)}
                      aria-label="Remove competition ranking"
                    >
                      ×
                    </button>
                  </span>
                </div>
              )}
            </div>
            <div>
              <div className="font-medium text-gray-800 mb-1">Investment Thesis Requirement</div>
              <div className="text-sm text-gray-500 mb-2">Required investment thesis</div>
              <div className="relative" ref={investmentDropdownRef}>
                <button
                  type="button"
                  className="w-full flex items-center justify-between rounded-xl bg-gray-50 border border-gray-200 px-4 py-3 text-base text-gray-500 font-medium hover:bg-purple-50"
                  onClick={() => setInvestmentDropdownOpen((open) => !open)}
                >
                  Add investment thesis requirement
                  <ChevronDown className="h-5 w-5 ml-2" />
                </button>
                {investmentDropdownOpen && (
                  <div className="absolute z-10 mt-2 w-full bg-white border border-gray-200 rounded-xl shadow-lg max-h-60 overflow-auto">
                    <div className="flex items-center justify-between w-full px-4 py-2 hover:bg-purple-50">
                      <button
                        className="text-left text-gray-500 flex-1"
                        onClick={() => {
                          setInvestmentThesisRequirement(true);
                          setInvestmentDropdownOpen(false);
                        }}
                      >
                        Yes
                      </button>
                    </div>
                    <div className="flex items-center justify-between w-full px-4 py-2 hover:bg-purple-50">
                      <button
                        className="text-left text-gray-500 flex-1"
                        onClick={() => {
                          setInvestmentThesisRequirement(false);
                          setInvestmentDropdownOpen(false);
                        }}
                      >
                        No
                      </button>
                    </div>
                  </div>
                )}
              </div>
              {/* Show selected investment thesis requirement as a tag below the dropdown */}
              <div className="flex flex-wrap gap-2 mt-2">
                {investmentThesisRequirement !== null && (
                  <span
                    className="flex items-center bg-purple-100 text-purple-800 rounded-lg px-3 py-1 text-sm font-medium"
                  >
                    Investment thesis required: {investmentThesisRequirement ? 'Yes' : 'No'}
                    <button
                      className="ml-2 text-purple-500 hover:text-purple-700 focus:outline-none"
                      onClick={() => setInvestmentThesisRequirement(null)}
                      aria-label="Remove investment thesis requirement"
                    >
                      ×
                    </button>
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Show eligible users section under investment thesis requirement */}
        <div className="bg-white rounded-2xl p-4 shadow-sm mb-2">
          <span className="text-base font-semibold text-gray-800">
            {eligibleUsers.toLocaleString()}/10,000 users meet your requirements
          </span>
          <div className="text-[11px] text-gray-500 mt-1">
            If this is too low, maybe expand the parameters. We also send each job posting to all users as a signal to complete certain tasks to become eligible for the job, so expect this number to increase quickly!
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 mt-6">
          <button 
            className={`flex-1 py-3 rounded-xl bg-purple-400 hover:bg-purple-500 text-white font-semibold text-lg shadow-sm ${isPostingJob ? 'opacity-70 cursor-not-allowed' : ''}`}
            onClick={handlePostJob}
            disabled={isPostingJob}
          >
            {isPostingJob ? 'Posting Job...' : 'Post Job'}
          </button>
          <button
            className="flex-1 py-3 rounded-xl bg-white border border-gray-200 text-gray-700 font-semibold text-lg shadow-sm"
            onClick={handlePreviewJobPost}
          >
            Preview Job Post
          </button>
        </div>
        
        {/* AI Suggestions Chat Component */}
        <AISuggestionsChat
          isOpen={isAIChatOpen}
          onClose={handleCloseAIChat}
          isProcessing={isProcessing}
          jobDescription={jobDescription}
          educationModules={educationModules}
          challengeOptions={challengeOptions}
          onSelectModule={handleSelectModule}
          onSelectChallenge={handleSelectChallenge}
          onSelectInvestmentThesis={setInvestmentThesisRequirement}
          onSelectCompetitionRanking={setSelectedCompetitionRanking}
        />
      </div>
    </div>
  );
}