// app/dcf-builder/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { supabase, getCurrentUser, getValidSession, handleAuthError } from '@/utils/supabase';
import DCFSummaryTable from '@/components/DCFSummaryTable';
import ExcelImportModal from '@/components/ExcelImportModal';

interface DCFSubmission {
  id: string;
  company_name: string;
  original_filename: string;
  file_size: number;
  created_at: string;
  downloadUrl?: string;
}

export default function DCFBuilderPage() {
  const [tab, setTab] = useState<'video' | 'sheet' | 'upload' | 'summary'>('video');
  const [user, setUser] = useState<any>(null);
  const [submissions, setSubmissions] = useState<DCFSubmission[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<string>('');
  const [companyName, setCompanyName] = useState('');
  const [showImportModal, setShowImportModal] = useState(false);
  const [dcfSummaryRef, setDcfSummaryRef] = useState<any>(null);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    const { user } = await getCurrentUser();
    setUser(user);
    if (user) {
      loadSubmissions();
    }
  };

  const loadSubmissions = async () => {
    try {
      const { session, error: sessionError } = await getValidSession();
      
      if (sessionError || !session) {
        console.log('Your session has expired. Please log in again.');
        await handleAuthError(sessionError);
        return;
      }

      const response = await fetch('/api/dcf-spreadsheets/submissions', {
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
        },
      });
      
      const data = await response.json();
      if (response.ok && data.submissions) {
        setSubmissions(data.submissions);
      } else if (response.status === 401) {
        await handleAuthError('Authentication failed');
      }
    } catch (error) {
      console.error('Error loading submissions:', error);
    }
  };

  const downloadTemplate = async () => {
    try {
      const response = await fetch('/api/dcf-spreadsheets/download-template');
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'DCF_Template.xlsx';
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      } else {
        setUploadStatus('Failed to download template');
      }
    } catch (error) {
      console.error('Download error:', error);
      setUploadStatus('Error downloading template');
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !user) return;

    setUploading(true);
    setUploadStatus('Uploading...');

    try {
      const { session, error: sessionError } = await getValidSession();
      
      if (sessionError || !session) {
        setUploadStatus('Please log in to upload files');
        await handleAuthError(sessionError);
        setUploading(false);
        return;
      }

      const formData = new FormData();
      formData.append('file', file);
      formData.append('companyName', companyName);

      const response = await fetch('/api/dcf-spreadsheets/upload', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
        },
        body: formData,
      });

      const result = await response.json();

      if (result.success) {
        setUploadStatus('Successfully uploaded!');
        setCompanyName('');
        loadSubmissions(); // Reload submissions
        // Reset file input
        event.target.value = '';
      } else if (response.status === 401) {
        setUploadStatus('Authentication failed. Please log in again.');
        await handleAuthError('Authentication failed');
      } else {
        setUploadStatus(result.error || 'Upload failed');
      }
    } catch (error) {
      console.error('Upload error:', error);
      setUploadStatus('Error uploading file');
    } finally {
      setUploading(false);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleImportFromExcel = (dcfData: any) => {
    if (dcfSummaryRef && dcfSummaryRef.importData) {
      dcfSummaryRef.importData(dcfData);
    }
  };

  return (
    <div className="max-w-6xl mx-auto py-10 px-4">
      <h1 className="text-3xl font-bold mb-6">DCF Builder</h1>
      
      {/* Tab Navigation */}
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
        <button
          className={`ml-4 px-4 py-2 font-semibold ${tab === 'upload' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500'}`}
          onClick={() => setTab('upload')}
        >
          Upload Your DCF
        </button>
        <button
          className={`ml-4 px-4 py-2 font-semibold ${tab === 'summary' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500'}`}
          onClick={() => setTab('summary')}
        >
          DCF Summary
        </button>
      </div>

      {/* Tab Content */}
      <div>
        {tab === 'video' && (
          <div>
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
            <iframe
              src="https://docs.google.com/spreadsheets/d/e/YOUR_EMBED_LINK/pubhtml?widget=true&amp;headers=false"
              width="100%"
              height="600"
              frameBorder="0"
              title="DCF Spreadsheet"
            />
          </div>
        )}

        {tab === 'upload' && (
          <div className="space-y-8">
            {/* Download Template Section */}
            <div className="bg-blue-50 p-6 rounded-lg">
              <h2 className="text-xl font-semibold mb-4">Step 1: Download Template</h2>
              <p className="text-gray-700 mb-4">
                Download our DCF template, fill it out with your analysis, and upload it back here.
              </p>
              <button
                onClick={downloadTemplate}
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-semibold"
              >
                Download DCF Template
              </button>
            </div>

            {/* Upload Section */}
            <div className="bg-gray-50 p-6 rounded-lg">
              <h2 className="text-xl font-semibold mb-4">Step 2: Upload Your Completed DCF</h2>
              
              {user ? (
                <div className="space-y-4">
                  <div>
                    <label htmlFor="company-name" className="block text-sm font-medium text-gray-700 mb-2">
                      Company Name (Optional)
                    </label>
                    <input
                      id="company-name"
                      type="text"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="e.g., Apple Inc."
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  
                  <div>
                    <label htmlFor="file-upload" className="block text-sm font-medium text-gray-700 mb-2">
                      Select Excel File (.xlsx, .xls)
                    </label>
                    <input
                      id="file-upload"
                      type="file"
                      accept=".xlsx,.xls"
                      onChange={handleFileUpload}
                      disabled={uploading}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  
                  {uploadStatus && (
                    <div className={`p-3 rounded-md ${uploadStatus.includes('Success') || uploadStatus.includes('uploaded') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {uploadStatus}
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-gray-600">Please log in to upload your DCF model.</p>
              )}
            </div>

            {/* Previous Submissions */}
            {user && submissions.length > 0 && (
              <div className="bg-white p-6 rounded-lg border">
                <h2 className="text-xl font-semibold mb-4">Your Previous Submissions</h2>
                <div className="space-y-3">
                  {submissions.map((submission) => (
                    <div key={submission.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div>
                        <div className="font-medium">{submission.company_name}</div>
                        <div className="text-sm text-gray-600">
                          {submission.original_filename} • {formatFileSize(submission.file_size)} • {formatDate(submission.created_at)}
                        </div>
                      </div>
                      {submission.downloadUrl && (
                        <a
                          href={submission.downloadUrl}
                          download={submission.original_filename}
                          className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded text-sm font-semibold"
                        >
                          Download
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {tab === 'summary' && (
          <div>
            {user ? (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h2 className="text-2xl font-bold">DCF Summary Table</h2>
                  <button
                    onClick={() => setShowImportModal(true)}
                    className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-semibold flex items-center gap-2"
                  >
                    📊 Import from Excel
                  </button>
                </div>
                
                <DCFSummaryTable
                  ref={setDcfSummaryRef}
                  userId={user.id}
                  companyName="Untitled DCF Analysis"
                  onSave={(data) => {
                    console.log('Summary saved:', data);
                    // You could add additional logic here like showing a success message
                  }}
                />
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-600">Please log in to access the DCF Summary table.</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Excel Import Modal */}
      <ExcelImportModal
        isOpen={showImportModal}
        onClose={() => setShowImportModal(false)}
        onImport={handleImportFromExcel}
        userSubmissions={submissions}
      />
    </div>
  );
}