import React from 'react';
import { FileText } from 'lucide-react';

const Header: React.FC = () => {
  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-600 p-2.5 rounded-xl shadow-sm">
            <FileText className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">ResumeAI</h1>
            <p className="text-xs text-slate-600 font-semibold uppercase tracking-wider hidden sm:block">Match & Optimize</p>
          </div>
        </div>
        
        <div className="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-600">
          <div className="flex items-center gap-2 group cursor-default">
            <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-bold text-xs group-hover:bg-indigo-100 group-hover:text-indigo-600 transition-colors">1</div>
            <span className="group-hover:text-indigo-600 transition-colors">Upload</span>
          </div>
          <div className="w-8 h-[1px] bg-slate-200"></div>
          <div className="flex items-center gap-2 group cursor-default">
            <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-bold text-xs group-hover:bg-indigo-100 group-hover:text-indigo-600 transition-colors">2</div>
            <span className="group-hover:text-indigo-600 transition-colors">Paste JD</span>
          </div>
          <div className="w-8 h-[1px] bg-slate-200"></div>
          <div className="flex items-center gap-2 group cursor-default">
            <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-bold text-xs group-hover:bg-indigo-100 group-hover:text-indigo-600 transition-colors">3</div>
            <span className="group-hover:text-indigo-600 transition-colors">Results</span>
          </div>
        </div>

        <button 
            className="px-4 py-2 rounded-lg text-sm font-bold text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 transition-all"
            onClick={() => window.location.reload()}
        >
            Start Over
        </button>
      </div>
    </header>
  );
};

export default Header;