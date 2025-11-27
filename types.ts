export interface Improvement {
  originalText: string;
  improvedText: string;
  explanation: string;
}

export interface AnalysisResult {
  matchScore: number;
  summary: string;
  matchedSkills: string[];
  missingSkills: string[];
  improvements: Improvement[];
  recommendations: string[];
}

export interface UploadState {
  file: File | null;
  fileBase64: string | null;
  mimeType: string;
  jobDescription: string;
}
