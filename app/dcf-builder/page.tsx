// app/dcf-builder/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { supabase, getCurrentUser, getValidSession, handleAuthError, debugAuthState } from '@/utils/supabase';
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
  const [tab, setTab] = useState<'video' | 'sheet' | 'upload' | 'summary' | 'debug'>('debug');
  const [user, setUser] = useState<any>(null);
  const [submissions, setSubmissions] = useState<DCFSubmission[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<string>('');
  const [companyName, setCompanyName] = useState('');
  const [showImportModal, setShowImportModal] = useState(false);
  const [dcfSummaryRef, setDcfSummaryRef] = useState<any>(null);
  const [debugInfo, setDebugInfo] = useState<any>(null);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    console.log('🚀 DCF Builder: Starting user load...');
    
    // Debug authentication state
    const debugResult = await debugAuthState();
    setDebugInfo(debugResult);
    
    const { user } = await getCurrentUser();
    console.log('👤 DCF Builder: Current user result:', { hasUser: !!user, userId: user?.id });
    
    setUser(user);
    if (user) {
      loadSubmissions();
    } else {
      console.log('❌ DCF Builder: No user found, submissions not loaded');
    }
  };

  const testSession = async () => {
    console.log('🧪 Testing session...');
    const result = await getValidSession();
    console.log('🧪 Session test result:', result);
    setDebugInfo({ ...debugInfo, sessionTest: result });
  };

  const clearBrowserData = () => {
    console.log('🧹 Clearing browser data...');
    localStorage.clear();
    sessionStorage.clear();
    document.cookie.split(";").forEach(function(c) { 
      document.cookie = c.replace(/^ +/, "").replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/"); 
    });
    window.location.reload();
  };

  const testDCFAPIs = async () => {
    console.log('🧪 Testing DCF APIs...');
    const results: any = {};
    
    try {
      // Test debug endpoint
      const debugResponse = await fetch('/api/debug-dcf');
      results.debug_endpoint = {
        status: debugResponse.status,
        ok: debugResponse.ok,
        data: debugResponse.ok ? await debugResponse.json() : null
      };
      
      // Test with authentication if we have a session
      const { session, error: sessionError } = await getValidSession();
      
      if (session && !sessionError) {
        // Test dcf-summaries/list endpoint
        const summariesResponse = await fetch('/api/dcf-summaries/list', {
          headers: {
            'Authorization': `Bearer ${session.access_token}`,
          },
        });
        results.dcf_summaries_list = {
          status: summariesResponse.status,
          ok: summariesResponse.ok,
          data: summariesResponse.ok ? await summariesResponse.json() : await summariesResponse.text()
        };
        
        // Test dcf-spreadsheets/submissions endpoint
        const submissionsResponse = await fetch('/api/dcf-spreadsheets/submissions', {
          headers: {
            'Authorization': `Bearer ${session.access_token}`,
          },
        });
        results.dcf_submissions = {
          status: submissionsResponse.status,
          ok: submissionsResponse.ok,
          data: submissionsResponse.ok ? await submissionsResponse.json() : await submissionsResponse.text()
        };
        
        // Test authenticated debug endpoint
        const authDebugResponse = await fetch('/api/debug-dcf', {
          headers: {
            'Authorization': `Bearer ${session.access_token}`,
          },
        });
        results.debug_with_auth = {
          status: authDebugResponse.status,
          ok: authDebugResponse.ok,
          data: authDebugResponse.ok ? await authDebugResponse.json() : null
        };
      } else {
        results.authentication_issue = {
          sessionError,
          message: 'No valid session found - cannot test authenticated endpoints'
        };
      }
      
    } catch (error: any) {
      results.test_error = error.message;
    }
    
    console.log('🧪 DCF API Test Results:', results);
    setDebugInfo({ ...debugInfo, apiTests: results });
  };

  const loadSubmissions = async () => {
    console.log('🔍 DCF Builder: Starting loadSubmissions...');
    
    try {
      console.log('🔑 DCF Builder: Checking session...');
      const { session, error: sessionError } = await getValidSession();
      
      console.log('📋 DCF Builder: Session check result:', {
        hasSession: !!session,
        sessionError,
        willMakeAPICall: !!(session && !sessionError)
      });
      
      if (sessionError || !session) {
        console.log('❌ DCF Builder: No valid session - API call BLOCKED');
        console.log('Your session has expired. Please log in again.');
        await handleAuthError(sessionError);
        return;
      }

      console.log('✅ DCF Builder: Session valid - making API call to /api/dcf-spreadsheets/submissions');
      const response = await fetch('/api/dcf-spreadsheets/submissions', {
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
        },
      });
      
      console.log('📡 DCF Builder: API response:', {
        status: response.status,
        ok: response.ok
      });
      
      const data = await response.json();
      if (response.ok && data.submissions) {
        console.log('🎉 DCF Builder: Successfully loaded submissions:', data.submissions.length);
        setSubmissions(data.submissions);
      } else if (response.status === 401) {
        console.log('🔐 DCF Builder: 401 Authentication failed');
        await handleAuthError('Authentication failed');
      }
    } catch (error) {
      console.error('💥 DCF Builder: Error loading submissions:', error);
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
          className={`px-4 py-2 font-semibold ${tab === 'debug' ? 'border-b-2 border-red-600 text-red-600' : 'text-gray-500'}`}
          onClick={() => setTab('debug')}
        >
          🐛 Debug
        </button>
        <button
          className={`ml-4 px-4 py-2 font-semibold ${tab === 'video' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500'}`}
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
        {tab === 'debug' && (
          <div className="space-y-6">
            <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4">
              <h3 className="text-lg font-semibold text-yellow-800 mb-2">🐛 DCF Builder Debug</h3>
              <p className="text-yellow-700 mb-4">This tab helps diagnose DCF API and authentication issues. Check the browser console for detailed logs.</p>
              
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <h4 className="font-semibold text-yellow-800 mb-2">Authentication Tests:</h4>
                  <div className="space-y-2">
                    <button 
                      onClick={testSession}
                      className="w-full bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                    >
                      Test Session
                    </button>
                    <button 
                      onClick={loadUser}
                      className="w-full bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                    >
                      Reload User
                    </button>
                  </div>
                </div>
                
                <div>
                  <h4 className="font-semibold text-yellow-800 mb-2">DCF API Tests:</h4>
                  <div className="space-y-2">
                    <button 
                      onClick={testDCFAPIs}
                      className="w-full bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700"
                    >
                      Test DCF APIs
                    </button>
                    <button 
                      onClick={clearBrowserData}
                      className="w-full bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
                    >
                      Clear Browser Data & Reload
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {debugInfo && (
              <div className="bg-gray-50 p-4 rounded border">
                <h4 className="font-semibold mb-2">Debug Information:</h4>
                
                {debugInfo.apiTests && (
                  <div className="mb-4">
                    <h5 className="font-medium text-gray-800 mb-2">🧪 DCF API Test Results:</h5>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      {debugInfo.apiTests.debug_endpoint && (
                        <div className={`p-3 rounded ${debugInfo.apiTests.debug_endpoint.ok ? 'bg-green-100' : 'bg-red-100'}`}>
                          <div className="font-medium">Debug Endpoint:</div>
                          <div className="text-sm">Status: {debugInfo.apiTests.debug_endpoint.status}</div>
                          {debugInfo.apiTests.debug_endpoint.data?.environment_variables && (
                            <div className="text-xs mt-1">
                              Env Vars: {Object.entries(debugInfo.apiTests.debug_endpoint.data.environment_variables)
                                .map(([key, value]) => `${key}:${value ? '✅' : '❌'}`).join(', ')}
                            </div>
                          )}
                        </div>
                      )}
                      
                      {debugInfo.apiTests.dcf_summaries_list && (
                        <div className={`p-3 rounded ${debugInfo.apiTests.dcf_summaries_list.ok ? 'bg-green-100' : 'bg-red-100'}`}>
                          <div className="font-medium">DCF Summaries List:</div>
                          <div className="text-sm">Status: {debugInfo.apiTests.dcf_summaries_list.status}</div>
                          {debugInfo.apiTests.dcf_summaries_list.data && typeof debugInfo.apiTests.dcf_summaries_list.data === 'object' && (
                            <div className="text-xs mt-1">
                              Count: {debugInfo.apiTests.dcf_summaries_list.data.count || 0}
                            </div>
                          )}
                        </div>
                      )}
                      
                      {debugInfo.apiTests.dcf_submissions && (
                        <div className={`p-3 rounded ${debugInfo.apiTests.dcf_submissions.ok ? 'bg-green-100' : 'bg-red-100'}`}>
                          <div className="font-medium">DCF Submissions:</div>
                          <div className="text-sm">Status: {debugInfo.apiTests.dcf_submissions.status}</div>
                          {debugInfo.apiTests.dcf_submissions.data && typeof debugInfo.apiTests.dcf_submissions.data === 'object' && (
                            <div className="text-xs mt-1">
                              Count: {debugInfo.apiTests.dcf_submissions.data.submissions?.length || 0}
                            </div>
                          )}
                        </div>
                      )}
                      
                      {debugInfo.apiTests.authentication_issue && (
                        <div className="p-3 rounded bg-orange-100 md:col-span-2">
                          <div className="font-medium">Authentication Issue:</div>
                          <div className="text-sm">{debugInfo.apiTests.authentication_issue.message}</div>
                          {debugInfo.apiTests.authentication_issue.sessionError && (
                            <div className="text-xs mt-1">Error: {debugInfo.apiTests.authentication_issue.sessionError}</div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                )}
                
                <details className="mt-4">
                  <summary className="cursor-pointer font-medium text-gray-700">🔍 Full Debug JSON</summary>
                  <pre className="text-xs overflow-auto mt-2 bg-white p-2 rounded border">{JSON.stringify(debugInfo, null, 2)}</pre>
                </details>
              </div>
            )}

            <div className="bg-blue-50 border-l-4 border-blue-400 p-4">
              <h4 className="font-semibold text-blue-800 mb-2">Current State:</h4>
              <ul className="text-blue-700 space-y-1">
                <li>User: {user ? `✅ ${user.email}` : '❌ Not logged in'}</li>
                <li>Submissions: {submissions.length} found</li>
                <li>Upload Status: {uploadStatus || 'None'}</li>
              </ul>
            </div>
          </div>
        )}
        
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