import React from 'react';
import { AnalysisResult } from '../types';
import { ResponsiveContainer, RadialBarChart, RadialBar, PolarAngleAxis } from 'recharts';
import { CheckCircle2, XCircle, Lightbulb, AlertTriangle, TrendingUp, Target } from 'lucide-react';

interface ResultsDashboardProps {
  results: AnalysisResult;
}

const ScoreChart: React.FC<{ score: number }> = ({ score }) => {
  const data = [{ name: 'Match', value: score, fill: score > 70 ? '#4f46e5' : score > 40 ? '#f59e0b' : '#ef4444' }];
  
  return (
    <div className="relative w-48 h-48 flex items-center justify-center">
      <ResponsiveContainer width="100%" height="100%">
        <RadialBarChart 
          innerRadius="70%" 
          outerRadius="100%" 
          barSize={12} 
          data={data} 
          startAngle={90} 
          endAngle={-270}
        >
          <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
          <RadialBar
            background
            dataKey="value"
            cornerRadius={12}
          />
        </RadialBarChart>
      </ResponsiveContainer>
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        <span className={`text-5xl font-extrabold ${score > 70 ? 'text-indigo-600' : score > 40 ? 'text-amber-500' : 'text-red-500'}`}>
          {score}%
        </span>
        <span className="text-sm text-slate-500 font-bold uppercase tracking-wider mt-1">Match Score</span>
      </div>
    </div>
  );
};

const ResultsDashboard: React.FC<ResultsDashboardProps> = ({ results }) => {
  return (
    <div className="space-y-8 animate-fade-in pb-12">
      
      {/* Top Section: Score & Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-1 bg-white rounded-2xl shadow-sm border border-slate-200 p-8 flex flex-col items-center justify-center">
          <ScoreChart score={results.matchScore} />
          <div className="mt-4 text-center">
             <p className="text-slate-900 font-bold text-lg">
                {results.matchScore > 75 ? "Great Match!" : results.matchScore > 50 ? "Potential Match" : "Low Match"}
             </p>
             <p className="text-slate-600 text-sm mt-1">
                Based on skills & experience
             </p>
          </div>
        </div>
        
        <div className="md:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
          <h3 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
            <Target className="w-6 h-6 text-indigo-600" />
            Executive Summary
          </h3>
          <p className="text-slate-700 leading-relaxed text-base">
            {results.summary}
          </p>

          <div className="mt-8 pt-6 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-8">
            <div>
              <p className="text-sm text-slate-500 font-bold uppercase mb-3 flex items-center gap-2">
                 <CheckCircle2 className="w-4 h-4 text-green-600" /> Matched Skills
              </p>
              <div className="flex flex-wrap gap-2">
                {results.matchedSkills.slice(0, 8).map((skill, i) => (
                  <span key={i} className="inline-flex items-center px-3 py-1.5 rounded-lg text-sm font-semibold bg-green-50 text-green-800 border border-green-200">
                    {skill}
                  </span>
                ))}
                {results.matchedSkills.length > 8 && (
                  <span className="text-sm text-slate-500 py-1 font-medium pl-1">+ {results.matchedSkills.length - 8} more</span>
                )}
                {results.matchedSkills.length === 0 && (
                   <span className="text-slate-500 italic text-sm">No direct skill matches found.</span>
                )}
              </div>
            </div>
             <div>
              <p className="text-sm text-slate-500 font-bold uppercase mb-3 flex items-center gap-2">
                 <XCircle className="w-4 h-4 text-red-500" /> Missing / Weak
              </p>
              <div className="flex flex-wrap gap-2">
                {results.missingSkills.slice(0, 8).map((skill, i) => (
                  <span key={i} className="inline-flex items-center px-3 py-1.5 rounded-lg text-sm font-semibold bg-red-50 text-red-800 border border-red-200">
                     {skill}
                  </span>
                ))}
                 {results.missingSkills.length === 0 && (
                    <span className="text-sm text-green-600 font-medium">None detected! Good job.</span>
                 )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Suggested Improvements */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-6 border-b border-slate-100 bg-slate-50">
          <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <TrendingUp className="w-6 h-6 text-indigo-600" />
            Recommended Resume Edits
          </h3>
          <p className="text-slate-600 mt-1">
            We found these weak points in your resume and rewrote them to better match the job description.
          </p>
        </div>
        <div className="divide-y divide-slate-100">
          {results.improvements.map((item, idx) => (
            <div key={idx} className="p-6 hover:bg-slate-50 transition-colors">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* Original */}
                <div className="flex flex-col">
                    <span className="text-xs font-bold text-red-600 uppercase tracking-wide mb-2 flex items-center gap-1">
                        <XCircle className="w-3 h-3" /> Original (Weak)
                    </span>
                    <div className="p-4 rounded-xl bg-red-50/50 border border-red-100 h-full">
                        <p className="text-slate-700 font-mono text-sm leading-relaxed">"{item.originalText}"</p>
                    </div>
                </div>

                {/* Improved */}
                <div className="flex flex-col">
                    <span className="text-xs font-bold text-green-600 uppercase tracking-wide mb-2 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Improved (Strong)
                    </span>
                    <div className="p-4 rounded-xl bg-green-50/50 border border-green-100 h-full shadow-sm">
                        <p className="text-slate-900 font-medium text-sm leading-relaxed">"{item.improvedText}"</p>
                    </div>
                </div>

              </div>
              <div className="mt-4 flex items-start gap-2 text-sm text-slate-600 bg-amber-50 p-3 rounded-lg border border-amber-100">
                <Lightbulb className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                <span className="font-medium text-amber-900">Why this works:</span> 
                <span className="text-amber-800">{item.explanation}</span>
              </div>
            </div>
          ))}
          {results.improvements.length === 0 && (
             <div className="p-8 text-center text-slate-500">
                No specific text improvements needed. Your bullet points look good!
             </div>
          )}
        </div>
      </div>

      {/* Action Plan */}
      <div className="bg-slate-900 rounded-2xl shadow-lg overflow-hidden text-white">
        <div className="p-8">
            <h3 className="text-xl font-bold mb-6 flex items-center gap-2 text-white">
                <AlertTriangle className="w-6 h-6 text-amber-400" />
                Final Recommendations
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {results.recommendations.map((rec, i) => (
                    <div key={i} className="flex gap-4 p-5 rounded-xl bg-white/10 border border-white/10 hover:bg-white/15 transition-colors">
                        <span className="flex-shrink-0 w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center font-bold text-sm shadow-lg">
                            {i + 1}
                        </span>
                        <p className="text-slate-100 text-sm leading-relaxed font-medium">
                            {rec}
                        </p>
                    </div>
                ))}
            </div>
        </div>
      </div>

    </div>
  );
};

export default ResultsDashboard;