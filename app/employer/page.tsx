"use client";
import { useState, useEffect, useRef } from "react";
import { Plus, ChevronDown } from "lucide-react";
import { fetchChallengeOptions } from "@/utils/supabase"; // adjust path as needed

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

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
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

        {/* Quick Setup */}
        <div className="bg-white rounded-2xl p-6 shadow-sm mb-2">
          <h2 className="text-lg font-semibold text-gray-900 mb-2">Quick Setup</h2>
          <p className="text-sm text-gray-500 mb-4">Apply preset requirement levels to get started quickly</p>
          <div className="flex gap-3">
            <button className="px-4 py-2 rounded-full border border-gray-200 bg-gray-50 text-gray-700 font-medium hover:bg-purple-50">Lenient</button>
            <button className="px-4 py-2 rounded-full border border-gray-200 bg-gray-50 text-gray-700 font-medium hover:bg-purple-50">Intermediate</button>
            <button className="px-4 py-2 rounded-full border border-gray-200 bg-gray-50 text-gray-700 font-medium hover:bg-purple-50">Advanced</button>
          </div>
        </div>

        {/* Job Details */}
        <div className="bg-white rounded-2xl p-6 shadow-sm mb-2">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Job Details</h2>
          <div className="space-y-4">
            <input className="w-full rounded-xl bg-gray-50 border border-gray-200 px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-purple-400" placeholder="e.g. Investment Banking Intern" />
            <input className="w-full rounded-xl bg-gray-50 border border-gray-200 px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-purple-400" placeholder="Your company name" />
            <input className="w-full rounded-xl bg-gray-50 border border-gray-200 px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-purple-400" placeholder="e.g. New York, NY or Remote" />
            <select className="w-full rounded-xl bg-gray-50 border border-gray-200 px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-purple-400 text-gray-500">
              <option>Select job type</option>
              <option>Internship</option>
              <option>Full-time</option>
              <option>Part-time</option>
              <option>Contract</option>
            </select>
            <textarea className="w-full rounded-xl bg-gray-50 border border-gray-200 px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-purple-400 min-h-[80px]" placeholder="Describe the role, responsibilities, and what you're looking for..." />
            <button className="flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-200 bg-gray-50 text-gray-700 font-medium hover:bg-purple-50">
              <span className="text-base">AI Requirement Suggestions</span>
            </button>
          </div>
        </div>

        {/* Platform Requirements */}
        <div className="bg-white rounded-2xl p-6 shadow-sm mb-2">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Platform Requirements</h2>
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
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  className="w-full flex items-center justify-between rounded-xl bg-gray-50 border border-gray-200 px-4 py-3 text-base text-gray-500 font-medium hover:bg-purple-50"
                  onClick={() => setDropdownOpen((open) => !open)}
                >
                  Add challenge requirement
                  <ChevronDown className="h-5 w-5 ml-2" />
                </button>
                {dropdownOpen && (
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
                              setDropdownOpen(false);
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
              <button className="w-full flex items-center justify-between rounded-xl bg-gray-50 border border-gray-200 px-4 py-3 text-base text-gray-500 font-medium hover:bg-purple-50">
                Add competition requirement
                <ChevronDown className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Custom Requirements */}
        <div className="bg-white rounded-2xl p-6 shadow-sm mb-2">
          <h2 className="text-lg font-semibold text-gray-900 mb-2">Custom Requirements</h2>
          <p className="text-sm text-gray-500 mb-4">Add your own specific requirements (e.g., \"Top 50 undergrad\", \"Studying finance or economics\")</p>
          <form
            className="flex gap-2"
            onSubmit={e => {
              e.preventDefault();
              if (customReq.trim()) {
                setCustomReqs([...customReqs, customReq]);
                setCustomReq("");
              }
            }}
          >
            <input
              className="flex-1 rounded-xl bg-gray-50 border border-gray-200 px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-purple-400"
              placeholder="Enter custom requirement..."
              value={customReq}
              onChange={e => setCustomReq(e.target.value)}
            />
            <button type="submit" className="w-12 h-12 flex items-center justify-center rounded-xl bg-purple-400 hover:bg-purple-500 text-white">
              <Plus className="h-6 w-6" />
            </button>
          </form>
          {customReqs.length > 0 && (
            <ul className="mt-3 space-y-1">
              {customReqs.map((req, i) => (
                <li key={i} className="text-base text-gray-700 bg-gray-50 rounded-lg px-3 py-1.5">{req}</li>
              ))}
            </ul>
          )}
        </div>

        {/* Bonus Requirements */}
        <div className="bg-white rounded-2xl p-6 shadow-sm mb-2">
          <h2 className="text-lg font-semibold text-gray-900 mb-2">Bonus Requirements</h2>
          <p className="text-sm text-gray-500 mb-4">Optional requirements that give candidates an advantage</p>
          <label className="flex items-center gap-3 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={bonusChecked}
              onChange={e => setBonusChecked(e.target.checked)}
              className="w-5 h-5 rounded border-gray-300 focus:ring-2 focus:ring-purple-400"
            />
            <span className="text-base text-gray-700">Bonus for submitting investment theses about trades they've made</span>
          </label>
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