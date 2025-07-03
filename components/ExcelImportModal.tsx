'use client';

import React, { useState } from 'react';
import { X, FileSpreadsheet, Upload, Eye, Download } from 'lucide-react';
import { supabase } from '@/utils/supabase';

interface Worksheet {
  name: string;
  range: string;
}

interface ExcelData {
  worksheetName: string;
  rawData: any[][];
  dcfData: any;
  totalRows: number;
}

interface ExcelImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (dcfData: any) => void;
  userSubmissions: any[];
}

export default function ExcelImportModal({ 
  isOpen, 
  onClose, 
  onImport, 
  userSubmissions 
}: ExcelImportModalProps) {
  const [selectedFile, setSelectedFile] = useState<string>('');
  const [worksheets, setWorksheets] = useState<Worksheet[]>([]);
  const [selectedWorksheet, setSelectedWorksheet] = useState<string>('');
  const [excelData, setExcelData] = useState<ExcelData | null>(null);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<'select-file' | 'select-worksheet' | 'preview'>('select-file');

  if (!isOpen) return null;

  const handleFileSelect = async (filename: string) => {
    setLoading(true);
    setSelectedFile(filename);
    
    try {
      // Try to get a fresh session - this will attempt to refresh if needed
      let { data: { session }, error: sessionError } = await supabase.auth.getSession();
      
      // If session is null or has error, try to refresh it
      if (!session || sessionError) {
        console.log('🔄 Session invalid or missing, attempting refresh...');
        const { data: refreshData, error: refreshError } = await supabase.auth.refreshSession();
        
        if (refreshError || !refreshData.session) {
          console.error('❌ Session refresh failed:', refreshError);
          alert('Your session has expired. Please log in again.');
          // Force logout and redirect to login
          await supabase.auth.signOut();
          window.location.href = '/login';
          return;
        }
        
        session = refreshData.session;
        console.log('✅ Session refreshed successfully');
      }

      // First, get list of available worksheets
      const listResponse = await fetch(
        `/api/dcf-spreadsheets/parse?filename=${encodeURIComponent(filename)}`,
        {
          headers: {
            'Authorization': `Bearer ${session.access_token}`
          }
        }
      );

      if (!listResponse.ok) {
        if (listResponse.status === 401) {
          alert('Authentication failed. Please log in again.');
          await supabase.auth.signOut();
          window.location.href = '/login';
          return;
        }
        throw new Error('Failed to parse file');
      }

      const listData = await listResponse.json();
      const worksheets = listData.worksheets;
      
      console.log('📋 Available worksheets:', worksheets.map((w: any) => w.name));
      
      // Look for our target worksheets automatically
      const targetSheets = ['Valuation output', 'Sensitivity Analysis'];
      const foundSheet = worksheets.find((w: any) => 
        targetSheets.some(target => 
          w.name.toLowerCase().trim() === target.toLowerCase().trim()
        )
      );
      
      if (!foundSheet) {
        // Fallback to manual selection if target sheets not found
        console.log('❌ Target sheets not found, falling back to manual selection');
        setWorksheets(worksheets);
        setStep('select-worksheet');
        return;
      }
      
      console.log(`✅ Found target sheet: "${foundSheet.name}", automatically parsing...`);
      
      // Automatically parse the found target sheet (it will automatically look for Sensitivity Analysis too)
      const response = await fetch(
        `/api/dcf-spreadsheets/parse?filename=${encodeURIComponent(filename)}&worksheet=${encodeURIComponent(foundSheet.name)}`,
        {
          headers: {
            'Authorization': `Bearer ${session.access_token}`
          }
        }
      );

      if (!response.ok) {
        if (response.status === 401) {
          alert('Authentication failed. Please log in again.');
          await supabase.auth.signOut();
          window.location.href = '/login';
          return;
        }
        throw new Error('Failed to parse worksheet');
      }

      const data = await response.json();
      setExcelData(data);
      setSelectedWorksheet(foundSheet.name);
      setStep('preview'); // Skip worksheet selection, go directly to preview
      
    } catch (error) {
      console.error('Error loading worksheets:', error);
      alert('Failed to load file. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleWorksheetSelect = async (worksheetName: string) => {
    setLoading(true);
    setSelectedWorksheet(worksheetName);
    
    try {
      // Try to get a fresh session - this will attempt to refresh if needed
      let { data: { session }, error: sessionError } = await supabase.auth.getSession();
      
      // If session is null or has error, try to refresh it
      if (!session || sessionError) {
        console.log('🔄 Session invalid or missing, attempting refresh...');
        const { data: refreshData, error: refreshError } = await supabase.auth.refreshSession();
        
        if (refreshError || !refreshData.session) {
          console.error('❌ Session refresh failed:', refreshError);
          alert('Your session has expired. Please log in again.');
          // Force logout and redirect to login
          await supabase.auth.signOut();
          window.location.href = '/login';
          return;
        }
        
        session = refreshData.session;
        console.log('✅ Session refreshed successfully');
      }

      const response = await fetch(
        `/api/dcf-spreadsheets/parse?filename=${encodeURIComponent(selectedFile)}&worksheet=${encodeURIComponent(worksheetName)}`,
        {
          headers: {
            'Authorization': `Bearer ${session.access_token}`
          }
        }
      );

      if (!response.ok) {
        if (response.status === 401) {
          alert('Authentication failed. Please log in again.');
          await supabase.auth.signOut();
          window.location.href = '/login';
          return;
        }
        throw new Error('Failed to parse worksheet');
      }

      const data = await response.json();
      setExcelData(data);
      setStep('preview');
    } catch (error) {
      console.error('Error loading worksheet data:', error);
      alert('Failed to load worksheet. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleImport = () => {
    if (excelData?.dcfData) {
      onImport(excelData.dcfData);
      onClose();
    }
  };

  const resetModal = () => {
    setSelectedFile('');
    setWorksheets([]);
    setSelectedWorksheet('');
    setExcelData(null);
    setStep('select-file');
  };

  const handleClose = () => {
    resetModal();
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center gap-3">
            <FileSpreadsheet className="h-6 w-6 text-green-600" />
            <h2 className="text-xl font-semibold">Import from Excel</h2>
          </div>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
          {/* Step 1: Select File */}
          {step === 'select-file' && (
            <div>
              <h3 className="text-lg font-medium mb-4">Select Excel File</h3>
              {userSubmissions.length === 0 ? (
                <div className="text-center py-8">
                  <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">No uploaded files found.</p>
                  <p className="text-sm text-gray-400 mt-1">
                    Upload a DCF spreadsheet first to import data.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {userSubmissions.map((submission) => (
                    <div
                      key={submission.id}
                      className="border rounded-lg p-4 hover:bg-gray-50 cursor-pointer transition-colors"
                      onClick={() => handleFileSelect(submission.filename)}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">{submission.original_filename}</p>
                          <p className="text-sm text-gray-500">
                            Uploaded {new Date(submission.created_at).toLocaleDateString()}
                          </p>
                        </div>
                        <Download className="h-5 w-5 text-gray-400" />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Step 2: Select Worksheet */}
          {step === 'select-worksheet' && (
            <div>
              <div className="flex items-center gap-2 mb-4">
                <button
                  onClick={() => setStep('select-file')}
                  className="text-blue-600 hover:text-blue-700"
                >
                  ← Back
                </button>
                <h3 className="text-lg font-medium">Select Worksheet</h3>
              </div>
              
              <p className="text-gray-600 mb-4">
                Choose which worksheet/tab contains your DCF data:
              </p>

              <div className="space-y-3">
                {worksheets.map((worksheet) => (
                  <div
                    key={worksheet.name}
                    className="border rounded-lg p-4 hover:bg-gray-50 cursor-pointer transition-colors"
                    onClick={() => handleWorksheetSelect(worksheet.name)}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">{worksheet.name}</p>
                        <p className="text-sm text-gray-500">Range: {worksheet.range}</p>
                      </div>
                      <Eye className="h-5 w-5 text-gray-400" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Step 3: Preview and Import */}
          {step === 'preview' && excelData && (
            <div>
              <div className="flex items-center gap-2 mb-4">
                <button
                  onClick={() => setStep('select-worksheet')}
                  className="text-blue-600 hover:text-blue-700"
                >
                  ← Back
                </button>
                <h3 className="text-lg font-medium">Preview & Import</h3>
              </div>

              <div className="grid lg:grid-cols-2 gap-6">
                {/* Raw Data Preview */}
                <div>
                  <h4 className="font-medium mb-3">Raw Data Preview</h4>
                  <div className="border rounded-lg overflow-hidden">
                    <div className="bg-gray-50 p-3 border-b">
                      <p className="text-sm text-gray-600">
                        Worksheet: {excelData.worksheetName} ({excelData.totalRows} rows)
                      </p>
                    </div>
                    <div className="overflow-x-auto max-h-64">
                      <table className="w-full text-xs">
                        <tbody>
                          {excelData.rawData.slice(0, 10).map((row, i) => (
                            <tr key={i} className="border-b">
                              {row.slice(0, 5).map((cell, j) => (
                                <td key={j} className="p-2 border-r text-gray-600">
                                  {String(cell || '').substring(0, 20)}
                                  {String(cell || '').length > 20 ? '...' : ''}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>

                {/* Extracted DCF Data */}
                <div>
                  <h4 className="font-medium mb-3">Extracted DCF Data</h4>
                  <div className="border rounded-lg p-4 bg-gray-50 max-h-64 overflow-y-auto">
                    <div className="space-y-3 text-sm">
                      <div>
                        <p className="font-medium">Financial Metrics:</p>
                        <ul className="mt-1 space-y-1 text-gray-600">
                          <li>• Revenues: {excelData.dcfData.revenues?.filter((x: number) => x > 0).length || 0} values</li>
                          <li>• EBIT (Operating income): {excelData.dcfData.ebit_operating_income?.filter((x: number) => x > 0).length || 0} values</li>
                          <li>• FCFF: {excelData.dcfData.fcff?.filter((x: number) => x > 0).length || 0} values</li>
                          <li>• Reinvestment: {excelData.dcfData.reinvestment?.filter((x: number) => x > 0).length || 0} values</li>
                        </ul>
                      </div>
                      
                      <div>
                        <p className="font-medium">Valuation:</p>
                        <ul className="mt-1 space-y-1 text-gray-600">
                          <li>• Discount Rate: {(excelData.dcfData.discount_rate * 100).toFixed(1)}%</li>
                          <li>• Terminal Growth: {(excelData.dcfData.terminal_growth_rate * 100).toFixed(1)}%</li>
                          <li>• Enterprise Value: ${excelData.dcfData.enterprise_value.toLocaleString()}</li>
                          <li>• Price per Share: ${excelData.dcfData.price_per_share.toFixed(2)}</li>
                        </ul>
                      </div>

                      <div>
                        <p className="font-medium">Sensitivity Analysis:</p>
                        {excelData.dcfData.sensitivity_analysis ? (
                          <ul className="mt-1 space-y-1 text-gray-600">
                            <li>• ✅ Found sensitivity table</li>
                            <li>• Revenue scenarios: {excelData.dcfData.sensitivity_analysis.revenue_percentages?.length || 0}</li>
                            <li>• Margin scenarios: {excelData.dcfData.sensitivity_analysis.margin_percentages?.length || 0}</li>
                            <li>• Matrix size: {excelData.dcfData.sensitivity_analysis.margin_percentages?.length || 0} × {excelData.dcfData.sensitivity_analysis.revenue_percentages?.length || 0}</li>
                          </ul>
                        ) : (
                          <ul className="mt-1 space-y-1 text-gray-600">
                            <li>• ❌ No sensitivity analysis found</li>
                            <li>• Expected sheet: "Sensitivity Analysis"</li>
                            <li>• Expected format: Revenue % vs Margin %</li>
                          </ul>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                <p className="text-sm text-blue-800">
                  <strong>Ready to import:</strong> Automatically parsed data from "{excelData.worksheetName}" worksheet
                  {excelData.dcfData.sensitivity_analysis ? 
                    ' and found sensitivity analysis table' : 
                    ' (no sensitivity analysis detected)'
                  }. Click "Import Data" to populate your DCF summary.
                </p>
              </div>
            </div>
          )}

          {/* Loading State */}
          {loading && (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-gray-600">Processing...</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t p-6 bg-gray-50">
          <div className="flex justify-between">
            <button
              onClick={handleClose}
              className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
            >
              Cancel
            </button>
            
            {step === 'preview' && excelData && (
              <button
                onClick={handleImport}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Import Data
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
} 