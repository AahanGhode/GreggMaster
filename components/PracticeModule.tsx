
import React, { useState, useEffect } from 'react';
import { ShorthandStroke, UserProgress, MnemonicResponse } from '../types';
import { GREGG_ALPHABET } from '../constants';
import StrokeCanvas from './StrokeCanvas';
import { geminiService } from '../services/geminiService';

interface PracticeModuleProps {
  progress: UserProgress[];
  onProgressUpdate: (strokeId: string, correct: boolean) => void;
  onExit: () => void;
}

const PracticeModule: React.FC<PracticeModuleProps> = ({ progress, onProgressUpdate, onExit }) => {
  const [currentStroke, setCurrentStroke] = useState<ShorthandStroke | null>(null);
  const [mnemonic, setMnemonic] = useState<MnemonicResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [showAnswer, setShowAnswer] = useState(false);
  const [clearTrigger, setClearTrigger] = useState(0);

  const selectNextStroke = () => {
    const now = Date.now();
    const dueItems = progress.filter(p => p.nextReview <= now);
    
    let next;
    if (dueItems.length > 0) {
      const randomIdx = Math.floor(Math.random() * dueItems.length);
      next = GREGG_ALPHABET.find(s => s.id === dueItems[randomIdx].strokeId);
    } else {
      const unstarted = GREGG_ALPHABET.filter(s => !progress.find(p => p.strokeId === s.id));
      if (unstarted.length > 0) {
        next = unstarted[Math.floor(Math.random() * unstarted.length)];
      } else {
        next = GREGG_ALPHABET[Math.floor(Math.random() * GREGG_ALPHABET.length)];
      }
    }
    
    if (next) {
      setCurrentStroke(next);
      fetchMnemonic(next);
      setShowAnswer(false);
      setFeedback(null);
      setClearTrigger(prev => prev + 1);
    }
  };

  const fetchMnemonic = async (stroke: ShorthandStroke) => {
    setIsLoading(true);
    const data = await geminiService.generateMnemonic(stroke);
    setMnemonic(data);
    setIsLoading(false);
  };

  const handlePlayAudio = async () => {
    if (!currentStroke || isPlayingAudio) return;
    setIsPlayingAudio(true);
    try {
      await geminiService.speak(currentStroke.letter);
    } catch (e) {
      console.error("Audio playback failed", e);
    } finally {
      setIsPlayingAudio(false);
    }
  };

  useEffect(() => {
    selectNextStroke();
  }, []);

  const handleDrawComplete = async (dataUrl: string) => {
    if (!currentStroke) return;
    setIsLoading(true);
    const text = await geminiService.getFeedback(currentStroke, dataUrl);
    setFeedback(text);
    setIsLoading(false);
  };

  const handleAnswer = (correct: boolean) => {
    if (currentStroke) {
      onProgressUpdate(currentStroke.id, correct);
      selectNextStroke();
    }
  };

  if (!currentStroke) return null;

  return (
    <div className="max-w-2xl mx-auto py-8">
      <div className="flex justify-between items-center mb-8">
        <button 
          onClick={onExit}
          className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors flex items-center gap-1"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Exit Practice
        </button>
        <div className="text-sm font-medium text-indigo-600 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-900/30 px-3 py-1 rounded-full">
          Active Recall Session
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl p-8 border border-slate-100 dark:border-slate-800 transition-colors duration-300">
        <div className="text-center mb-10 relative">
          <span className="text-slate-400 text-xs uppercase font-bold tracking-[0.2em]">Draw the stroke for</span>
          
          <div className="flex items-center justify-center gap-4 mt-2">
            <h2 className="text-7xl font-black text-slate-800 dark:text-white">{currentStroke.letter}</h2>
            <button 
              onClick={handlePlayAudio}
              disabled={isPlayingAudio}
              className={`p-3 rounded-full transition-all ${isPlayingAudio ? 'bg-indigo-100 text-indigo-400' : 'bg-indigo-50 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-900 hover:scale-110'}`}
              title="Listen to pronunciation"
            >
              {isPlayingAudio ? (
                <svg className="w-6 h-6 animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                </svg>
              ) : (
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                </svg>
              )}
            </button>
          </div>
          
          {mnemonic && !showAnswer && (
            <div className="bg-indigo-50 dark:bg-indigo-900/20 p-4 rounded-2xl animate-fade-in inline-block max-w-md mx-auto mt-6">
              <p className="text-indigo-800 dark:text-indigo-200 italic font-medium">"{mnemonic.mnemonic}"</p>
              <p className="text-xs text-indigo-400 dark:text-indigo-300 mt-2 uppercase font-bold">Hint: {mnemonic.visualAnchor}</p>
            </div>
          )}
        </div>

        <div className="flex flex-col items-center mb-10">
          <StrokeCanvas onDrawComplete={handleDrawComplete} clearTrigger={clearTrigger} />
          
          {feedback && (
            <div className="mt-4 p-4 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-900/50 text-emerald-800 dark:text-emerald-200 rounded-xl text-sm font-medium animate-bounce-short">
              ✨ AI Feedback: {feedback}
            </div>
          )}
        </div>

        <div className="space-y-4">
          {!showAnswer ? (
            <button 
              onClick={() => setShowAnswer(true)}
              className="w-full bg-slate-800 dark:bg-indigo-600 hover:bg-slate-900 dark:hover:bg-indigo-500 text-white py-4 rounded-2xl font-bold shadow-lg transition-all"
            >
              Show Answer
            </button>
          ) : (
            <div className="space-y-8 animate-in slide-in-from-bottom-4">
              <div className="flex flex-col items-center p-6 bg-slate-50 dark:bg-slate-800 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-700">
                 <span className="text-xs uppercase font-bold text-slate-400 mb-4">Target Stroke</span>
                 <svg viewBox="0 0 100 100" className="w-32 h-32 stroke-blue-900 dark:stroke-blue-400 fill-none stroke-[4]">
                    <path d={currentStroke.path} />
                 </svg>
                 <p className="mt-4 text-slate-500 dark:text-slate-400 text-sm font-medium">{currentStroke.description}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <button 
                  onClick={() => handleAnswer(false)}
                  className="bg-rose-100 dark:bg-rose-900/30 hover:bg-rose-200 dark:hover:bg-rose-900/50 text-rose-700 dark:text-rose-200 py-4 rounded-2xl font-bold transition-colors flex items-center justify-center gap-2"
                >
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                  Need more help
                </button>
                <button 
                  onClick={() => handleAnswer(true)}
                  className="bg-emerald-500 hover:bg-emerald-600 text-white py-4 rounded-2xl font-bold shadow-lg shadow-emerald-200 dark:shadow-none transition-all flex items-center justify-center gap-2"
                >
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  Got it!
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
      
      <div className="mt-8 flex justify-center gap-4">
         <div className="flex items-center gap-2 text-slate-400 dark:text-slate-500 text-sm">
            <kbd className="px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded text-xs font-mono">space</kbd>
            <span>Show Answer</span>
         </div>
      </div>
    </div>
  );
};

export default PracticeModule;
