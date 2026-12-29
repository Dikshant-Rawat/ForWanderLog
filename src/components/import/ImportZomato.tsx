'use client';

import { useState, useRef } from 'react';

export function ImportZomato() {
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState('');
  const [progress, setProgress] = useState(0);
  const [isImporting, setIsImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) {
      setFile(selected);
      setStatus('Ready to import');
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const files = e.dataTransfer.files;
    if (files.length) {
      setFile(files[0]);
      setStatus('File dropped');
    }
  };

  const importData = async () => {
    if (!file || isImporting) return;
    setIsImporting(true);
    setStatus('Uploading...');
    setProgress(30);

    try {
      const formData = new FormData();
      formData.append('csv', file);

      const response = await fetch('/api/import-zomato', {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();
      setProgress(80);

      if (result.success) {
        setStatus(`✅ Imported ${result.count} new places! Total: ${result.total}`);
        setProgress(100);
        setTimeout(() => window.location.reload(), 2000);
      } else {
        setStatus(`❌ Error: ${result.error || 'Unknown error'}`);
        setProgress(100);
        setIsImporting(false);
      }
    } catch (err: any) {
      setStatus(`❌ Network error: ${err.message || 'Error occurred'}`);
      setProgress(100);
      setIsImporting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white rounded-xl border border-slate-200">
      <h2 className="text-xl font-semibold mb-4 text-slate-900">Import Zomato Restaurants</h2>
      <p className="text-slate-600 mb-6">Upload your Zomato CSV file to add restaurants to ForWanderlog.</p>

      <div
        className="border-2 border-dashed border-slate-300 rounded-lg p-8 text-center cursor-pointer hover:border-sky-500 transition-colors"
        onClick={() => fileInputRef.current?.click()}
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
      >
        <div className="text-4xl mb-4">📄</div>
        <p className="text-lg font-medium text-slate-700">Drop CSV file here</p>
        <p className="text-slate-500 text-sm mt-2">or click to choose</p>
      </div>

      <input
        type="file"
        ref={fileInputRef}
        id="file-input"
        className="hidden"
        accept=".csv"
        onChange={handleFileChange}
      />

      {file && (
        <div className="mt-4 p-4 bg-slate-50 rounded-lg text-slate-700 border border-slate-100">
          <p><strong>File:</strong> {file.name}</p>
          <p><strong>Size:</strong> {Math.round(file.size / 1024)} KB</p>
        </div>
      )}

      {status && (
        <div className="mt-4 p-3 rounded-lg border text-sm" style={{
          backgroundColor: status.includes('✅') ? '#d4edda' : status.includes('❌') ? '#f8d7da' : '#e3f2fd',
          borderColor: status.includes('✅') ? '#c3e6cb' : status.includes('❌') ? '#f5c6cb' : '#bee5eb',
          color: status.includes('✅') ? '#155724' : status.includes('❌') ? '#721c24' : '#004085',
        }}>
          {status}
        </div>
      )}

      {progress > 0 && (
        <div className="mt-4">
          <div className="flex justify-between text-xs text-slate-500 mb-1">
            <span>Progress</span>
            <span>{progress}%</span>
          </div>
          <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-sky-500 transition-all duration-300" style={{ width: `${progress}%` }}></div>
          </div>
        </div>
      )}

      <button
        onClick={importData}
        disabled={!file || isImporting}
        className="mt-6 w-full py-3 px-4 bg-sky-500 text-white rounded-lg font-medium hover:bg-sky-600 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors shadow-sm"
      >
        {isImporting ? 'Importing...' : 'Import to Database'}
      </button>
    </div>
  );
}