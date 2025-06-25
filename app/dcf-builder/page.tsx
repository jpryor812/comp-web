// app/dcf-builder/page.tsx
'use client';

import { useState } from 'react';

export default function DCFBuilderPage() {
  const [tab, setTab] = useState<'video' | 'sheet'>('video');

  return (
    <div className="max-w-4xl mx-auto py-10 px-4">
      <h1 className="text-3xl font-bold mb-6">DCF Builder</h1>
      <div className="flex border-b mb-6">
        <button
          className={`px-4 py-2 font-semibold ${tab === 'video' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500'}`}
          onClick={() => setTab('video')}
        >
          Intro Video
        </button>
        <button
          className={`ml-4 px-4 py-2 font-semibold ${tab === 'sheet' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500'}`}
          onClick={() => setTab('sheet')}
        >
          Spreadsheet
        </button>
      </div>
      <div>
        {tab === 'video' && (
          <div>
            {/* Replace with your actual video embed */}
            <iframe
              width="100%"
              height="400"
              src="https://www.youtube.com/embed/YOUR_VIDEO_ID"
              title="Intro Video"
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        )}
        {tab === 'sheet' && (
          <div>
            {/* Replace with your actual Google Sheet embed link */}
            <iframe
              src="https://docs.google.com/spreadsheets/d/e/YOUR_EMBED_LINK/pubhtml?widget=true&amp;headers=false"
              width="100%"
              height="600"
              frameBorder="0"
              title="DCF Spreadsheet"
            />
          </div>
        )}
      </div>
    </div>
  );
}