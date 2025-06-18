import React from 'react';

const applicants = [
  {
    name: 'Alex Johnson',
    email: 'alex.johnson@email.com',
    school: 'Stanford University',
    gradYear: 2025,
    recentRole: 'Finance Intern',
    compLevel: '13',
    resumeScore: 92,
    competition: '89th percentile',
    status: 'messaged',
    messageDate: '2024-06-01',
  },
  {
    name: 'Maria Chen',
    email: 'maria.chen@email.com',
    school: 'MIT',
    gradYear: 2024,
    recentRole: 'Equity Research Analyst',
    compLevel: '12',
    resumeScore: 88,
    competition: '93rd percentile',
    status: 'messaged',
    messageDate: '2024-05-31',
  },
  {
    name: 'David Kim',
    email: 'david.kim@email.com',
    school: 'UC Berkeley',
    gradYear: 2026,
    recentRole: 'Student',
    compLevel: '17',
    resumeScore: 75,
    competition: '67th percentile',
    status: 'none',
    messageDate: null,
  },
  {
    name: 'Priya Patel',
    email: 'priya.patel@email.com',
    school: 'University of Chicago',
    gradYear: 2025,
    recentRole: 'Consulting Intern',
    compLevel: '6',
    resumeScore: 81,
    competition: '72nd percentile',
    status: 'declined',
    messageDate: null,
  },
  {
    name: 'Ethan Lee',
    email: 'ethan.lee@email.com',
    school: 'Harvard University',
    gradYear: 2023,
    recentRole: 'Business Analyst',
    compLevel: '22',
    resumeScore: 95,
    competition: '98th percentile',
    status: 'messaged',
    messageDate: '2024-05-29',
  },
];

const statusOrder = { none: 0, messaged: 1, declined: 2 };
const sortedApplicants = [...applicants].sort((a, b) => {
  const aStatus = statusOrder[a.status as keyof typeof statusOrder] ?? 3;
  const bStatus = statusOrder[b.status as keyof typeof statusOrder] ?? 3;
  if (aStatus !== bStatus) return aStatus - bStatus;
  return b.resumeScore - a.resumeScore;
});

function formatDate(dateStr: string | null) {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

export default function ApplicantsPage() {
  return (
    <div className="bg-blue-50 min-h-screen py-10 px-2 sm:px-6">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-3xl font-bold px-2 pt-2 pb-6 text-gray-900">Potential Candidates</h1>
        <div className="flex flex-col gap-6">
          {sortedApplicants.map((applicant, idx) => {
            const isNew = applicant.status === 'none';
            return (
              <div
                key={idx}
                className={`bg-white rounded-2xl shadow-lg border p-6 flex flex-col gap-4 relative ${isNew ? 'border-4 border-yellow-400' : 'border-blue-100'}`}
              >
                {/* New Applicant Banner */}
                {isNew && (
                  <div className="absolute top-1 right-4 bg-yellow-400 border-2 border-yellow-300 text-white text-xs font-bold px-3 py-1 rounded-full shadow-sm uppercase tracking-wide z-10">
                    New Applicant
                  </div>
                )}
                {/* Top row: Info */}
                <div className="flex flex-wrap gap-x-8 gap-y-2 items-center justify-between">
                  <div className="min-w-[180px]">
                    <div className="text-xs text-gray-400 uppercase font-semibold mb-1 tracking-wide">Personal Info</div>
                    <div className="font-bold text-lg text-gray-900">{applicant.name}</div>
                    <div className="text-gray-700 text-sm">{applicant.school} &middot; {applicant.gradYear}</div>
                    <div className="text-gray-500 text-sm">{applicant.email}</div>
                  </div>
                  <div className="min-w-[160px]">
                    <div className="text-xs text-gray-400 uppercase font-semibold mb-1 tracking-wide">Most Recent Role</div>
                    <div className="font-semibold text-gray-700">{applicant.recentRole}</div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-400 uppercase font-semibold mb-1 tracking-wide">Competition Performance</div>
                    <div className={`font-semibold text-md whitespace-nowrap ${parseInt(applicant.competition) > 90 ? 'text-yellow-500' : 'text-indigo-700'}`}>{applicant.competition}</div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-400 uppercase font-semibold mb-1 tracking-wide">Comp Lvl.</div>
                    <div className="font-semibold text-lg text-purple-600 whitespace-nowrap">{applicant.compLevel}</div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-400 uppercase font-semibold mb-1 tracking-wide">Resume Match Score</div>
                    <div className={`font-semibold text-lg whitespace-nowrap ${applicant.resumeScore > 90 ? 'text-green-600' : 'text-blue-700'}`}>{applicant.resumeScore}%</div>
                  </div>
                </div>
                {/* Bottom row: Actions and Status */}
                <div className="flex flex-wrap items-center gap-4 justify-between border-t pt-4 mt-2">
                  <div className="flex items-center gap-4">
                    <span className="font-semibold text-gray-700 mr-2">Status:</span>
                    <div className="flex gap-2">
                      <div className={`px-3 py-1 rounded-lg border text-sm font-semibold ${applicant.status === 'messaged' ? 'bg-blue-50 border-blue-400 text-blue-700' : 'bg-gray-100 border-gray-300 text-gray-400'}`}>
                        Message Sent
                        {applicant.status === 'messaged' && (
                          <span className="block text-xs text-blue-500 font-normal mt-1">{formatDate(applicant.messageDate)}</span>
                        )}
                      </div>
                      <div className={`px-3 py-1 rounded-lg border text-sm font-semibold ${applicant.status === 'declined' ? 'bg-red-50 border-red-400 text-red-600' : 'bg-gray-100 border-gray-300 text-gray-400'}`}>
                        Decline
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <button
                      className={`bg-indigo-500 hover:bg-indigo-600 text-white font-semibold px-4 py-2 rounded-lg shadow-sm transition`}
                    >
                      {applicant.status === 'messaged' ? 'View Conversation' : 'Message Candidate'}
                    </button>
                    <button className="bg-blue-500 hover:bg-blue-600 text-white font-semibold px-4 py-2 rounded-lg shadow-sm transition">View Application</button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
