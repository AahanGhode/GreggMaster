
import React, { useState } from 'react';
import { UserProgress, View } from '../types';
import { GREGG_ALPHABET } from '../constants';

interface DashboardProps {
  progress: UserProgress[];
  onNavigate: (view: View, unitId?: string) => void;
  isDark: boolean;
  toggleTheme: () => void;
  isAdmin: boolean;
  completedUnits: string[];
}

type Tab = 'roadmap' | 'dictionary' | 'why';

const Dashboard: React.FC<DashboardProps> = ({ progress, onNavigate, isDark, toggleTheme, isAdmin, completedUnits }) => {
  const [activeTab, setActiveTab] = useState<Tab>('roadmap');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [showComparison, setShowComparison] = useState(false);

  const masteredCount = progress.filter(p => p.level >= 4).length;
  const totalStrokes = GREGG_ALPHABET.length;
  const percentage = Math.round((masteredCount / totalStrokes) * 100);

  // Lock logic
  const isUnit1Complete = completedUnits.includes('unit1');
  const isUnit2Locked = !isAdmin && !isUnit1Complete;
  const isUnit3Locked = !isAdmin && !completedUnits.includes('unit2'); // Unlock Unit 3 after Unit 2 (simulated or real)
  const isUnit4Locked = !isAdmin && !completedUnits.includes('unit3');

  const toggleSelection = (id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      
      {/* Welcome & Progress Header */}
      <header className="flex flex-col md:flex-row justify-between items-end md:items-center gap-4 mb-8">
        <div>
          <div className="flex items-center gap-3">
             <h1 className="text-5xl font-black text-slate-900 dark:text-white tracking-tight">
               Welcome Back!
             </h1>
             {isAdmin && (
               <span className="px-2 py-1 bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400 text-xs font-bold rounded uppercase tracking-wider">
                 Admin Mode
               </span>
             )}
          </div>
          <p className="text-slate-500 dark:text-slate-400 mt-2 text-lg">
            Ready to continue your shorthand journey?
          </p>
        </div>
        <div className="flex flex-col items-end">
          <div className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-1">Total Mastery</div>
          <div className="text-3xl font-bold text-indigo-600 dark:text-indigo-400">{percentage}%</div>
          <div className="w-32 h-2 bg-slate-200 dark:bg-slate-800 rounded-full mt-2 overflow-hidden">
            <div 
              className="h-full bg-indigo-600 dark:bg-indigo-500 transition-all duration-1000" 
              style={{ width: `${percentage}%` }}
            />
          </div>
        </div>
      </header>

      {/* Tabs Navigation */}
      <div className="flex justify-center mb-8">
        <div className="bg-white dark:bg-slate-900 p-1.5 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 inline-flex">
          {[
            { id: 'roadmap', label: 'Roadmap' },
            { id: 'dictionary', label: 'Dictionary' },
            { id: 'why', label: 'Why learn shorthand?' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as Tab)}
              className={`px-6 py-3 rounded-xl font-bold text-sm transition-all ${
                activeTab === tab.id
                  ? 'bg-slate-900 dark:bg-indigo-600 text-white shadow-md'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Roadmap View */}
      {activeTab === 'roadmap' && (
        <div className="max-w-2xl mx-auto">
          <div className="relative border-l-4 border-slate-200 dark:border-slate-800 ml-6 space-y-12 py-4">
            
            {/* Unit 1 - Always Unlocked */}
            <div className="relative pl-12">
              <div className={`absolute -left-[14px] top-2 w-6 h-6 rounded-full border-4 ${isUnit1Complete ? 'border-emerald-500 bg-emerald-500' : 'border-indigo-600 bg-white dark:bg-slate-900'} shadow-[0_0_0_4px_white] dark:shadow-[0_0_0_4px_#0f172a] flex items-center justify-center`}>
                {isUnit1Complete && (
                  <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </div>
              <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-lg transition-all group">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest bg-indigo-50 dark:bg-indigo-900/30 px-2 py-1 rounded">Unit 1</span>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-2 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">Beginner</h3>
                    <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Master the alphabet and basic strokes.</p>
                  </div>
                </div>
                <button 
                  onClick={() => onNavigate(View.Lesson, 'unit1')}
                  className="w-full py-3 bg-slate-900 dark:bg-indigo-600 text-white rounded-xl font-bold hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {isUnit1Complete ? 'Review Unit 1' : 'Start Unit 1'}
                </button>
              </div>
            </div>

            {/* Unit 2 */}
            <div className="relative pl-12">
              <div className={`absolute -left-[14px] top-2 w-6 h-6 rounded-full border-4 ${isUnit2Locked ? 'border-slate-300 dark:border-slate-700' : 'border-emerald-500'} bg-white dark:bg-slate-900 shadow-[0_0_0_4px_white] dark:shadow-[0_0_0_4px_#0f172a]`}></div>
              <div className={`bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm transition-all ${isUnit2Locked ? 'opacity-60 grayscale-[0.8]' : 'hover:shadow-lg'}`}>
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <span className={`text-xs font-bold uppercase tracking-widest px-2 py-1 rounded ${isUnit2Locked ? 'text-slate-400 bg-slate-100 dark:bg-slate-800' : 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/30'}`}>Unit 2</span>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-2">Intermediate</h3>
                    <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Short correspondence and common phrases.</p>
                  </div>
                  {isUnit2Locked && (
                    <svg className="w-5 h-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                  )}
                </div>
                <button 
                  disabled={isUnit2Locked}
                  onClick={() => onNavigate(View.Lesson, 'unit2')}
                  className={`w-full py-3 rounded-xl font-bold border-2 transition-all flex items-center justify-center gap-2 ${isUnit2Locked ? 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400 cursor-not-allowed' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-emerald-500 hover:text-emerald-600 dark:hover:text-emerald-400'}`}
                >
                  {isUnit2Locked ? 'Locked' : 'Start Unit 2'}
                </button>
              </div>
            </div>

            {/* Unit 3 */}
            <div className="relative pl-12">
              <div className={`absolute -left-[14px] top-2 w-6 h-6 rounded-full border-4 ${isUnit3Locked ? 'border-slate-300 dark:border-slate-700' : 'border-amber-500'} bg-white dark:bg-slate-900 shadow-[0_0_0_4px_white] dark:shadow-[0_0_0_4px_#0f172a]`}></div>
              <div className={`bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm transition-all ${isUnit3Locked ? 'opacity-60 grayscale-[0.8]' : 'hover:shadow-lg'}`}>
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <span className={`text-xs font-bold uppercase tracking-widest px-2 py-1 rounded ${isUnit3Locked ? 'text-slate-400 bg-slate-100 dark:bg-slate-800' : 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/30'}`}>Unit 3</span>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-2">Advanced: Brief Forms</h3>
                    <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Anchor, Muscle Memory, and Speed Tests.</p>
                  </div>
                  {isUnit3Locked && (
                    <svg className="w-5 h-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                  )}
                </div>
                <button 
                  disabled={isUnit3Locked}
                  onClick={() => onNavigate(View.Lesson, 'unit3')}
                  className={`w-full py-3 rounded-xl font-bold border-2 transition-all flex items-center justify-center gap-2 ${isUnit3Locked ? 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400 cursor-not-allowed' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-amber-500 hover:text-amber-600 dark:hover:text-amber-400'}`}
                >
                  {isUnit3Locked ? 'Locked' : 'Start Unit 3'}
                </button>
              </div>
            </div>

             {/* Unit 4 - Pro (Locked for User, Unlocked for Admin) */}
             <div className="relative pl-12">
              <div className={`absolute -left-[14px] top-2 w-6 h-6 rounded-full border-4 ${isUnit4Locked ? 'border-slate-200 dark:border-slate-800' : 'border-purple-500'} bg-slate-100 dark:bg-slate-800 shadow-[0_0_0_4px_white] dark:shadow-[0_0_0_4px_#0f172a]`}></div>
              <div className={`bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 border-dashed ${!isUnit4Locked ? 'bg-white dark:bg-slate-900 border-solid border-purple-200' : ''}`}>
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <span className={`text-xs font-bold uppercase tracking-widest px-2 py-1 rounded border ${isUnit4Locked ? 'text-slate-400 border-slate-200 dark:border-slate-700' : 'text-purple-600 border-purple-200 bg-purple-50'}`}>Unit 4</span>
                    <h3 className={`text-xl font-bold mt-2 ${isUnit4Locked ? 'text-slate-400' : 'text-slate-900 dark:text-white'}`}>Pro</h3>
                    <p className="text-slate-400 text-sm mt-1">Real-time speed transcription.</p>
                  </div>
                  {isUnit4Locked && (
                    <svg className="w-5 h-5 text-slate-300 dark:text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                  )}
                </div>
                <button 
                  disabled={isUnit4Locked}
                  onClick={() => onNavigate(View.Lesson, 'unit4')} 
                  className={`w-full py-3 bg-transparent border rounded-xl font-bold flex items-center justify-center gap-2 ${isUnit4Locked ? 'border-slate-200 dark:border-slate-700 text-slate-300 dark:text-slate-500 cursor-not-allowed' : 'border-purple-200 text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-900/30'}`}
                >
                  {isUnit4Locked ? 'Locked' : 'Start Unit 4'}
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* Dictionary View */}
      {activeTab === 'dictionary' && (
        <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800">
          <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
            <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Alphabet Reference</h2>
            <div className="flex items-center gap-3">
              {selectedIds.length > 0 && (
                <button 
                  onClick={() => setSelectedIds([])} 
                  className="px-4 py-2 text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 text-sm font-bold"
                >
                  Clear Selection
                </button>
              )}
              <button 
                onClick={() => setShowComparison(true)} 
                disabled={selectedIds.length < 2}
                className={`px-6 py-2 rounded-lg font-bold shadow-md transition-all ${
                  selectedIds.length >= 2 
                    ? 'bg-indigo-600 text-white hover:bg-indigo-700 hover:scale-105 shadow-indigo-500/30' 
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
                }`}
              >
                Compare {selectedIds.length > 0 && `(${selectedIds.length})`}
              </button>
            </div>
          </div>

          <p className="text-slate-500 dark:text-slate-400 mb-6 text-sm">
            Select multiple cards to compare them side-by-side.
          </p>

          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-4">
            {GREGG_ALPHABET.map(stroke => {
              const userProg = progress.find(p => p.strokeId === stroke.id);
              const level = userProg?.level || 0;
              const isSelected = selectedIds.includes(stroke.id);
              
              return (
                <div 
                  key={stroke.id}
                  onClick={() => toggleSelection(stroke.id)}
                  className={`group relative p-4 rounded-2xl flex flex-col items-center cursor-pointer transition-all border ${
                    isSelected 
                      ? 'bg-indigo-50 dark:bg-indigo-900/30 border-indigo-500 ring-2 ring-indigo-500 shadow-md transform scale-105 z-10' 
                      : 'bg-slate-50 dark:bg-slate-800 border-transparent hover:border-slate-200 dark:hover:border-slate-600 hover:bg-white dark:hover:bg-slate-700 hover:shadow-md'
                  }`}
                >
                  {isSelected && (
                    <div className="absolute top-2 right-2 w-5 h-5 bg-indigo-600 rounded-full flex items-center justify-center">
                      <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                  )}
                  <div className="w-12 h-12 flex items-center justify-center mb-2">
                     <svg viewBox="0 0 100 100" className={`w-full h-full fill-none stroke-2 transition-transform ${isSelected ? 'stroke-indigo-600 dark:stroke-indigo-400 scale-110' : 'stroke-blue-900 dark:stroke-blue-400 group-hover:scale-110'}`}>
                       <path d={stroke.path} />
                     </svg>
                  </div>
                  <span className={`font-bold ${isSelected ? 'text-indigo-700 dark:text-indigo-300' : 'text-slate-700 dark:text-slate-200'}`}>{stroke.letter}</span>
                  <div className="mt-2 w-full h-1 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-emerald-500 transition-all" 
                      style={{ width: `${(level / 5) * 100}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Comparison Modal Overlay */}
          {showComparison && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm animate-in fade-in duration-200">
              <div 
                className="bg-white dark:bg-slate-900 w-full max-w-5xl max-h-[85vh] rounded-3xl shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-200"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-800/50">
                  <h3 className="text-xl font-black text-slate-800 dark:text-white flex items-center gap-2">
                    <span className="bg-indigo-600 text-white w-8 h-8 rounded-lg flex items-center justify-center text-sm">VS</span>
                    Stroke Comparison
                  </h3>
                  <button 
                    onClick={() => setShowComparison(false)} 
                    className="p-2 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-full transition-colors text-slate-500 dark:text-slate-400"
                  >
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                
                <div className="p-8 overflow-y-auto flex-1 bg-slate-100 dark:bg-slate-950">
                  <div className="flex flex-wrap justify-center gap-6">
                    {selectedIds.map(id => {
                      const stroke = GREGG_ALPHABET.find(x => x.id === id);
                      if(!stroke) return null;
                      return (
                        <div key={id} className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 w-64 flex flex-col items-center transition-all hover:shadow-md">
                          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">{stroke.category}</span>
                          <div className="w-32 h-32 flex items-center justify-center bg-slate-50 dark:bg-slate-800 rounded-xl mb-6 border border-slate-100 dark:border-slate-700">
                            <svg viewBox="0 0 100 100" className="w-24 h-24 stroke-indigo-600 dark:stroke-indigo-400 fill-none stroke-[3]">
                              <path d={stroke.path} />
                            </svg>
                          </div>
                          <h4 className="text-4xl font-black text-slate-800 dark:text-white mb-2">{stroke.letter}</h4>
                          <p className="text-center text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
                            {stroke.description}
                          </p>
                        </div>
                      )
                    })}
                  </div>
                </div>
                
                <div className="p-4 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex justify-end">
                   <button 
                     onClick={() => setShowComparison(false)}
                     className="px-6 py-2 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg font-bold hover:bg-slate-300 dark:hover:bg-slate-700"
                   >
                     Close Comparison
                   </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Why Learn View */}
      {activeTab === 'why' && (
        <div className="max-w-3xl mx-auto space-y-6">
           {/* Same as before */}
           <div className="bg-indigo-600 dark:bg-indigo-900 text-white p-10 rounded-3xl shadow-xl relative overflow-hidden">
              <div className="relative z-10">
                <h2 className="text-3xl font-black mb-4">Speed of Thought</h2>
                <p className="text-indigo-100 text-lg leading-relaxed mb-6">
                  Have you ever been writing in a flow state, only for hand cramps to interfere with your productivity? Or have you ever fallen behind on a lecture because you were too busy taking notes? Gregg shorthand is a powerful tool that bridges the gap between the speed of your mind and the physical limits of your body. By reducing words to simple, elegant strokes, shorthand forces deeper engagement with content, boosts focus and improves recall.
                </p>
                <button onClick={() => setActiveTab('roadmap')} className="bg-white text-indigo-700 font-bold px-6 py-3 rounded-xl hover:bg-indigo-50 transition-colors">
                  Start Learning Now
                </button>
              </div>
           </div>
        </div>
      )}

      {/* Dark Mode Toggle Area if not in nav */}
      <div className="flex justify-center mt-12">
        <button 
          onClick={toggleTheme}
          className="flex items-center gap-2 text-sm font-semibold text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
        >
          {isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        </button>
      </div>

    </div>
  );
};

export default Dashboard;
