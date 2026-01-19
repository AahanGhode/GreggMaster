
import React, { useState, useEffect } from 'react';
import { ParagraphChallenge } from '../types';
import { PARAGRAPH_CHALLENGES } from '../constants';
import StrokeCanvas from './StrokeCanvas';
import { geminiService } from '../services/geminiService';

interface ParagraphPracticeProps {
  onExit: () => void;
}

const ParagraphPractice: React.FC<ParagraphPracticeProps> = ({ onExit }) => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [showAnswer, setShowAnswer] = useState(false);
  const [clearTrigger, setClearTrigger] = useState(0);
  const [lastDrawing, setLastDrawing] = useState<string | null>(null);

  const challenge = PARAGRAPH_CHALLENGES[currentIdx];

  const handleDrawComplete = (dataUrl: string) => {
    setLastDrawing(dataUrl);
  };

  const handleEvaluate = async () => {
    if (!lastDrawing) return;
    setIsLoading(true);
    const result = await geminiService.evaluateParagraph(challenge.text, lastDrawing);
    setFeedback(result);
    setIsLoading(false);
  };

  const nextChallenge = () => {
    setCurrentIdx((prev) => (prev + 1) % PARAGRAPH_CHALLENGES.length);
    setFeedback(null);
    setShowAnswer(false);
    setClearTrigger(prev => prev + 1);
    setLastDrawing(null);
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <div className="flex justify-between items-center mb-8">
        <button 
          onClick={onExit}
          className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors flex items-center gap-1"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Exit Dictation
        </button>
        <div className="flex items-center gap-4">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">
            Challenge {currentIdx + 1} of {PARAGRAPH_CHALLENGES.length}
          </span>
          <div className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-300 border border-indigo-100 dark:border-indigo-800">
            {challenge.difficulty}
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl overflow-hidden border border-slate-100 dark:border-slate-800 transition-colors duration-300">
        <div className="p-8 border-b border-slate-50 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/20">
          <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-4">{challenge.title}</h2>
          <div className="p-6 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm leading-relaxed text-slate-600 dark:text-slate-300 italic">
            "{challenge.text}"
          </div>
        </div>

        <div className="p-8 space-y-8">
          <div className="flex flex-col items-center">
            <StrokeCanvas 
              onDrawComplete={handleDrawComplete} 
              width={700} 
              height={350} 
              clearTrigger={clearTrigger} 
            />
            <p className="mt-4 text-xs text-slate-400 text-center max-w-sm">
              Write the entire paragraph in Gregg Shorthand above.
            </p>
          </div>

          <div className="flex flex-wrap gap-4 justify-center">
            <button 
              onClick={handleEvaluate}
              disabled={!lastDrawing || isLoading}
              className={`px-8 py-3 rounded-xl font-bold transition-all shadow-md flex items-center gap-2 ${
                !lastDrawing || isLoading 
                  ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed' 
                  : 'bg-indigo-600 text-white hover:bg-indigo-700 hover:scale-105 active:scale-95'
              }`}
            >
              {isLoading ? (
                <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              )}
              {isLoading ? 'Analyzing...' : 'Evaluate Shorthand'}
            </button>

            <button 
              onClick={() => setShowAnswer(!showAnswer)}
              className={`px-8 py-3 rounded-xl font-bold transition-all flex items-center gap-2 border-2 ${
                showAnswer 
                  ? 'bg-slate-800 dark:bg-slate-700 text-white border-slate-800 dark:border-slate-700' 
                  : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
              }`}
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
              {showAnswer ? 'Hide Answer Key' : 'Show Answer Key'}
            </button>

            <button 
              onClick={nextChallenge}
              className="px-8 py-3 rounded-xl font-bold bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition-all"
            >
              Next Challenge
            </button>
          </div>

          {feedback && (
            <div className="p-6 bg-indigo-50 dark:bg-indigo-900/20 rounded-2xl border border-indigo-100 dark:border-indigo-800 animate-in fade-in slide-in-from-top-4 duration-500">
              <div className="flex items-center gap-2 mb-2">
                <span className="p-1 bg-indigo-600 rounded-full text-white">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </span>
                <h3 className="font-bold text-indigo-900 dark:text-indigo-300">AI Tutor Analysis</h3>
              </div>
              <p className="text-indigo-800 dark:text-indigo-200 leading-relaxed">{feedback}</p>
            </div>
          )}

          {showAnswer && (
            <div className="p-8 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-700 animate-in zoom-in-95 duration-300">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="font-bold text-slate-800 dark:text-white">Master Shorthand Key</h3>
                  <p className="text-xs text-slate-400">Anniversary Edition Reference</p>
                </div>
                <span className="text-[10px] font-bold text-slate-400 bg-white dark:bg-slate-800 px-2 py-1 rounded-md border border-slate-200 dark:border-slate-700 uppercase tracking-widest">
                  Official Solution
                </span>
              </div>
              
              <div className="bg-white rounded-xl shadow-inner p-4 flex justify-center overflow-hidden border border-slate-100">
                <img 
                  src={challenge.answerImage} 
                  alt="Gregg Shorthand Official Answer Key" 
                  className="max-w-full h-auto rounded shadow-sm grayscale contrast-125"
                />
              </div>

              <div className="mt-6 p-4 bg-white/50 dark:bg-slate-800 rounded-lg text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                <p className="font-bold text-slate-600 dark:text-slate-300 mb-1">Self-Correction Tip:</p>
                Compare your vertical proportions to the reference above. Pay close attention to how the characters are joined.
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ParagraphPractice;
