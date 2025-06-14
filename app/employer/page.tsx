"use client";
import { useState, useEffect, useRef } from "react";
import { Plus, ChevronDown } from "lucide-react";
import { fetchChallengeOptions } from "@/utils/supabase"; // adjust path as needed
import dynamic from 'next/dynamic';
import 'react-quill-new/dist/quill.snow.css';
import '@/app/globals.css';

const ReactQuill = dynamic(() => import('react-quill-new'), { ssr: false });

export default function PostJobPage() {
  console.log("Employer page loaded"); // Top-level log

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

  // Add new state variables for each dropdown
  const [challengesDropdownOpen, setChallengesDropdownOpen] = useState(false);
  const [investmentDropdownOpen, setInvestmentDropdownOpen] = useState(false);
  const [competitionDropdownOpen, setCompetitionDropdownOpen] = useState(false);

  // Update dropdown refs if needed (optional, for outside click handling)
  const challengesDropdownRef = useRef<HTMLDivElement>(null);
  const investmentDropdownRef = useRef<HTMLDivElement>(null);
  const competitionDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    console.log("useEffect running");
    fetchChallengeOptions().then((options) => {
      console.log("Challenge options fetched:", options);
      setChallengeOptions(options);
      setLoading(false);
    }).catch((err) => {
      console.error("Error fetching challenge options:", err);
      setLoading(false);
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
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  console.log('URL', process.env.NEXT_PUBLIC_SUPABASE_URL)
console.log('KEY', process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.slice(0,8)+'...')

  return (
    <div className="min-h-screen flex flex-col items-center py-10">
      <div className="w-full max-w-2xl space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-1">Post a Job</h1>
          <p className="text-lg text-gray-500 mb-6">Find the perfect candidates with targeted requirements</p>
        </div>
        {/* Job Details */}
        <div className="bg-white rounded-2xl p-6 shadow-sm mb-2">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Job Details</h2>
          <p className="text-sm text-gray-500 mb-4">Paste your job description here.</p>
          <ReactQuill
            theme="snow"
            value={jobDescription}
            onChange={setJobDescription}
            placeholder="Paste your job description here..."
            className="bg-[#fdfdfd] rounded-xl"
          />
        </div>

        {/* Platform Requirements */}
        <div className="bg-white rounded-2xl p-6 shadow-sm mb-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Platform Requirements</h2>
            <button
              className="px-4 py-2 rounded-xl bg-purple-500 text-white font-medium shadow-sm hover:bg-purple-600 text-base"
              // onClick={() => ...} // Add AI autofill logic later
            >
              Autofill with AI
            </button>
          </div>
          <p className="text-xs text-gray-500 mb-4">
            Select requirements yourself or get suggested recommendations based on your job description.
          </p>
          <div className="space-y-6">
            <div>
              <div className="font-medium text-gray-800 mb-1">Education Modules</div>
              <div className="text-sm text-gray-500 mb-2">Required completed learning modules</div>
              <button className="w-full flex items-center justify-between rounded-xl bg-gray-50 border border-gray-200 px-4 py-3 text-base text-gray-500 font-medium hover:bg-purple-50">
                Add education requirement
                <ChevronDown className="h-5 w-5" />
              </button>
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
                    {challengeOptions.map(opt => {
                      const isSelected = selectedChallenges.includes(opt.id);
                      return (
                        <div
                          key={opt.id}
                          className={`group flex items-center justify-between w-full px-4 py-2 hover:bg-purple-50 ${
                            isSelected ? "bg-purple-100 font-semibold" : ""
                          }`}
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
                            // onClick={() => ...} // Add preview logic later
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
                    {/* ...competition options... */}
                  </div>
                )}
              </div>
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

        {/* Action Buttons */}
        <div className="flex gap-4 mt-6">
          <button className="flex-1 py-3 rounded-xl bg-purple-400 hover:bg-purple-500 text-white font-semibold text-lg shadow-sm">Post Job</button>
          <button className="flex-1 py-3 rounded-xl bg-white border border-gray-200 text-gray-700 font-semibold text-lg shadow-sm">Save as Draft</button>
        </div>
      </div>
    </div>
  );
} 