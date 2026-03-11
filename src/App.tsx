import React, { useState, useRef } from 'react';
import { 
  Briefcase, 
  FileText, 
  Target, 
  Zap, 
  TrendingUp, 
  CheckCircle2, 
  AlertCircle, 
  Loader2, 
  ChevronRight,
  Search,
  Award,
  BookOpen,
  Users,
  MessageSquare,
  Upload,
  FileUp
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';
import { analyzeCareer, AnalysisResult } from './services/geminiService';
import * as pdfjsLib from 'pdfjs-dist';

// Configure PDF.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

export default function App() {
  const [resume, setResume] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError(null);

    try {
      if (file.type === 'application/pdf') {
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        let fullText = '';
        
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const textContent = await page.getTextContent();
          const pageText = textContent.items
            .map((item: any) => item.str)
            .join(' ');
          fullText += pageText + '\n';
        }
        setResume(fullText);
      } else if (file.type === 'text/plain') {
        const text = await file.text();
        setResume(text);
      } else {
        throw new Error('Unsupported file format. Please upload a PDF or TXT file, or paste the text directly.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to read file.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleAnalyze = async () => {
    if (!resume.trim()) {
      setError('Please provide your resume content first.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const analysis = await analyzeCareer(resume, jobDescription);
      setResult(analysis);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-zinc-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-zinc-900 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-zinc-900">CareerStrategist AI</h1>
          </div>
          <div className="hidden sm:block text-sm text-zinc-500 font-medium">
            AI Job Mentor & Career Strategy Advisor
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Inputs */}
          <div className="lg:col-span-4 space-y-6">
            <section className="bg-white rounded-2xl border border-zinc-200 p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-zinc-600" />
                  <h2 className="font-semibold text-zinc-900">Your Resume</h2>
                </div>
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  className="flex items-center gap-1.5 text-xs font-bold text-zinc-600 hover:text-zinc-900 transition-colors bg-zinc-100 px-2.5 py-1.5 rounded-lg border border-zinc-200"
                >
                  {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileUp className="w-3.5 h-3.5" />}
                  Upload PDF
                </button>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileUpload} 
                  accept=".pdf,.txt" 
                  className="hidden" 
                />
              </div>
              <textarea
                value={resume}
                onChange={(e) => setResume(e.target.value)}
                placeholder="Paste your resume text here or upload a PDF..."
                className="w-full h-64 p-4 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-zinc-900 focus:border-transparent transition-all resize-none text-sm font-mono"
              />
            </section>

            <section className="bg-white rounded-2xl border border-zinc-200 p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <Briefcase className="w-5 h-5 text-zinc-600" />
                <h2 className="font-semibold text-zinc-900">Job Description (Optional)</h2>
              </div>
              <textarea
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste the job description to check compatibility..."
                className="w-full h-48 p-4 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-zinc-900 focus:border-transparent transition-all resize-none text-sm font-mono"
              />
            </section>

            <button
              onClick={handleAnalyze}
              disabled={loading || !resume.trim()}
              className="w-full py-4 bg-zinc-900 text-white rounded-xl font-semibold flex items-center justify-center gap-2 hover:bg-zinc-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-zinc-200"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Analyzing Profile...
                </>
              ) : (
                <>
                  <Zap className="w-5 h-5" />
                  Get Career Strategy
                </>
              )}
            </button>

            {error && (
              <div className="p-4 bg-red-50 border border-red-100 rounded-xl flex items-start gap-3 text-red-700 text-sm">
                <AlertCircle className="w-5 h-5 shrink-0" />
                <p>{error}</p>
              </div>
            )}
          </div>

          {/* Right Column: Results */}
          <div className="lg:col-span-8">
            <AnimatePresence mode="wait">
              {!result && !loading && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="h-full flex flex-col items-center justify-center text-center p-12 bg-white rounded-3xl border border-zinc-200 border-dashed"
                >
                  <div className="w-20 h-20 bg-zinc-100 rounded-full flex items-center justify-center mb-6">
                    <Search className="w-10 h-10 text-zinc-400" />
                  </div>
                  <h3 className="text-xl font-bold text-zinc-900 mb-2">Ready to optimize your career?</h3>
                  <p className="text-zinc-500 max-w-md">
                    Paste your resume and click analyze to get a comprehensive strategy, resume score, and skill gap analysis.
                  </p>
                </motion.div>
              )}

              {loading && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="h-full flex flex-col items-center justify-center p-12"
                >
                  <div className="relative">
                    <div className="w-16 h-16 border-4 border-zinc-100 border-t-zinc-900 rounded-full animate-spin"></div>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Zap className="w-6 h-6 text-zinc-900 animate-pulse" />
                    </div>
                  </div>
                  <p className="mt-6 text-zinc-600 font-medium animate-pulse">Our AI Mentor is reviewing your profile...</p>
                </motion.div>
              )}

              {result && !loading && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-8"
                >
                  {/* Top Stats */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm flex flex-col items-center text-center">
                      <div className="relative w-24 h-24 flex items-center justify-center mb-4">
                        <svg className="w-full h-full transform -rotate-90">
                          <circle
                            cx="48"
                            cy="48"
                            r="40"
                            stroke="currentColor"
                            strokeWidth="8"
                            fill="transparent"
                            className="text-zinc-100"
                          />
                          <circle
                            cx="48"
                            cy="48"
                            r="40"
                            stroke="currentColor"
                            strokeWidth="8"
                            fill="transparent"
                            strokeDasharray={251.2}
                            strokeDashoffset={251.2 - (251.2 * result.resumeScore) / 100}
                            className="text-zinc-900 transition-all duration-1000 ease-out"
                          />
                        </svg>
                        <span className="absolute text-2xl font-bold">{result.resumeScore}</span>
                      </div>
                      <h4 className="font-semibold text-zinc-900">Resume Score</h4>
                      <p className="text-xs text-zinc-500 mt-1">Overall ATS & Quality Score</p>
                    </div>

                    <div className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm md:col-span-2">
                      <h4 className="font-semibold text-zinc-900 mb-4 flex items-center gap-2">
                        <Award className="w-5 h-5 text-emerald-600" />
                        Profile Strengths
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {result.profileStrengths.map((strength, i) => (
                          <span key={i} className="px-3 py-1 bg-emerald-50 text-emerald-700 text-sm rounded-full border border-emerald-100 flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            {strength}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Job Match Analysis (If JD provided) */}
                  {result.jobMatchAnalysis && (
                    <section className="bg-zinc-900 text-white rounded-3xl p-8 shadow-xl">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div>
                          <div className="flex items-center gap-2 mb-2">
                            <Target className="w-6 h-6 text-zinc-400" />
                            <h3 className="text-xl font-bold">Job Match Analysis</h3>
                          </div>
                          <p className="text-zinc-400 text-sm max-w-md">
                            Comparison between your resume and the provided job description.
                          </p>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-right">
                            <div className="text-3xl font-bold text-white">{result.jobMatchAnalysis.matchScore}%</div>
                            <div className="text-xs text-zinc-400 uppercase tracking-wider font-semibold">Match Score</div>
                          </div>
                          <div className="h-12 w-px bg-zinc-800"></div>
                          <div className="text-right">
                            <div className="text-lg font-bold text-emerald-400">{result.jobMatchAnalysis.shortlistProbability}</div>
                            <div className="text-xs text-zinc-400 uppercase tracking-wider font-semibold">Shortlist Prob.</div>
                          </div>
                        </div>
                      </div>
                      
                      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div>
                          <h4 className="text-sm font-bold text-zinc-400 uppercase tracking-widest mb-4">Missing for this Role</h4>
                          <ul className="space-y-2">
                            {result.jobMatchAnalysis.missingSkillsForRole.map((skill, i) => (
                              <li key={i} className="flex items-center gap-2 text-sm text-zinc-300">
                                <div className="w-1.5 h-1.5 rounded-full bg-red-400"></div>
                                {skill}
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-zinc-400 uppercase tracking-widest mb-4">Specific Improvements</h4>
                          <p className="text-sm text-zinc-300 leading-relaxed italic">
                            "{result.jobMatchAnalysis.improvementsForThisJob}"
                          </p>
                        </div>
                      </div>
                    </section>
                  )}

                  {/* Main Analysis Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Weaknesses */}
                    <section className="bg-white rounded-2xl border border-zinc-200 p-6 shadow-sm">
                      <h3 className="font-bold text-zinc-900 mb-4 flex items-center gap-2">
                        <AlertCircle className="w-5 h-5 text-red-500" />
                        Areas for Improvement
                      </h3>
                      <ul className="space-y-3">
                        {result.resumeWeaknesses.map((weakness, i) => (
                          <li key={i} className="flex items-start gap-3 text-sm text-zinc-600">
                            <ChevronRight className="w-4 h-4 text-zinc-400 shrink-0 mt-0.5" />
                            {weakness}
                          </li>
                        ))}
                      </ul>
                    </section>

                    {/* Job Roles */}
                    <section className="bg-white rounded-2xl border border-zinc-200 p-6 shadow-sm">
                      <h3 className="font-bold text-zinc-900 mb-4 flex items-center gap-2">
                        <Briefcase className="w-5 h-5 text-blue-500" />
                        Recommended Roles
                      </h3>
                      <div className="space-y-2">
                        {result.recommendedJobRoles.map((role, i) => (
                          <div key={i} className="p-3 bg-blue-50 text-blue-700 rounded-xl text-sm font-medium border border-blue-100">
                            {role}
                          </div>
                        ))}
                      </div>
                    </section>

                    {/* Skill Gap */}
                    <section className="bg-white rounded-2xl border border-zinc-200 p-6 shadow-sm md:col-span-2">
                      <h3 className="font-bold text-zinc-900 mb-6 flex items-center gap-2">
                        <BookOpen className="w-5 h-5 text-violet-500" />
                        Skill Gap Analysis
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        <div>
                          <h4 className="text-xs font-bold text-zinc-400 uppercase mb-3">Technical Skills</h4>
                          <div className="flex flex-wrap gap-2">
                            {result.skillGapAnalysis.missingTechnicalSkills.map((s, i) => (
                              <span key={i} className="px-2 py-1 bg-zinc-100 text-zinc-700 text-xs rounded-md">{s}</span>
                            ))}
                          </div>
                        </div>
                        <div>
                          <h4 className="text-xs font-bold text-zinc-400 uppercase mb-3">Tools & Software</h4>
                          <div className="flex flex-wrap gap-2">
                            {result.skillGapAnalysis.missingTools.map((s, i) => (
                              <span key={i} className="px-2 py-1 bg-zinc-100 text-zinc-700 text-xs rounded-md">{s}</span>
                            ))}
                          </div>
                        </div>
                        <div>
                          <h4 className="text-xs font-bold text-zinc-400 uppercase mb-3">Certifications</h4>
                          <div className="flex flex-wrap gap-2">
                            {result.skillGapAnalysis.missingCertifications.map((s, i) => (
                              <span key={i} className="px-2 py-1 bg-zinc-100 text-zinc-700 text-xs rounded-md">{s}</span>
                            ))}
                          </div>
                        </div>
                        <div>
                          <h4 className="text-xs font-bold text-zinc-400 uppercase mb-3">Learn Next</h4>
                          <div className="flex flex-wrap gap-2">
                            {result.skillGapAnalysis.recommendedNextSkills.map((s, i) => (
                              <span key={i} className="px-2 py-1 bg-violet-50 text-violet-700 text-xs rounded-md border border-violet-100">{s}</span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </section>

                    {/* Strategy & Optimization */}
                    <section className="bg-white rounded-2xl border border-zinc-200 p-6 shadow-sm">
                      <h3 className="font-bold text-zinc-900 mb-4 flex items-center gap-2">
                        <Users className="w-5 h-5 text-orange-500" />
                        Job Search Strategy
                      </h3>
                      <p className="text-sm text-zinc-600 leading-relaxed">
                        {result.smartJobStrategy}
                      </p>
                    </section>

                    <section className="bg-white rounded-2xl border border-zinc-200 p-6 shadow-sm">
                      <h3 className="font-bold text-zinc-900 mb-4 flex items-center gap-2">
                        <FileText className="w-5 h-5 text-indigo-500" />
                        Resume Optimization
                      </h3>
                      <p className="text-sm text-zinc-600 leading-relaxed">
                        {result.resumeImprovementSuggestions}
                      </p>
                    </section>

                    {/* Interview Prep */}
                    <section className="bg-white rounded-2xl border border-zinc-200 p-6 shadow-sm md:col-span-2">
                      <h3 className="font-bold text-zinc-900 mb-4 flex items-center gap-2">
                        <MessageSquare className="w-5 h-5 text-pink-500" />
                        Interview Preparation
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-3">
                          <h4 className="text-sm font-semibold text-zinc-700">Common Questions</h4>
                          {result.interviewPrepTips.slice(0, 5).map((tip, i) => (
                            <div key={i} className="p-3 bg-zinc-50 rounded-xl text-sm text-zinc-600 border border-zinc-100">
                              {tip}
                            </div>
                          ))}
                        </div>
                        <div className="bg-zinc-50 p-6 rounded-2xl border border-zinc-100">
                          <h4 className="text-sm font-semibold text-zinc-700 mb-4">Key Advice</h4>
                          <div className="prose prose-sm text-zinc-600">
                            <p>Focus on quantifying your achievements and preparing STAR method stories for the recommended roles above.</p>
                            <ul className="text-xs space-y-2 mt-4">
                              <li>Research company culture deeply</li>
                              <li>Prepare questions for the interviewer</li>
                              <li>Practice technical assessments</li>
                            </ul>
                          </div>
                        </div>
                      </div>
                    </section>

                    {/* Full Markdown View */}
                    <section className="bg-white rounded-2xl border border-zinc-200 p-8 shadow-sm md:col-span-2">
                      <h3 className="font-bold text-zinc-900 mb-6 flex items-center gap-2">
                        <FileText className="w-5 h-5 text-zinc-400" />
                        Full Detailed Report
                      </h3>
                      <div className="markdown-body">
                        <Markdown>{result.fullMarkdownResponse}</Markdown>
                      </div>
                    </section>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>

      <footer className="bg-white border-t border-zinc-200 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-zinc-500 text-sm">
          <p>© 2026 CareerStrategist AI. Built to help you apply smarter, not harder.</p>
        </div>
      </footer>
    </div>
  );
}
