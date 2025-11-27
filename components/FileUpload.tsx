import React, { useCallback, useState } from 'react';
import { UploadCloud, File as FileIcon, X, Check, FileText } from 'lucide-react';

interface FileUploadProps {
  onFileSelect: (file: File, base64: string, mimeType: string) => void;
  selectedFileName: string | null;
  onClear: () => void;
}

const FileUpload: React.FC<FileUploadProps> = ({ onFileSelect, selectedFileName, onClear }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const processFile = (file: File) => {
    setError(null);

    // Robust MIME type detection
    let mimeType = file.type;
    const extension = file.name.split('.').pop()?.toLowerCase();

    // Fallback if browser doesn't detect type
    if (!mimeType) {
        if (extension === 'pdf') mimeType = 'application/pdf';
        if (extension === 'txt') mimeType = 'text/plain';
    }

    // Windows sometimes reports empty mime types for .txt
    if (extension === 'txt' && !mimeType) mimeType = 'text/plain';

    if (mimeType !== 'application/pdf' && mimeType !== 'text/plain') {
         setError("Please upload a PDF or TXT file.");
         return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("File size must be less than 5MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      // Extract base64 part
      const base64 = result.split(',')[1];
      onFileSelect(file, base64, mimeType);
    };
    reader.onerror = () => {
      setError("Failed to read file.");
    }
    reader.readAsDataURL(file);
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  }, [onFileSelect]);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  if (selectedFileName) {
    return (
      <div className="w-full p-4 bg-indigo-50 border-2 border-indigo-200 rounded-xl flex items-center justify-between transition-all shadow-sm">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center flex-shrink-0 shadow-sm">
            <FileText className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-slate-900 truncate">{selectedFileName}</p>
            <p className="text-xs text-indigo-700 font-semibold flex items-center gap-1">
              <Check className="w-3 h-3" /> Ready for analysis
            </p>
          </div>
        </div>
        <button 
          onClick={onClear}
          className="p-2 hover:bg-white rounded-full transition-colors text-slate-500 hover:text-red-600 border border-transparent hover:border-slate-200"
          title="Remove file"
        >
          <X className="w-5 h-5" />
        </button>
      </div>
    );
  }

  return (
    <div className="w-full">
      <label 
        htmlFor="resume-upload"
        className={`
          relative flex flex-col items-center justify-center w-full h-56 rounded-xl border-2 border-dashed transition-all cursor-pointer
          ${isDragging 
            ? 'border-indigo-600 bg-indigo-50 shadow-inner' 
            : 'border-slate-300 bg-slate-50 hover:bg-white hover:border-indigo-400 hover:shadow-md'
          }
          ${error ? 'border-red-300 bg-red-50' : ''}
        `}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
      >
        <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center px-4">
          <div className={`w-14 h-14 rounded-full flex items-center justify-center mb-4 shadow-sm ${error ? 'bg-red-100' : 'bg-white border border-slate-200'}`}>
            <UploadCloud className={`w-7 h-7 ${error ? 'text-red-500' : 'text-indigo-600'}`} />
          </div>
          <p className="mb-2 text-base text-slate-900 font-semibold">
            Click to upload or drag & drop
          </p>
          <p className="text-sm text-slate-600">
            Supports PDF or TXT (Max 5MB)
          </p>
          {error && (
            <div className="mt-3 px-3 py-1 bg-red-100 text-red-700 text-xs font-bold rounded-full animate-pulse flex items-center gap-1">
              <X className="w-3 h-3" /> {error}
            </div>
          )}
        </div>
        <input 
          id="resume-upload" 
          type="file" 
          className="hidden" 
          onChange={handleInputChange}
          accept=".pdf,.txt"
        />
      </label>
    </div>
  );
};

export default FileUpload;