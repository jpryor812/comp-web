import { motion } from 'framer-motion';
import { X, Share2 } from 'lucide-react';
import { useState } from 'react';

export default function JobPostPreview({
  jobTitle = '',
  companyName = '',
  jobDescription = '',
  educationModules = [],
  challenges = [],
  userMetRequirements = [],
  onClose,
}: {
  jobTitle: string;
  companyName: string;
  jobDescription: string;
  educationModules: { id: string, label: string }[];
  challenges: { id: string, label: string }[];
  userMetRequirements: string[];
  onClose: () => void;
}) {
  const [shared, setShared] = useState(false);
  // Confetti would be triggered here on mount

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setShared(true);
    setTimeout(() => setShared(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-br from-purple-600 via-pink-400 to-blue-400 bg-opacity-90">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="relative w-full max-w-lg h-[90vh] overflow-y-auto rounded-3xl shadow-2xl bg-white/90 backdrop-blur-xl border-4 border-purple-300 flex flex-col"
      >
        {/* Close Button */}
        <button
          className="absolute top-4 right-4 text-gray-400 hover:text-pink-500 text-3xl z-10"
          onClick={onClose}
          aria-label="Close Preview"
        >
          <X className="w-8 h-8" />
        </button>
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
          className="text-center text-3xl md:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 via-pink-500 to-blue-500 py-8 select-none"
        >
          🚀 Your Dream Job Awaits!
        </motion.div>
        {/* Job Title & Company */}
        <div className="text-center mb-2">
          <span className="text-2xl font-bold text-purple-700 drop-shadow-sm">{jobTitle || 'Job Title'}</span>
          <span className="block text-lg font-semibold text-blue-600 mt-1">@ {companyName || 'Company Name'}</span>
        </div>
        {/* Job Description */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="prose prose-lg mx-auto mb-6 text-gray-800 bg-white/70 rounded-xl p-4 shadow"
          dangerouslySetInnerHTML={{ __html: jobDescription || '<em>No description provided.</em>' }}
        />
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
            {educationModules.length > 0 ? educationModules.map(mod => (
              <motion.li
                key={mod.id}
                initial={{ x: -20, opacity: 0 }}
                whileInView={{ x: 0, opacity: 1 }}
                transition={{ type: 'spring', bounce: 0.5 }}
                className={`rounded-xl px-4 py-2 text-base font-semibold flex items-center gap-2 shadow-sm ${userMetRequirements.includes(mod.id) ? 'bg-green-200 text-green-900 border-2 border-green-400 animate-pulse' : 'bg-purple-100 text-purple-800'}`}
              >
                {userMetRequirements.includes(mod.id) ? '✅' : '📖'} {mod.label}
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
            {challenges.length > 0 ? challenges.map(chal => (
              <motion.li
                key={chal.id}
                initial={{ x: 20, opacity: 0 }}
                whileInView={{ x: 0, opacity: 1 }}
                transition={{ type: 'spring', bounce: 0.5 }}
                className={`rounded-xl px-4 py-2 text-base font-semibold flex items-center gap-2 shadow-sm ${userMetRequirements.includes(chal.id) ? 'bg-green-200 text-green-900 border-2 border-green-400 animate-pulse' : 'bg-blue-100 text-blue-800'}`}
              >
                {userMetRequirements.includes(chal.id) ? '🎉' : '🏆'} {chal.label}
              </motion.li>
            )) : <li className="text-gray-400">No challenges required</li>}
          </ul>
        </motion.div>
        {/* Confetti would be triggered here on mount! */}
      </motion.div>
    </div>
  );
} 