import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import FileUpload from './components/FileUpload';
import ResultsDashboard from './components/ResultsDashboard';
import { UploadState, AnalysisResult } from './types';
import { analyzeResume } from './services/geminiService';
import { Loader2, ArrowRight, Briefcase, ChevronRight, Wand2 } from 'lucide-react';

const App: React.FC = () => {
  const [uploadState, setUploadState] = useState<UploadState>({
    file: null,
    fileBase64: null,
    mimeType: '',
    jobDescription: ''
  });
  
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisStep, setAnalysisStep] = useState(0); // For interactive loading text
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadingSteps = [
    "Reading your resume...",
    "Extracting skills & experience...",
    "Analyzing Job Description...",
    "Comparing keywords...",
    "Generating improvement tips..."
  ];

  useEffect(() => {
    let interval: any;
    if (isAnalyzing) {
        setAnalysisStep(0);
        interval = setInterval(() => {
            setAnalysisStep(prev => (prev + 1) % loadingSteps.length);
        }, 3000);
    }
    return () => clearInterval(interval);
  }, [isAnalyzing]);

  const handleFileSelect = (file: File, base64: string, mimeType: string) => {
    setUploadState(prev => ({ ...prev, file, fileBase64: base64, mimeType }));
  };

  const handleClearFile = () => {
    setUploadState(prev => ({ ...prev, file: null, fileBase64: null, mimeType: '' }));
  };

  const handleAnalyze = async () => {
    if (!uploadState.fileBase64 || !uploadState.jobDescription) return;
    
    setIsAnalyzing(true);
    setError(null);
    setAnalysisResult(null);

    try {
      const result = await analyzeResume(
        uploadState.fileBase64,
        uploadState.mimeType,
        uploadState.jobDescription
      );
      setAnalysisResult(result);
      // Smooth scroll to results
      setTimeout(() => {
        document.getElementById('results-section')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Something went wrong during analysis. Please try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Header />

      <main className="flex-grow container mx-auto px-4 py-10 md:py-16 max-w-7xl">
        
        {/* Intro / Hero */}
        {!analysisResult && !isAnalyzing && (
          <div className="text-center max-w-3xl mx-auto mb-16 animate-fade-in">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 text-sm font-semibold mb-6">
                <Wand2 className="w-4 h-4" /> AI-Powered Resume Optimizer
            </div>
            <h2 className="text-4xl md:text-5xl font-extrabold text-slate-900 mb-6 tracking-tight leading-tight">
              Does your resume match <br/> the <span className="text-indigo-600">Job Description?</span>
            </h2>
            <p className="text-slate-600 text-lg md:text-xl leading-relaxed max-w-2xl mx-auto">
              Stop guessing. Upload your resume and the job description to get an instant ATS score, gap analysis, and tailored improvements.
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Input Section */}
          <div className={`lg:col-span-12 xl:col-span-4 space-y-6 transition-all duration-500 ${analysisResult ? 'hidden xl:block' : 'mx-auto max-w-2xl w-full'}`}>
            
            {/* Step 1: Resume */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8 relative overflow-hidden group hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-6">
                 <h3 className="text-xl font-bold text-slate-900 flex items-center gap-3">
                    <span className="w-8 h-8 bg-indigo-600 text-white rounded-lg flex items-center justify-center text-sm font-bold shadow-sm">1</span>
                    Upload Resume
                 </h3>
              </div>
              <FileUpload 
                onFileSelect={handleFileSelect} 
                selectedFileName={uploadState.file?.name || null}
                onClear={handleClearFile}
              />
            </div>

            {/* Step 2: JD */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8 relative group hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-6">
                 <h3 className="text-xl font-bold text-slate-900 flex items-center gap-3">
                    <span className="w-8 h-8 bg-indigo-600 text-white rounded-lg flex items-center justify-center text-sm font-bold shadow-sm">2</span>
                    Add Job Description
                 </h3>
              </div>
              <div className="relative">
                <textarea
                  className="w-full h-56 p-5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all text-sm leading-relaxed resize-none custom-scrollbar text-slate-700 placeholder:text-slate-400 font-medium"
                  placeholder="Paste the full job description here..."
                  value={uploadState.jobDescription}
                  onChange={(e) => setUploadState(prev => ({ ...prev, jobDescription: e.target.value }))}
                ></textarea>
                <div className="absolute bottom-4 right-4 text-xs text-slate-500 font-bold bg-white px-2 py-1 rounded border border-slate-100 shadow-sm">
                   {uploadState.jobDescription.length} chars
                </div>
              </div>
            </div>

            {/* Step 3: Action */}
            <div className="pt-2">
              <button
                onClick={handleAnalyze}
                disabled={!uploadState.file || !uploadState.jobDescription || isAnalyzing}
                className={`
                  w-full py-4 px-6 rounded-xl font-bold text-lg shadow-lg flex items-center justify-center gap-3 transition-all transform hover:-translate-y-1 active:translate-y-0
                  ${!uploadState.file || !uploadState.jobDescription || isAnalyzing
                    ? 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none border border-slate-300'
                    : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-200 hover:shadow-indigo-300'
                  }
                `}
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="w-6 h-6 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    Analyze Match <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </button>
              {error && (
                <div className="mt-4 p-4 bg-red-50 text-red-800 rounded-xl text-sm border border-red-200 flex items-start gap-3 shadow-sm">
                   <div className="bg-red-100 p-1 rounded-full"><Briefcase className="w-4 h-4 text-red-600" /></div>
                   <div>
                       <span className="font-bold block mb-1">Analysis Failed</span> 
                       {error}
                   </div>
                </div>
              )}
            </div>
          </div>

          {/* Results Section */}
          <div id="results-section" className="lg:col-span-12 xl:col-span-8 w-full">
            {isAnalyzing && (
              <div className="min-h-[600px] flex flex-col items-center justify-center text-center p-12 bg-white rounded-3xl border border-slate-200 shadow-sm">
                 <div className="relative mb-8">
                    <div className="w-32 h-32 border-8 border-indigo-50 rounded-full"></div>
                    <div className="absolute top-0 left-0 w-32 h-32 border-8 border-indigo-600 rounded-full border-t-transparent animate-spin"></div>
                    <div className="absolute inset-0 flex items-center justify-center">
                        <Wand2 className="w-10 h-10 text-indigo-600 animate-pulse" />
                    </div>
                 </div>
                 
                 <h3 className="text-2xl font-bold text-slate-900 mb-2">Analyzing Resume...</h3>
                 <p className="text-indigo-600 font-medium text-lg animate-pulse">
                    {loadingSteps[analysisStep]}
                 </p>
                 <p className="text-slate-500 mt-6 max-w-sm text-sm">
                    This usually takes about 10-20 seconds. We're running a deep semantic search to match your skills.
                 </p>
              </div>
            )}

            {!isAnalyzing && analysisResult && (
               <ResultsDashboard results={analysisResult} />
            )}
            
            {!isAnalyzing && !analysisResult && (
               <div className="hidden xl:flex min-h-[600px] flex-col items-center justify-center text-center p-12 border-2 border-dashed border-slate-300 rounded-3xl bg-slate-50/50">
                   <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mb-6 shadow-sm border border-slate-200">
                        <ChevronRight className="w-10 h-10 text-slate-300" />
                   </div>
                   <h3 className="text-2xl font-bold text-slate-400">Your results will appear here</h3>
                   <p className="text-slate-500 mt-3 max-w-md">
                       Upload your resume and job description on the left to start the analysis engine.
                   </p>
               </div>
            )}
          </div>

        </div>
      </main>
      
      <style>{`
        .animate-fade-in {
            animation: fadeIn 0.6s ease-out forwards;
        }
        @keyframes fadeIn {
            from { opacity: 0; transform: translateY(15px); }
            to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
};

export default App;