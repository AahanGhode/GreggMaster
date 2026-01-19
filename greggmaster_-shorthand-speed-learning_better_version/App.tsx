import React, { useState, useEffect } from 'react';
import { View, UserProgress } from './types';
import Dashboard from './components/Dashboard';
import PracticeModule from './components/PracticeModule';
import ParagraphPractice from './components/ParagraphPractice';
import LessonModule from './components/LessonModule';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>(View.Dashboard);
  const [activeUnit, setActiveUnit] = useState<string>('unit1');
  const [progress, setProgress] = useState<UserProgress[]>([]);
  const [completedUnits, setCompletedUnits] = useState<string[]>([]);
  const [isDark, setIsDark] = useState(false);
  const [isAdmin, setIsAdmin] = useState(true);

  // Load progress, theme, and completed units
  useEffect(() => {
    const saved = localStorage.getItem('gregg_master_progress');
    if (saved) {
      setProgress(JSON.parse(saved));
    }
    const savedUnits = localStorage.getItem('gregg_master_units');
    if (savedUnits) {
      setCompletedUnits(JSON.parse(savedUnits));
    }
    const savedTheme = localStorage.getItem('gregg_master_theme');
    if (savedTheme === 'dark') {
      setIsDark(true);
    }
  }, []);

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('gregg_master_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('gregg_master_theme', 'light');
    }
  }, [isDark]);

  const saveProgress = (newProgress: UserProgress[]) => {
    setProgress(newProgress);
    localStorage.setItem('gregg_master_progress', JSON.stringify(newProgress));
  };

  const markUnitComplete = (unitId: string) => {
    if (!completedUnits.includes(unitId)) {
      const newUnits = [...completedUnits, unitId];
      setCompletedUnits(newUnits);
      localStorage.setItem('gregg_master_units', JSON.stringify(newUnits));
    }
    setCurrentView(View.Dashboard);
  };

  const handleSubLessonComplete = (lessonId: string) => {
    if (!completedUnits.includes(lessonId)) {
      const newUnits = [...completedUnits, lessonId];
      setCompletedUnits(newUnits);
      localStorage.setItem('gregg_master_units', JSON.stringify(newUnits));
    }
  };

  const handleProgressUpdate = (strokeId: string, correct: boolean) => {
    const existing = progress.find(p => p.strokeId === strokeId);
    let updated: UserProgress[];

    if (existing) {
      const newLevel = correct ? Math.min(5, existing.level + 1) : Math.max(0, existing.level - 1);
      const intervals = [0, 86400000, 259200000, 604800000, 1209600000, 2592000000];
      const nextReview = Date.now() + (correct ? intervals[newLevel] : 0);

      updated = progress.map(p => 
        p.strokeId === strokeId 
          ? { ...p, level: newLevel, nextReview, lastAttempt: Date.now() }
          : p
      );
    } else {
      updated = [...progress, {
        strokeId,
        level: correct ? 1 : 0,
        nextReview: correct ? Date.now() + 86400000 : Date.now(),
        lastAttempt: Date.now()
      }];
    }

    saveProgress(updated);
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 ${isDark ? 'dark bg-slate-950' : 'bg-slate-50'}`}>
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-300">
        {/* Navigation Top Bar */}
        <nav className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-10 transition-colors duration-300">
          <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
            <div 
              className="flex items-center gap-2 cursor-pointer" 
              onClick={() => setCurrentView(View.Dashboard)}
            >
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-500/30">
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
              <span className="font-bold text-slate-800 dark:text-white text-lg tracking-tight">GreggMaster</span>
              <img 
                src="data:image/gif;base64,R0lGODlhlQAaAMIAAAAAAMDAwICAgP///0BAQAAEAABQwQAAACH5BAEAAAMALAAAAACVABoAQAP+OLrc/jDKKSq4+NYwu/+gFBCYwIECcHapppBhLDcBQDy1vdTEOgSWS29GLBqPkdYQyWw6n8WczQStElsAajFrJfkUXMEtRiBUrMDKxtpUu98at/DLrtvvESDJhe9DxBhmdA4tg05YGIZPQRlvgDoyI4GHAFBeOIlcLHMKQEICRzygDBV7WRwpgGN+IZcMkpCEb6y0tQOaJEu2u7y9vr9PuaMDj8PAbIyfb6a6dmnGx1CwpzKuVcKd1nhqpo2KHrBmTDCWKg82e98NLdCkzFpJsR/sxJVNI4vmD7kv9hCeNgZhgUfG3589ZezVaBdN3gKENDJIFLePExMpEjV82cMzEA/GjCBBqotGEommHxdGllx5JCAfljDZ8IhJ8xegmjiNANSogGDOnyB2UgNKdF7HIgkAADs=" 
                alt="Shorthand" 
                className="h-6 ml-2 opacity-80 dark:invert" 
              />
            </div>
            
            <div className="flex items-center gap-4">
               <button 
                onClick={() => setIsAdmin(!isAdmin)}
                className={`px-3 py-1 rounded-full text-xs font-bold border transition-colors ${isAdmin ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-transparent text-slate-500 dark:text-slate-400 border-slate-300 dark:border-slate-700'}`}
               >
                 {isAdmin ? 'ADMIN VIEW' : 'USER VIEW'}
               </button>

               <div className="hidden md:flex gap-2">
                <button 
                  onClick={() => setCurrentView(View.Dashboard)}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${currentView === View.Dashboard ? 'bg-indigo-50 dark:bg-slate-800 text-indigo-700 dark:text-indigo-400' : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'}`}
                >
                  Home
                </button>
               </div>
               
               <button 
                onClick={() => setIsDark(!isDark)}
                className="p-2 rounded-lg text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                title="Toggle Dark Mode"
               >
                 {isDark ? (
                   <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                   </svg>
                 ) : (
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                    </svg>
                 )}
               </button>
            </div>
          </div>
        </nav>

        <main className="max-w-7xl mx-auto px-4 py-8">
          {currentView === View.Dashboard && (
            <Dashboard 
              progress={progress} 
              onNavigate={(view, unitId) => {
                if (unitId) setActiveUnit(unitId);
                setCurrentView(view);
              }}
              isDark={isDark}
              toggleTheme={() => setIsDark(!isDark)}
              isAdmin={isAdmin}
              completedUnits={completedUnits}
            />
          )}
          {currentView === View.Practice && (
            <PracticeModule 
              progress={progress} 
              onProgressUpdate={handleProgressUpdate} 
              onExit={() => setCurrentView(View.Dashboard)} 
            />
          )}
          {currentView === View.Dictation && (
            <ParagraphPractice 
              onExit={() => setCurrentView(View.Dashboard)} 
            />
          )}
          {currentView === View.Lesson && (
            <LessonModule 
              unitId={activeUnit}
              progress={progress}
              isAdmin={isAdmin}
              completedUnits={completedUnits}
              onComplete={(unitId) => markUnitComplete(unitId)}
              onSubLessonComplete={handleSubLessonComplete}
              onExit={() => setCurrentView(View.Dashboard)}
              onProgressUpdate={handleProgressUpdate}
            />
          )}
        </main>

        <footer className="bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 mt-20 py-8 transition-colors duration-300">
          <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center text-slate-400 dark:text-slate-600 text-sm">
            <p>© 2024 GreggMaster. Speed learning Gregg Shorthand.</p>
            <div className="flex gap-6 mt-4 md:mt-0">
               <a href="#" className="hover:text-slate-600 dark:hover:text-slate-400 transition-colors">Privacy</a>
               <a href="#" className="hover:text-slate-600 dark:hover:text-slate-400 transition-colors">Documentation</a>
               <a href="#" className="hover:text-slate-600 dark:hover:text-slate-400 transition-colors">Open Source</a>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default App;