
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { GREGG_ALPHABET, UNIT_3_MANIFEST, UNIT_2_MANIFEST, UNIT_4_MANIFEST, CAPSTONE_IMAGE, UNIT_2_CONNECTORS_CONTEXT, TH_FAMILY_DATA, PR_BLEND_DATA, BLEND_LESSON_DATA, UNIT_3_LESSON_1, UNIT_3_LESSON_2, UNIT_3_LESSON_3, UNIT_3_CONTEXT_DATA, SPEED_DRILL_DATA, PREFIX_SUFFIX_DATA, PREFIX_SUFFIX_REFERENCE, ALPHABETIC_BRIEFS_DATA, UNIT_4_REVIEW_ITEMS, FINANCIAL_VOCAB_DATA, FINANCIAL_VOCAB_II_DATA, LEGAL_VOCAB_DATA } from '../constants';
import { UserProgress, LessonStructure, Exercise } from '../types';
import StrokeCanvas from './StrokeCanvas';
import { geminiService } from '../services/geminiService';

interface LessonModuleProps {
  progress: UserProgress[];
  onComplete: (unitId: string) => void;
  onSubLessonComplete?: (lessonId: string) => void;
  onExit: () => void;
  onProgressUpdate: (strokeId: string, correct: boolean) => void;
  unitId?: string;
  isAdmin?: boolean;
  completedUnits?: string[];
}

// Internal types for Unit 1 lesson structure (Legacy support)
type SubUnitType = 'OVERVIEW' | 'STROKES' | 'BIG_WORDS' | 'PHONETICS' | 'CAPSTONE';
type Phase = 'ANIMATION' | 'TRACE' | 'PRACTICE' | 'QUIZ' | 'DASHBOARD';

interface SubUnit {
  id: string;
  title: string;
  type: SubUnitType;
  strokes?: string[]; // IDs from GREGG_ALPHABET
  data?: any;
}

const LESSON_1_STRUCTURE: SubUnit[] = [
  { id: '1.0', title: 'Lesson Overview', type: 'OVERVIEW' },
  { id: '1.1', title: 'Upward Straight', type: 'STROKES', strokes: ['t', 'd', 'td'] },
  { id: '1.2', title: 'Upward Curves (L)', type: 'STROKES', strokes: ['th_l', 'tn', 'dm'] },
  { id: '1.3', title: 'Upward Curves (R)', type: 'STROKES', strokes: ['th_r', 'nt', 'md'] },
  { id: '1.4', title: 'Curves (Convex Up)', type: 'STROKES', strokes: ['u', 'k', 'g'] },
  { id: '1.5', title: 'Horizontal Straight', type: 'STROKES', strokes: ['n', 'm', 'mn'] },
  { id: '1.6', title: 'Curves (Convex Down)', type: 'STROKES', strokes: ['o', 'r', 'l'] },
  { id: '1.7', title: 'Downward Curves (R)', type: 'STROKES', strokes: ['s_r', 'f', 'v'] },
  { id: '1.8', title: 'Downward Straight', type: 'STROKES', strokes: ['sh', 'ch', 'j'] },
  { id: '1.9', title: 'Downward Curves (L)', type: 'STROKES', strokes: ['s_l', 'p', 'b'] },
  { id: '1.10', title: 'Circle Vowels', type: 'STROKES', strokes: ['a_vowel', 'e_vowel'] },
  { id: '1.11', title: 'The "Big 4" Words', type: 'BIG_WORDS', strokes: ['the', 'and', 'of', 'that'] },
  { id: '1.13', title: 'Phonetic Decoding', type: 'PHONETICS' }
];

const UNIT_1_MENU_ITEMS = [
    { id: '1.1', title: 'Lesson 1.1: Alphabet Proportions', description: 'The fundamental shapes and their sizes.', startIndex: 0 },
    { id: '1.2', title: 'Lesson 1.2: The "Big 4"', description: 'High-frequency brief forms.', startIndex: 11 },
    { id: '1.3', title: 'Lesson 1.3: Phonetics', description: 'Decoding shorthand sounds.', startIndex: 12 }
];

const PHONETIC_CHALLENGES = [
  { 
    word: "Aim", 
    roman: "A - M", 
    strokes: ['a_vowel', 'm'], 
    distractors: ["A - I - M", "A - M - E"],
    hint: "Silent 'i'. Just the vowel A and M."
  },
  { 
    word: "Knee", 
    roman: "N - E", 
    strokes: ['n', 'e_vowel'], 
    distractors: ["K - N - E", "N - I - E"],
    hint: "Silent 'k'. N followed by E circle." 
  },
  { 
    word: "Day", 
    roman: "D - A", 
    strokes: ['d', 'a_vowel'], 
    distractors: ["D - A - Y", "D - E"],
    hint: "The 'y' makes the A sound long."
  },
  { 
    word: "Me", 
    roman: "M - E", 
    strokes: ['m', 'e_vowel'], 
    distractors: ["M - E - E", "M - I"],
    hint: "Simple M line plus E circle."
  },
  {
    word: "Ray", 
    roman: "R - A", 
    strokes: ['r', 'a_vowel'],
    distractors: ["R - A - Y", "R - E"],
    hint: "R dish plus A circle."
  }
];

// Unit 2 Lesson 1 Constants
const U2L1_TILES = ['the', 'a', 'i', 'you', 'he', 'it'];

// Helper to interpolate path for U2L1 Morph
const calculateMorphPath = (t: number, type: 'pr' | 'br') => {
    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
    if (type === 'pr') {
        const joinX = lerp(45, 60, t); 
        const joinY = lerp(65, 60, t); 
        const cp1x = lerp(35, 30, t);
        const cp1y = lerp(50, 60, t); 
        const cp2x = lerp(60, 70, t);
        const cp2y = lerp(70, 50, t);
        return `M 55 30 Q ${cp1x} ${cp1y} ${joinX} ${joinY} Q ${cp2x} ${cp2y} 85 50`;
    }
    if (type === 'br') {
        const joinX = lerp(40, 60, t);
        const joinY = lerp(85, 80, t);
        const cp1x = lerp(20, 20, t);
        const cp1y = lerp(50, 70, t);
        const cp2x = lerp(60, 75, t);
        const cp2y = lerp(90, 65, t);
        return `M 65 15 Q ${cp1x} ${cp1y} ${joinX} ${joinY} Q ${cp2x} ${cp2y} 85 65`;
    }
    return '';
}

const U4_REVIEW_DATA = [
    {
        id: 'rev1',
        sentence: "The company was declared ___ after failing to pay creditors.",
        targetId: 'bankrupt',
        options: ['bankrupt', 'liabilities', 'amortization', 'transaction']
    },
    {
        id: 'rev2',
        sentence: "The ___ lists all assets and liabilities at a specific point in time.",
        targetId: 'balance_sheet',
        options: ['balance_sheet', 'net_worth', 'cash_value', 'capital_surplus']
    },
    {
        id: 'rev3',
        sentence: "We must account for the ___ of the machinery over 5 years.",
        targetId: 'depreciation',
        options: ['depreciation', 'interest', 'compound_interest', 'transaction']
    },
    {
        id: 'rev4',
        sentence: "Current assets minus current ___ equals working capital.",
        targetId: 'liabilities',
        options: ['liabilities', 'net_worth', 'rate_interest', 'amortization']
    },
    {
        id: 'rev5',
        sentence: "The ___ of the loan was set at 5%.",
        targetId: 'rate_interest',
        options: ['rate_interest', 'cash_value', 'balance_sheet', 'bankrupt']
    }
];

const LessonModule: React.FC<LessonModuleProps> = ({ 
    progress, 
    onComplete, 
    onSubLessonComplete,
    onExit, 
    onProgressUpdate, 
    unitId = 'unit1',
    isAdmin = false,
    completedUnits = []
}) => {
  // Shared State
  const [internalView, setInternalView] = useState<'MENU' | 'LESSON'>('MENU');
  
  // ---- UNIT 3 State ----
  const [activeLesson, setActiveLesson] = useState<LessonStructure | null>(null);
  const [selectedWordId, setSelectedWordId] = useState<string | null>(null);
  const [activeExerciseIndex, setActiveExerciseIndex] = useState(0);
  const [transcriptionInput, setTranscriptionInput] = useState("");
  const [showAnswerKey, setShowAnswerKey] = useState(false);
  const [flippedCards, setFlippedCards] = useState<Record<string, boolean>>({});
  
  // ---- FINAL EXAM STATE ----
  const [examPhase, setExamPhase] = useState<'START' | 'QUIZ' | 'RESULT'>('START');
  const [examQIdx, setExamQIdx] = useState(0);
  const [examScore, setExamScore] = useState(0);
  const [examSelection, setExamSelection] = useState<string | null>(null);
  const [examInput, setExamInput] = useState('');

  // ---- UNIT 3 Capstone State ----
  const [u3CapstonePhase, setU3CapstonePhase] = useState<'START' | 'QUESTION' | 'RESULT'>('START');
  const [u3CapstoneQIdx, setU3CapstoneQIdx] = useState(0);
  const [u3CapstoneScore, setU3CapstoneScore] = useState(0);
  const [u3CapstoneSelection, setU3CapstoneSelection] = useState<string | null>(null);
  const [u3CapstoneInput, setU3CapstoneInput] = useState('');

  // ---- UNIT 3 Lesson 4 State ----
  const [contextLevel, setContextLevel] = useState(0);
  const [contextScore, setContextScore] = useState(0);
  const [contextSelection, setContextSelection] = useState<string | null>(null);
  const [contextComplete, setContextComplete] = useState(false);

  // ---- UNIT 4 Lesson 1 (Rapid Review) State ----
  const [u4ReviewPhase, setU4ReviewPhase] = useState<'START' | 'DRILL' | 'SUMMARY'>('START');
  const [u4ReviewIndex, setU4ReviewIndex] = useState(0);
  const [u4ReviewRevealed, setU4ReviewRevealed] = useState(false);
  const [u4ReviewScore, setU4ReviewScore] = useState(0);
  const [u4LastDraw, setU4LastDraw] = useState<string | null>(null);

  // ---- UNIT 4 Lesson 2/3/5 (Vocab) State ----
  const [u4VocabView, setU4VocabView] = useState<'DASHBOARD' | 'DETAIL' | 'PRACTICE'>('DASHBOARD');
  const [u4SelectedTermId, setU4SelectedTermId] = useState<string | null>(null);
  const [u4HoverLabel, setU4HoverLabel] = useState<string | null>(null);
  const [u4PracticeReveal, setU4PracticeReveal] = useState(false);

  // ---- UNIT 4 Lesson 4: Financial Vocab Review State ----
  const [u4ReviewQIdx, setU4ReviewQIdx] = useState(0);
  const [u4ReviewQuizScore, setU4ReviewQuizScore] = useState(0);
  const [u4ReviewSelection, setU4ReviewSelection] = useState<string | null>(null);
  const [u4ReviewQuizPhase, setU4ReviewQuizPhase] = useState<'START' | 'QUIZ' | 'COMPLETE'>('START');

  // ---- UNIT 4 Lesson 6: Capstone State ----
  const [u4CapstonePhase, setU4CapstonePhase] = useState<'START' | 'QUESTION' | 'RESULT'>('START');
  const [u4CapstoneQIdx, setU4CapstoneQIdx] = useState(0);
  const [u4CapstoneScore, setU4CapstoneScore] = useState(0);
  const [u4CapstoneSelection, setU4CapstoneSelection] = useState<string | null>(null);
  const [u4CapstoneInput, setU4CapstoneInput] = useState('');

  // ---- UNIT 1 State ----
  const [currentSubUnitIdx, setCurrentSubUnitIdx] = useState(0);
  const [subUnitPhase, setSubUnitPhase] = useState<Phase>('ANIMATION');
  const [currentStrokeIdx, setCurrentStrokeIdx] = useState(0); 
  const [practiceCount, setPracticeCount] = useState(0);
  const [practiceDrawings, setPracticeDrawings] = useState<string[]>([]);
  const [quizQueue, setQuizQueue] = useState<string[]>([]); 
  const [currentQuizIndex, setCurrentQuizIndex] = useState(0);
  const [quizSelection, setQuizSelection] = useState<string | null>(null);

  // ---- UNIT 2 Lesson 1 (Connectors moved to 2.3) State ----
  const [u2Unlocked, setU2Unlocked] = useState<string[]>([]);
  const [u2Phase, setU2Phase] = useState<'ANIMATION' | 'CONTEXT' | 'TRACE'>('ANIMATION');
  const [u2TraceCount, setU2TraceCount] = useState(0);

  // ---- UNIT 2 Lesson 2 State ----
  const [thPhase, setThPhase] = useState<'EXPLORE' | 'GAME'>('EXPLORE');
  const [activeBranch, setActiveBranch] = useState<string | null>(null);
  const [showGeometry, setShowGeometry] = useState(false);
  const [thGameScore, setThGameScore] = useState(0);
  const [thGameRound, setThGameRound] = useState(0);
  const [thGameTarget, setThGameTarget] = useState<string | null>(null);

  // ---- UNIT 2 Lesson 4: Speed Drills ----
  const [sprintPhase, setSprintPhase] = useState<'PREP' | 'VIEW' | 'DRAW' | 'RESULT' | 'SUMMARY'>('PREP');
  const [sprintQueue, setSprintQueue] = useState<string[]>([]);
  const [currentSprintIndex, setCurrentSprintIndex] = useState(0);
  const [sprintTimeLeft, setSprintTimeLeft] = useState(5);
  const [sprintScore, setSprintScore] = useState(0);
  const [sprintInkOpacity, setSprintInkOpacity] = useState(1);
  const sprintIntervalRef = useRef<any>(null);

  // ---- UNIT 2 Lesson 5: Prefixes & Suffixes ----
  const [psPhase, setPsPhase] = useState<'PREFIX' | 'SUFFIX' | 'DASHBOARD'>('PREFIX');
  const [prefixStep, setPrefixStep] = useState<'FULL' | 'STRIKE' | 'BRIEF'>('FULL');
  const [suffixStep, setSuffixStep] = useState<'ROOT' | 'ADD' | 'COMPLETE'>('ROOT');

  // ---- UNIT 2 Capstone State ----
  const [capstonePhase, setCapstonePhase] = useState<'START' | 'QUESTION' | 'RESULT'>('START');
  const [capstoneQIdx, setCapstoneQIdx] = useState(0);
  const [capstoneScore, setCapstoneScore] = useState(0);
  const [capstoneSelection, setCapstoneSelection] = useState<string | null>(null);
  const [capstoneInput, setCapstoneInput] = useState('');

  // ---- UNIT 2 Lesson 1 (New Blends) State ----
  const [blendLessonPhase, setBlendLessonPhase] = useState<'MORPH' | 'DRILL'>('MORPH');
  const [morphStep, setMorphStep] = useState<'SEPARATE' | 'JOINED' | 'SMOOTHING' | 'CONTEXT'>('SEPARATE');
  const [activeBlend, setActiveBlend] = useState<'pr' | 'br'>('pr');
  const [morphValue, setMorphValue] = useState(0);
  
  // Drill Timer State
  const drillStartTime = useRef<number>(0);
  const [drillTime, setDrillTime] = useState<number | null>(null);
  const [drillComplete, setDrillComplete] = useState(false);

  // ---- UNIT 1 Phonetics State ----
  const [phoneticPhase, setPhoneticPhase] = useState<'DECODE' | 'BUILD'>('DECODE');
  const [phoneticWordIdx, setPhoneticWordIdx] = useState(0);
  const [phoneticBuilder, setPhoneticBuilder] = useState<string[]>([]);
  
  // ---- UNIT 3 Lesson 2 (Bingo) State ----
  const [bingoGrid, setBingoGrid] = useState<string[]>([]);
  const [bingoQueue, setBingoQueue] = useState<string[]>([]);
  const [bingoFound, setBingoFound] = useState<string[]>([]);
  const [bingoWrong, setBingoWrong] = useState<string | null>(null);
  const [bingoComplete, setBingoComplete] = useState(false);

  // ---- Shared Feedback/Canvas State ----
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [clearTrigger, setClearTrigger] = useState(0);
  const [canvasData, setCanvasData] = useState<string | null>(null);

  // ---- HOOKS ----
  const currentExercises = useMemo(() => {
    if (!activeLesson) return [];
    if (activeLesson.id === 'unit3-1' && selectedWordId) {
        return activeLesson.exercises.filter(ex => ex.targetId === selectedWordId);
    }
    return activeLesson.exercises;
  }, [activeLesson, selectedWordId]);

  const subUnit = LESSON_1_STRUCTURE[currentSubUnitIdx];

  const lessonStroke = useMemo(() => {
    if (!subUnit.strokes) return undefined;
    const id = subUnit.strokes[currentStrokeIdx];
    return GREGG_ALPHABET.find(s => s.id === id);
  }, [subUnit, currentStrokeIdx]);

  const currentQuizStrokeId = useMemo(() => {
     if (quizQueue.length === 0) return null;
     return quizQueue[currentQuizIndex];
  }, [quizQueue, currentQuizIndex]);

  const currentQuizStroke = useMemo(() => 
    GREGG_ALPHABET.find(s => s.id === currentQuizStrokeId), 
  [currentQuizStrokeId]);

  const quizOptions = useMemo(() => {
    if (!currentQuizStroke || subUnitPhase !== 'QUIZ') return [];
    const distractors = GREGG_ALPHABET.filter(s => s.id !== currentQuizStroke.id)
                                      .sort(() => 0.5 - Math.random())
                                      .slice(0, 2);
    return [currentQuizStroke, ...distractors].sort(() => 0.5 - Math.random());
  }, [currentQuizStroke?.id, subUnitPhase]);

  const currentPhoneticChallenge = PHONETIC_CHALLENGES[phoneticWordIdx];

  const phoneticPoolIds = useMemo(() => {
    if (!currentPhoneticChallenge) return [];
    const correctStrokes = currentPhoneticChallenge.strokes;
    const distractors = GREGG_ALPHABET
        .filter(s => !correctStrokes.includes(s.id))
        .sort(() => 0.5 - Math.random())
        .slice(0, 4)
        .map(s => s.id);
    return [...correctStrokes, ...distractors].sort(() => 0.5 - Math.random());
  }, [currentPhoneticChallenge]);

  // Effects
  useEffect(() => {
    if (subUnitPhase !== 'QUIZ') {
        setPracticeCount(0);
        setPracticeDrawings([]);
        setFeedback(null);
        setClearTrigger(prev => prev + 1);
    }
    if (subUnit.type === 'PHONETICS') {
        setPhoneticWordIdx(0);
        setPhoneticPhase('DECODE');
        setPhoneticBuilder([]);
    }
  }, [currentSubUnitIdx, currentStrokeIdx, subUnitPhase]);
  
  useEffect(() => {
      if (activeLesson?.id === 'unit3-2' && internalView === 'LESSON' && bingoGrid.length === 0) {
          const allStrokes = [...GREGG_ALPHABET].sort(() => 0.5 - Math.random());
          const gridStrokes = allStrokes.slice(0, 16).map(s => s.id);
          setBingoGrid(gridStrokes);
          const targets = [...gridStrokes].sort(() => 0.5 - Math.random()).slice(0, 8);
          setBingoQueue(targets);
          setBingoFound([]);
          setBingoComplete(false);
      }
      if (activeLesson?.id === 'unit3-3' && internalView === 'LESSON') {
          // Reset flips when entering Lesson 3.3
          setFlippedCards({});
      }
  }, [activeLesson, internalView, bingoGrid.length]);

  useEffect(() => {
    return () => clearInterval(sprintIntervalRef.current);
  }, []);

  useEffect(() => {
      setQuizSelection(null);
  }, [currentQuizIndex]);

  // Helper Functions
  const generateQuizQueue = (targetId: string) => {
    const queue = [targetId];
    const learnedCandidates = progress
        .filter(p => p.level > 0 && p.strokeId !== targetId)
        .map(p => p.strokeId);
    if (learnedCandidates.length > 0) {
        queue.push(learnedCandidates[Math.floor(Math.random() * learnedCandidates.length)]);
    }
    return queue;
  };

  const nextUnit = () => {
    if (currentSubUnitIdx < LESSON_1_STRUCTURE.length - 1) {
      setCurrentSubUnitIdx(prev => prev + 1);
      setCurrentStrokeIdx(0);
      setSubUnitPhase('ANIMATION');
    } else {
       onComplete('unit1');
    }
  };

  const nextPhase = () => {
    if (subUnit.type === 'STROKES' || subUnit.type === 'BIG_WORDS') {
      if (subUnitPhase === 'ANIMATION') setSubUnitPhase('TRACE');
      else if (subUnitPhase === 'TRACE') setSubUnitPhase('PRACTICE');
      else if (subUnitPhase === 'PRACTICE') {
          if (lessonStroke) {
            setQuizQueue(generateQuizQueue(lessonStroke.id));
            setCurrentQuizIndex(0);
          }
          setSubUnitPhase('QUIZ');
      }
      else if (subUnitPhase === 'QUIZ') {
        if (subUnit.strokes && currentStrokeIdx < subUnit.strokes.length - 1) {
          setCurrentStrokeIdx(prev => prev + 1);
          setSubUnitPhase('ANIMATION');
        } else {
          if (subUnit.type === 'BIG_WORDS') {
              setSubUnitPhase('DASHBOARD');
          } else {
              nextUnit();
          }
        }
      }
    } else {
      nextUnit();
    }
  };

  const jumpToStroke = (strokeId: string) => {
    const unitIdx = LESSON_1_STRUCTURE.findIndex(u => u.strokes?.includes(strokeId));
    if (unitIdx !== -1) {
      const strokeIdx = LESSON_1_STRUCTURE[unitIdx].strokes!.indexOf(strokeId);
      setCurrentSubUnitIdx(unitIdx);
      setCurrentStrokeIdx(strokeIdx);
      setSubUnitPhase('ANIMATION'); 
    }
  };

  const goToOverview = () => {
    if (subUnit.type === 'BIG_WORDS') {
      setSubUnitPhase('DASHBOARD');
    } else {
      setCurrentSubUnitIdx(0);
    }
  };

  // =========================================================
  // FINAL EXAM LOGIC (Unit ID: final_exam)
  // =========================================================
  if (unitId === 'final_exam') {
      const FINAL_EXAM_DATA = [
          { id: 'ex1', type: 'MC_STROKE', prompt: "Identify the stroke: T", targetId: 't', options: ['t', 'd', 'sh', 'ch'] },
          { id: 'ex2', type: 'MC_STROKE', prompt: "Identify the stroke: F", targetId: 'f', options: ['f', 'v', 'p', 'b'] },
          { id: 'ex3', type: 'MC_STROKE', prompt: "Identify the stroke: G", targetId: 'g', options: ['g', 'k', 'r', 'l'] },
          { id: 'ex4', type: 'MC_STROKE', prompt: "Identify the stroke: O (Vowel)", targetId: 'o', options: ['o', 'u', 'a_vowel', 'e_vowel'] },
          { id: 'ex5', type: 'MC_STROKE', prompt: "Identify the vowel: A", targetId: 'a_vowel', options: ['a_vowel', 'e_vowel', 'o', 'u'] },
          
          { id: 'ex6', type: 'MC_BLEND', prompt: "Which represents the PR Blend?", render: () => (
              <svg viewBox="0 0 100 100" className="w-16 h-16 stroke-slate-800 dark:stroke-slate-200 fill-none stroke-[3]"><path d={BLEND_LESSON_DATA.pr.blended}/></svg>
          ), options: ['PR', 'BR', 'PL', 'TR'], answer: 'PR' },
          
          { id: 'ex7', type: 'MC_FAMILY', prompt: "Which stroke represents 'That'?", targetId: 'that', options: ['that', 'this', 'they', 'the'] },
          { id: 'ex8', type: 'MC_BRIEF', prompt: "Brief Form for 'You'", targetId: 'you', options: ['you', 'i', 'a', 'he'] },
          { id: 'ex9', type: 'MC_AFFIX', prompt: "The prefix 'For-' is represented by:", targetId: 'f', options: ['f', 'v', 'pr', 'br'] },
          { id: 'ex10', type: 'CONTEXT', prompt: "Fill in the blank: 'I [Can] go.'", targetId: 'k', word: 'Can', options: ['k', 'g', 'r'] },

          { id: 'ex11', type: 'MC_BRIEF', prompt: "Brief Form for 'Time'", targetId: 'time', options: ['time', 'told', 'tomorrow'] },
          { id: 'ex12', type: 'ALPHABETIC', prompt: "The letter 'R' stands for:", targetId: 'r', options: ['Are', 'Can', 'Will'], answer: 'Are' },
          { id: 'ex13', type: 'CONTEXT', prompt: "Fill in the blank: 'He [Will] be.'", targetId: 'l', word: 'Will', options: ['l', 'r', 'k'] },
          { id: 'ex14', type: 'MC_BRIEF', prompt: "Brief Form for 'Work'", targetId: 'work', options: ['work', 'word', 'world'] },
          { id: 'ex15', type: 'TRANSCRIPTION', prompt: "Transcribe: 'World'", targetId: 'world', answer: 'world' },

          { id: 'ex16', type: 'MC_VOCAB', prompt: "Identify: 'Bankrupt'", targetId: 'bankrupt', options: ['bankrupt', 'liabilities', 'capital_surplus'] },
          { id: 'ex17', type: 'MC_VOCAB', prompt: "Identify: 'Agreement'", targetId: 'agreement', options: ['agreement', 'aggressor', 'allegation'] },
          { id: 'ex18', type: 'CONTEXT', prompt: "Assets and [Liabilities]", targetId: 'liabilities', word: 'Liabilities', options: ['liabilities', 'net_worth', 'depreciation'] },
          { id: 'ex19', type: 'MC_VOCAB', prompt: "Identify: 'Transaction'", targetId: 'transaction', options: ['transaction', 'amortization', 'interest'] },
          { id: 'ex20', type: 'TRANSCRIPTION', prompt: "Transcribe: 'Appeal'", targetId: 'appeal', answer: 'appeal' },
      ];

      const currentQ = FINAL_EXAM_DATA[examQIdx];
      const findStroke = (id: string) => {
          return GREGG_ALPHABET.find(s => s.id === id) || 
                 [...FINANCIAL_VOCAB_DATA, ...FINANCIAL_VOCAB_II_DATA, ...LEGAL_VOCAB_DATA].find(s => s.id === id) ||
                 TH_FAMILY_DATA.variants.find(v => v.id === id);
      };

      const handleExamSubmit = () => {
          let isCorrect = false;
          if (currentQ.type.startsWith('MC_') || currentQ.type === 'CONTEXT') {
              if (currentQ.type === 'MC_BLEND' || currentQ.type === 'ALPHABETIC') {
                 isCorrect = examSelection === currentQ.answer;
              } else {
                 isCorrect = examSelection === currentQ.targetId;
              }
          } else if (currentQ.type === 'TRANSCRIPTION') {
              isCorrect = examInput.trim().toLowerCase() === currentQ.answer.toLowerCase();
          }

          if (isCorrect) {
              setExamScore(s => s + 1);
              setFeedback("Correct!");
          } else {
              setFeedback("Incorrect.");
          }

          setTimeout(() => {
              setFeedback(null);
              setExamSelection(null);
              setExamInput('');
              if (examQIdx < FINAL_EXAM_DATA.length - 1) {
                  setExamQIdx(prev => prev + 1);
              } else {
                  setExamPhase('RESULT');
              }
          }, 1000);
      };

      if (examPhase === 'START') {
          return (
              <div className="flex flex-col items-center justify-center h-full max-w-lg mx-auto py-12 px-4 text-center animate-in fade-in">
                  <div className="w-24 h-24 bg-yellow-100 dark:bg-yellow-900/30 rounded-full flex items-center justify-center mb-6 border-4 border-yellow-200 dark:border-yellow-800">
                      <svg className="w-12 h-12 text-yellow-600 dark:text-yellow-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                         <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                  </div>
                  <h2 className="text-4xl font-black text-slate-900 dark:text-white mb-4">Final Certification Exam</h2>
                  <p className="text-slate-500 mb-8 text-lg">
                      20 comprehensive questions covering Units 1 through 4.
                      <br/>
                      <strong className="text-yellow-600 block mt-2">Pass Mark: 80% (16/20)</strong>
                  </p>
                  <button onClick={() => setExamPhase('QUIZ')} className="px-10 py-4 bg-yellow-500 hover:bg-yellow-600 text-white font-bold rounded-2xl shadow-xl shadow-yellow-500/30 transition-all active:scale-95 text-xl">
                     Start Exam
                  </button>
                  <button onClick={onExit} className="mt-8 text-slate-400 hover:text-slate-600">Cancel</button>
              </div>
          );
      }

      if (examPhase === 'RESULT') {
          const passed = examScore >= 16;
          return (
             <div className="flex flex-col items-center justify-center h-full py-12 px-4 text-center animate-in zoom-in">
                 <div className={`w-32 h-32 rounded-full flex items-center justify-center mb-6 ${passed ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600' : 'bg-rose-100 dark:bg-rose-900/30 text-rose-600'}`}>
                     {passed ? (
                         <svg className="w-16 h-16" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                     ) : (
                         <span className="text-4xl font-black">{Math.round((examScore / 20) * 100)}%</span>
                     )}
                 </div>
                 <h2 className="text-4xl font-black text-slate-900 dark:text-white mb-4">{passed ? "Certified!" : "Review Required"}</h2>
                 <p className="text-slate-500 mb-8 max-w-sm">
                     {passed 
                         ? "Congratulations! You have successfully completed the GreggMaster Shorthand Course."
                         : `You scored ${examScore}/20. You need 16/20 to pass. Keep practicing!`}
                 </p>
                 <button onClick={onExit} className="btn-primary">
                     Return to Dashboard
                 </button>
             </div>
          );
      }

      return (
          <div className="max-w-3xl mx-auto py-8 px-4 h-full flex flex-col items-center">
              <div className="w-full flex justify-between items-center mb-8">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Question {examQIdx + 1} / 20</span>
                  <div className="w-32 h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div className="h-full bg-yellow-500 transition-all duration-500" style={{ width: `${((examQIdx + 1) / 20) * 100}%` }}></div>
                  </div>
              </div>

              <div className="w-full max-w-xl bg-white dark:bg-slate-900 rounded-3xl shadow-xl p-10 border border-slate-100 dark:border-slate-800 flex flex-col items-center animate-in slide-in-from-right duration-300">
                  <h3 className="text-2xl font-bold text-slate-800 dark:text-white mb-8 text-center">{currentQ.prompt}</h3>
                  
                  {currentQ.render && (
                      <div className="mb-6">{currentQ.render()}</div>
                  )}

                  {currentQ.type === 'CONTEXT' && (
                     <div className="text-2xl font-serif text-slate-700 dark:text-slate-300 mb-8 italic text-center">
                         "{currentQ.prompt.replace('[', '').replace(']', '')}"
                     </div>
                  )}

                  {(currentQ.type.startsWith('MC_STROKE') || currentQ.type === 'MC_VOCAB' || currentQ.type === 'MC_BRIEF' || currentQ.type === 'MC_FAMILY') && (
                      <div className="w-32 h-32 mb-8 flex items-center justify-center bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
                           <svg viewBox="0 0 100 100" className="w-24 h-24 stroke-indigo-600 dark:stroke-indigo-400 fill-none stroke-[3]">
                               <path d={(findStroke(currentQ.targetId) as any)?.path || (findStroke(currentQ.targetId) as any)?.fullPath} />
                           </svg>
                      </div>
                  )}

                  {(currentQ.type.startsWith('MC_') || currentQ.type === 'CONTEXT' || currentQ.type === 'ALPHABETIC') && (
                      <div className="grid grid-cols-2 gap-4 w-full">
                          {currentQ.options?.map((opt, idx) => {
                              const isString = currentQ.type === 'MC_BLEND' || currentQ.type === 'ALPHABETIC' || currentQ.type === 'CONTEXT';
                              const stroke = !isString ? findStroke(opt) : null;
                              
                              return (
                                  <button 
                                     key={idx}
                                     onClick={() => setExamSelection(opt)}
                                     className={`
                                         p-4 rounded-xl border-2 transition-all flex flex-col items-center justify-center gap-2 min-h-[80px]
                                         ${examSelection === opt
                                             ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-900/20' 
                                             : 'border-slate-200 dark:border-slate-700 hover:border-indigo-300'
                                         }
                                     `}
                                  >
                                      {stroke ? (
                                         <svg viewBox="0 0 100 100" className="w-12 h-12 fill-none stroke-[3] stroke-slate-800 dark:stroke-slate-200">
                                             <path d={(stroke as any).path || (stroke as any).fullPath} />
                                         </svg>
                                      ) : (
                                          <span className="font-bold text-slate-800 dark:text-white">{opt}</span>
                                      )}
                                      {!stroke && currentQ.type !== 'CONTEXT' && <span className="text-xs text-slate-400">{stroke ? '' : ''}</span>}
                                  </button>
                              );
                          })}
                      </div>
                  )}

                  {currentQ.type === 'TRANSCRIPTION' && (
                      <div className="flex flex-col items-center w-full">
                          <div className="w-64 h-40 bg-slate-50 dark:bg-slate-800 rounded-2xl border-2 border-slate-200 dark:border-slate-700 flex items-center justify-center mb-8">
                              <svg viewBox="0 0 160 140" className="w-48 h-48 fill-none stroke-[3] stroke-slate-800 dark:stroke-slate-200">
                                  <path d={(findStroke(currentQ.targetId) as any)?.path} />
                              </svg>
                          </div>
                          <input 
                             type="text" 
                             value={examInput}
                             onChange={(e) => setExamInput(e.target.value)}
                             placeholder="Type the word..."
                             className="w-full text-center text-3xl font-black py-4 border-b-2 border-slate-200 dark:border-slate-700 bg-transparent focus:border-indigo-600 focus:outline-none dark:text-white mb-2"
                             autoFocus
                             onKeyDown={(e) => e.key === 'Enter' && handleExamSubmit()}
                          />
                      </div>
                  )}

                  {feedback && (
                      <div className={`mt-8 font-bold text-xl animate-bounce ${feedback === 'Correct!' ? 'text-emerald-500' : 'text-rose-500'}`}>
                          {feedback}
                      </div>
                  )}

                  <button 
                     onClick={handleExamSubmit}
                     disabled={!!feedback || ((currentQ.type.startsWith('MC_') || currentQ.type === 'CONTEXT' || currentQ.type === 'ALPHABETIC') && !examSelection) || (currentQ.type === 'TRANSCRIPTION' && !examInput)}
                     className="mt-8 w-full btn-primary disabled:opacity-50"
                  >
                      Submit Answer
                  </button>
              </div>
          </div>
      );
  }

  if (internalView === 'MENU') {
      let menuTitle = 'Unit 1: Beginner';
      let menuItems: any[] = [];

      if (unitId === 'unit4') {
          menuTitle = 'Unit 4: Professional Dictation';
          menuItems = UNIT_4_MANIFEST.map((m, i) => ({ 
            id: m.id, 
            title: m.title, 
            description: m.description, 
            locked: !isAdmin && i > 0 && !completedUnits.includes(UNIT_4_MANIFEST[i-1].id),
            complete: completedUnits.includes(m.id),
            onClick: () => {
                 setActiveLesson(m.content);
                 setInternalView('LESSON');
                 if (m.id === 'unit4-1') {
                     setU4ReviewPhase('START');
                     setU4ReviewIndex(0);
                     setU4ReviewScore(0);
                     setU4ReviewRevealed(false);
                     setU4LastDraw(null);
                     setFeedback(null);
                 }
                 if (m.id === 'unit4-2' || m.id === 'unit4-3' || m.id === 'unit4-5') {
                     setU4VocabView('DASHBOARD');
                     setU4SelectedTermId(null);
                 }
                 if (m.id === 'unit4-4') {
                    setU4ReviewQIdx(0);
                    setU4ReviewQuizScore(0);
                    setU4ReviewSelection(null);
                    setU4ReviewQuizPhase('START');
                    setFeedback(null);
                 }
                 if (m.id === 'unit4-6') {
                    setU4CapstonePhase('START');
                    setU4CapstoneQIdx(0);
                    setU4CapstoneScore(0);
                    setU4CapstoneSelection(null);
                    setU4CapstoneInput('');
                    setFeedback(null);
                 }
            }
          }));
      } else if (unitId === 'unit3') {
          menuTitle = 'Unit 3: Brief Forms';
          menuItems = UNIT_3_MANIFEST.map((m, i) => ({ 
            id: m.id, 
            title: m.title, 
            description: m.description, 
            locked: !isAdmin && i > 0 && !completedUnits.includes(UNIT_3_MANIFEST[i-1].id),
            complete: completedUnits.includes(m.id),
            onClick: () => {
                 setActiveLesson(m.content);
                 setSelectedWordId(null);
                 setActiveExerciseIndex(0);
                 if (m.id === 'unit3-2') { setBingoGrid([]); }
                 if (m.id === 'unit3-4') { 
                     setContextLevel(0); 
                     setContextScore(0); 
                     setContextComplete(false); 
                     setContextSelection(null); 
                     setFeedback(null);
                 }
                 if (m.id === 'unit3-5') {
                     setU3CapstonePhase('START');
                     setU3CapstoneQIdx(0);
                     setU3CapstoneScore(0);
                     setU3CapstoneSelection(null);
                     setU3CapstoneInput('');
                     setFeedback(null);
                 }
                 setInternalView('LESSON');
            }
          }));
      } else if (unitId === 'unit2') {
          menuTitle = 'Unit 2: Intermediate';
          menuItems = UNIT_2_MANIFEST.map((m, i) => ({ 
            id: m.id, 
            title: m.title, 
            description: m.description, 
            locked: !isAdmin && i > 0 && !completedUnits.includes(UNIT_2_MANIFEST[i-1].id),
            complete: completedUnits.includes(m.id),
            onClick: () => {
                 setActiveLesson(m.content);
                 setInternalView('LESSON');
                 if (m.id === 'unit2-1') {
                    setBlendLessonPhase('MORPH');
                    setMorphStep('SEPARATE');
                    setMorphValue(0);
                    setActiveBlend('pr');
                 }
                 if (m.id === 'unit2-2') {
                    setThPhase('EXPLORE');
                    setActiveBranch(null);
                    setShowGeometry(false);
                 }
                 if (m.id === 'unit2-3') {
                    setU2Unlocked(completedUnits.includes('unit2-3') ? U2L1_TILES : []);
                    setSelectedWordId(null);
                    setU2Phase('ANIMATION');
                 }
                 if (m.id === 'unit2-4') {
                    setSprintPhase('PREP');
                    setSprintQueue([...SPEED_DRILL_DATA].sort(() => 0.5 - Math.random()).slice(0, 10));
                    setCurrentSprintIndex(0);
                    setSprintScore(0);
                 }
                 if (m.id === 'unit2-5') {
                    setPsPhase('PREFIX');
                    setPrefixStep('FULL');
                 }
                 if (m.id === 'unit2-capstone') {
                    setCapstonePhase('START');
                    setCapstoneScore(0);
                    setCapstoneQIdx(0);
                 }
            }
          }));
      } else {
          menuTitle = 'Unit 1: Beginner';
          menuItems = UNIT_1_MENU_ITEMS.map((m, i) => ({
            id: m.id,
            title: m.title, 
            description: m.description, 
            locked: false, 
            complete: false,
            onClick: () => {
                setCurrentSubUnitIdx(m.startIndex);
                setCurrentStrokeIdx(0);
                if (LESSON_1_STRUCTURE[m.startIndex].type === 'BIG_WORDS') {
                    setSubUnitPhase('DASHBOARD');
                } else {
                    setSubUnitPhase('ANIMATION');
                }
                setInternalView('LESSON');
            }
        }));
      }

      return (
        <div className="max-w-4xl mx-auto py-8 px-4 h-full flex flex-col">
            <div className="flex justify-between items-center mb-8">
                <button onClick={onExit} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 flex items-center gap-1">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7 7-7" /></svg>
                    Back to Roadmap
                </button>
                <span className="text-xs font-bold text-indigo-500 uppercase tracking-widest bg-indigo-50 dark:bg-indigo-900/30 px-3 py-1 rounded-full border border-indigo-100 dark:border-indigo-900">
                    {menuTitle}
                </span>
            </div>
            <div className="grid gap-6">
                {menuItems.map((lesson, index) => (
                    <div 
                        key={lesson.id} 
                        className={`relative group p-6 rounded-2xl border transition-all ${lesson.locked 
                            ? 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 opacity-70' 
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:shadow-lg hover:border-indigo-400 dark:hover:border-indigo-600 cursor-pointer'
                        }`}
                        onClick={() => !lesson.locked && lesson.onClick()}
                    >
                        <div className="flex justify-between items-center">
                            <div className="flex items-center gap-4">
                                <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-lg font-bold ${
                                    lesson.locked 
                                        ? 'bg-slate-200 dark:bg-slate-800 text-slate-400' 
                                        : lesson.complete 
                                            ? 'bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600'
                                            : (lesson.id === 'unit2-capstone' || lesson.id === 'unit3-5' || lesson.id === 'unit4-6') ? 'bg-amber-100 dark:bg-amber-900/50 text-amber-600' : 'bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600'
                                }`}>
                                    {lesson.locked ? 'L' : (lesson.id === 'unit2-capstone' || lesson.id === 'unit3-5' || lesson.id === 'unit4-6') ? '★' : index + 1}
                                </div>
                                <div>
                                    <h3 className={`text-xl font-bold ${lesson.locked ? 'text-slate-400' : 'text-slate-800 dark:text-white'}`}>
                                        {lesson.title}
                                    </h3>
                                    <p className="text-sm text-slate-500 dark:text-slate-400">{lesson.description}</p>
                                </div>
                            </div>
                            {!lesson.locked && (
                                <button className={`px-4 py-2 rounded-lg font-bold text-sm ${lesson.complete ? 'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20' : 'text-slate-400 group-hover:text-indigo-600'}`}>
                                    {lesson.complete ? 'Review' : 'Start'}
                                </button>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
      );
  }

  if (unitId === 'unit3' || unitId === 'unit2' || unitId === 'unit4') {

    // --- UNIT 4 LESSON 6: CAPSTONE EXAM ---
    if (activeLesson?.id === 'unit4-6') {
        const U4_CAPSTONE_QUESTIONS = [
            {
                id: 'q1',
                type: 'RECOGNITION',
                prompt: "Identify the legal term:",
                targetId: 'aggressor',
                options: ['aggressor', 'agreement', 'allegation'],
                vocabSet: LEGAL_VOCAB_DATA
            },
            {
                id: 'q2',
                type: 'CONTEXT_FILL',
                prompt: "Fill in the blank:",
                sentence: "Current assets minus current ___ equals working capital.",
                targetId: 'liabilities',
                word: "liabilities",
                options: ['liabilities', 'bankrupt', 'amortization'],
                vocabSet: FINANCIAL_VOCAB_II_DATA
            },
            {
                id: 'q3',
                type: 'TRANSCRIPTION',
                prompt: "Transcribe the following term:",
                word: "Agreement",
                targetId: 'agreement',
                vocabSet: LEGAL_VOCAB_DATA
            },
            {
                id: 'q4',
                type: 'RECOGNITION',
                prompt: "Identify the financial term:",
                targetId: 'transaction',
                options: ['transaction', 'depreciation', 'amortization'],
                vocabSet: FINANCIAL_VOCAB_II_DATA
            },
            {
                id: 'q5',
                type: 'CONTEXT_FILL',
                prompt: "Fill in the blank:",
                sentence: "The judge ruled ___.",
                targetId: 'matter_law',
                word: "as a matter of law",
                options: ['matter_law', 'aforesaid', 'appeal'],
                vocabSet: LEGAL_VOCAB_DATA
            },
            {
                id: 'q6',
                type: 'TRANSCRIPTION',
                prompt: "Transcribe the following term:",
                word: "Depreciation",
                targetId: 'depreciation',
                vocabSet: FINANCIAL_VOCAB_II_DATA
            }
        ];

        const currentQ = U4_CAPSTONE_QUESTIONS[u4CapstoneQIdx];
        
        // Helper to find stroke data across all sets
        const findStroke = (id: string) => {
            return [...FINANCIAL_VOCAB_DATA, ...FINANCIAL_VOCAB_II_DATA, ...LEGAL_VOCAB_DATA].find(s => s.id === id);
        };

        const handleU4CapstoneSubmit = () => {
            let isCorrect = false;
            
            if (currentQ.type === 'RECOGNITION' || currentQ.type === 'CONTEXT_FILL') {
                isCorrect = u4CapstoneSelection === currentQ.targetId;
            } else if (currentQ.type === 'TRANSCRIPTION') {
                isCorrect = u4CapstoneInput.trim().toLowerCase() === currentQ.word.toLowerCase();
            }

            if (isCorrect) {
                setU4CapstoneScore(s => s + 1);
                setFeedback("Correct!");
            } else {
                setFeedback(`Incorrect. Answer: ${currentQ.word || findStroke(currentQ.targetId)?.word}`);
            }
            
            setTimeout(() => {
                setFeedback(null);
                setU4CapstoneSelection(null);
                setU4CapstoneInput('');
                
                if (u4CapstoneQIdx < U4_CAPSTONE_QUESTIONS.length - 1) {
                    setU4CapstoneQIdx(prev => prev + 1);
                } else {
                    setU4CapstonePhase('RESULT');
                }
            }, 1500);
        };

        if (u4CapstonePhase === 'START') {
           return (
               <div className="flex flex-col items-center justify-center h-full max-w-lg mx-auto py-12 px-4 text-center animate-in fade-in">
                   <div className="w-24 h-24 bg-purple-100 dark:bg-purple-900/30 rounded-full flex items-center justify-center mb-6 border-4 border-purple-200 dark:border-purple-800 animate-pulse">
                       <svg className="w-12 h-12 text-purple-600 dark:text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                       </svg>
                   </div>
                   <h2 className="text-4xl font-black text-slate-900 dark:text-white mb-4">Unit 4 Final Exam</h2>
                   <p className="text-slate-500 mb-8 text-lg">
                      Cumulative review of Financial and Legal vocabulary.
                      <br/>
                      <strong className="text-purple-600 block mt-2">100% Score Required to Pass.</strong>
                   </p>
                   <button onClick={() => setU4CapstonePhase('QUESTION')} className="px-10 py-4 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-2xl shadow-xl shadow-purple-500/30 transition-all active:scale-95 text-xl">
                      Begin Exam
                   </button>
                   <button onClick={() => setInternalView('MENU')} className="mt-8 text-slate-400 hover:text-slate-600">Cancel</button>
               </div>
           );
        }

        if (u4CapstonePhase === 'RESULT') {
           const passed = u4CapstoneScore === U4_CAPSTONE_QUESTIONS.length;
           return (
              <div className="flex flex-col items-center justify-center h-full py-12 px-4 text-center animate-in zoom-in">
                  <div className={`w-32 h-32 rounded-full flex items-center justify-center mb-6 ${passed ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600' : 'bg-rose-100 dark:bg-rose-900/30 text-rose-600'}`}>
                      {passed ? (
                          <svg className="w-16 h-16" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                      ) : (
                          <span className="text-4xl font-black">{Math.round((u4CapstoneScore / U4_CAPSTONE_QUESTIONS.length) * 100)}%</span>
                      )}
                  </div>
                  <h2 className="text-4xl font-black text-slate-900 dark:text-white mb-4">{passed ? "Unit 4 Mastered!" : "Review Required"}</h2>
                  <p className="text-slate-500 mb-8 max-w-sm">
                      {passed 
                          ? "You have demonstrated professional proficiency in financial and legal shorthand. You are ready for real-world dictation."
                          : "You need a perfect score to certify. Review the vocabulary lists and try again."}
                  </p>
                  {passed ? (
                      <button onClick={() => { onComplete('unit4'); setInternalView('MENU'); }} className="btn-primary bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/30">
                          Complete Course
                      </button>
                  ) : (
                      <div className="flex gap-4">
                          <button onClick={() => setInternalView('MENU')} className="px-6 py-3 rounded-xl font-bold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">Review Lessons</button>
                          <button onClick={() => { setU4CapstoneScore(0); setU4CapstoneQIdx(0); setU4CapstonePhase('QUESTION'); }} className="btn-primary">Retry Exam</button>
                      </div>
                  )}
              </div>
           );
        }

        return (
            <div className="max-w-3xl mx-auto py-8 px-4 h-full flex flex-col items-center">
                {/* Header */}
                <div className="w-full flex justify-between items-center mb-8">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Question {u4CapstoneQIdx + 1} / {U4_CAPSTONE_QUESTIONS.length}</span>
                    <div className="flex gap-1">
                        {U4_CAPSTONE_QUESTIONS.map((_, i) => (
                            <div key={i} className={`w-8 h-2 rounded-full ${i < u4CapstoneQIdx ? 'bg-emerald-500' : i === u4CapstoneQIdx ? 'bg-purple-500' : 'bg-slate-200 dark:bg-slate-700'}`}></div>
                        ))}
                    </div>
                </div>

                {/* Question Card */}
                <div className="w-full max-w-xl bg-white dark:bg-slate-900 rounded-3xl shadow-xl p-10 border border-slate-100 dark:border-slate-800 flex flex-col items-center animate-in slide-in-from-right duration-300">
                    <h3 className="text-2xl font-bold text-slate-800 dark:text-white mb-8 text-center">{currentQ.prompt}</h3>
                    
                    {currentQ.type === 'CONTEXT_FILL' && (
                        <div className="text-2xl font-serif text-slate-700 dark:text-slate-300 mb-8 italic text-center leading-relaxed">
                            "{currentQ.sentence.replace('___', '______')}"
                        </div>
                    )}

                    {(currentQ.type === 'RECOGNITION') && (
                       <div className="w-32 h-32 mb-8 flex items-center justify-center bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-inner">
                            <svg viewBox="0 0 160 140" className="w-24 h-24 stroke-indigo-600 dark:stroke-indigo-400 fill-none stroke-[3]">
                                <path d={findStroke(currentQ.targetId)?.path} />
                            </svg>
                       </div>
                    )}

                    {(currentQ.type === 'RECOGNITION' || currentQ.type === 'CONTEXT_FILL') && (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full">
                            {currentQ.options?.map((optId, idx) => {
                                const stroke = findStroke(optId);
                                return (
                                    <button 
                                       key={idx}
                                       onClick={() => setU4CapstoneSelection(optId)}
                                       className={`
                                           p-4 rounded-xl border-2 transition-all flex flex-col items-center justify-center gap-4 min-h-[120px]
                                           ${u4CapstoneSelection === optId
                                               ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-900/20' 
                                               : 'border-slate-200 dark:border-slate-700 hover:border-indigo-300'
                                           }
                                       `}
                                    >
                                        {currentQ.type === 'CONTEXT_FILL' && (
                                            <div className="w-20 h-20">
                                                <svg viewBox="0 0 160 140" className="w-full h-full fill-none stroke-[3] stroke-slate-800 dark:stroke-slate-200">
                                                    <path d={stroke?.path} />
                                                </svg>
                                            </div>
                                        )}
                                        {currentQ.type === 'RECOGNITION' && (
                                            <span className="text-lg font-bold text-slate-800 dark:text-white">{stroke?.word}</span>
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    )}

                    {currentQ.type === 'TRANSCRIPTION' && (
                        <div className="flex flex-col items-center w-full">
                            <div className="w-64 h-40 bg-slate-50 dark:bg-slate-800 rounded-2xl border-2 border-slate-200 dark:border-slate-700 flex items-center justify-center mb-8 shadow-inner">
                                <svg viewBox="0 0 160 140" className="w-48 h-48 fill-none stroke-[3] stroke-slate-800 dark:stroke-slate-200">
                                    <path d={findStroke(currentQ.targetId)?.path} />
                                </svg>
                            </div>
                            <input 
                               type="text" 
                               value={u4CapstoneInput}
                               onChange={(e) => setU4CapstoneInput(e.target.value)}
                               placeholder="Type the word..."
                               className="w-full text-center text-3xl font-black py-4 border-b-2 border-slate-200 dark:border-slate-700 bg-transparent focus:border-indigo-600 focus:outline-none dark:text-white mb-2"
                               autoFocus
                               onKeyDown={(e) => e.key === 'Enter' && handleU4CapstoneSubmit()}
                            />
                        </div>
                    )}

                    {feedback && (
                        <div className={`mt-8 font-bold text-xl animate-bounce ${feedback === 'Correct!' ? 'text-emerald-500' : 'text-rose-500'}`}>
                            {feedback}
                        </div>
                    )}

                    <button 
                       onClick={handleU4CapstoneSubmit}
                       disabled={!!feedback || (currentQ.type !== 'TRANSCRIPTION' && !u4CapstoneSelection) || (currentQ.type === 'TRANSCRIPTION' && !u4CapstoneInput)}
                       className="mt-8 w-full btn-primary disabled:opacity-50"
                    >
                        Submit Answer
                    </button>
                </div>
            </div>
        );
    }

    // --- UNIT 4 LESSON 4: FINANCIAL VOCABULARY REVIEW ---
    if (activeLesson?.id === 'unit4-4') {
        const currentQ = U4_REVIEW_DATA[u4ReviewQIdx];
        
        const handleReviewSelect = (selection: string) => {
            if (u4ReviewSelection) return;
            setU4ReviewSelection(selection);
            
            const correct = selection === currentQ.targetId;
            if (correct) {
                setU4ReviewQuizScore(s => s + 1);
                setFeedback("Correct!");
                onProgressUpdate(selection, true);
            } else {
                setFeedback("Incorrect.");
                onProgressUpdate(currentQ.targetId, false);
            }

            setTimeout(() => {
                setFeedback(null);
                setU4ReviewSelection(null);
                if (u4ReviewQIdx < U4_REVIEW_DATA.length - 1) {
                    setU4ReviewQIdx(i => i + 1);
                } else {
                    setU4ReviewQuizPhase('COMPLETE');
                    if (onSubLessonComplete) onSubLessonComplete('unit4-4');
                }
            }, 1500);
        };

        if (u4ReviewQuizPhase === 'START') {
            return (
                <div className="flex flex-col items-center justify-center h-full max-w-lg mx-auto py-12 px-4 text-center animate-in fade-in">
                    <div className="w-24 h-24 bg-indigo-100 dark:bg-indigo-900/30 rounded-full flex items-center justify-center mb-6">
                         <svg className="w-12 h-12 text-indigo-600 dark:text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                         </svg>
                    </div>
                    <h2 className="text-4xl font-black text-slate-900 dark:text-white mb-4">Financial Vocab Review</h2>
                    <p className="text-slate-500 mb-8 text-lg">
                        Test your knowledge of the financial terms from the previous lessons.
                        <br/>
                        <span className="text-indigo-600 font-bold block mt-2">Fill in the blank with the correct shorthand stroke.</span>
                    </p>
                    <button onClick={() => setU4ReviewQuizPhase('QUIZ')} className="px-10 py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl shadow-xl shadow-indigo-500/30 transition-all active:scale-95 text-xl">
                       Start Review
                    </button>
                    <button onClick={() => setInternalView('MENU')} className="mt-8 text-slate-400 hover:text-slate-600">Back</button>
                </div>
            );
        }

        if (u4ReviewQuizPhase === 'COMPLETE') {
            return (
                <div className="flex flex-col items-center justify-center h-full py-12 px-4 text-center animate-in zoom-in">
                    <h2 className="text-4xl font-black text-slate-900 dark:text-white mb-2">Review Complete</h2>
                    <div className="text-8xl font-black text-indigo-600 dark:text-indigo-400 mb-4">{u4ReviewQuizScore}/{U4_REVIEW_DATA.length}</div>
                    <p className="text-slate-500 mb-8 max-w-sm">
                        Great job reviewing your financial vocabulary.
                    </p>
                    <button onClick={() => setInternalView('MENU')} className="btn-primary">Return to Menu</button>
                </div>
            );
        }

        return (
            <div className="max-w-4xl mx-auto py-8 px-4 h-full flex flex-col items-center">
                 {/* Header */}
                 <div className="w-full flex justify-between items-center mb-8">
                    <button onClick={() => setInternalView('MENU')} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 flex items-center gap-1">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                        Exit
                    </button>
                    <div className="flex gap-1">
                         {U4_REVIEW_DATA.map((_, i) => (
                             <div key={i} className={`w-8 h-2 rounded-full ${i < u4ReviewQIdx ? 'bg-emerald-500' : i === u4ReviewQIdx ? 'bg-indigo-500' : 'bg-slate-200 dark:bg-slate-700'}`}></div>
                         ))}
                    </div>
                 </div>

                 <div className="w-full max-w-3xl bg-white dark:bg-slate-900 rounded-3xl shadow-xl p-10 border border-slate-100 dark:border-slate-800 flex flex-col items-center animate-in slide-in-from-right duration-300">
                      <span className="text-xs font-bold text-indigo-500 uppercase tracking-widest mb-6 bg-indigo-50 dark:bg-indigo-900/20 px-3 py-1 rounded-full">Fill in the Blank</span>
                      
                      {/* Sentence Display */}
                      <h3 className="text-2xl font-medium text-slate-800 dark:text-white mb-10 text-center leading-relaxed">
                          {currentQ.sentence.split('___')[0]}
                          <span className={`inline-block border-b-4 px-2 transition-colors duration-300 ${u4ReviewSelection === currentQ.targetId ? 'border-emerald-500 text-emerald-600 font-bold' : 'border-slate-300 dark:border-slate-600 min-w-[3ch] text-transparent'}`}>
                              {u4ReviewSelection === currentQ.targetId ? [...FINANCIAL_VOCAB_DATA, ...FINANCIAL_VOCAB_II_DATA].find(t => t.id === currentQ.targetId)?.word : "______"}
                          </span>
                          {currentQ.sentence.split('___')[1]}
                      </h3>

                      {/* Options Grid */}
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full">
                          {currentQ.options.map(optId => {
                              const term = [...FINANCIAL_VOCAB_DATA, ...FINANCIAL_VOCAB_II_DATA].find(t => t.id === optId);
                              const isSelected = u4ReviewSelection === optId;
                              const isTarget = optId === currentQ.targetId;
                              
                              // Visual State Logic
                              let cardClass = "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-indigo-400 hover:shadow-md";
                              if (u4ReviewSelection) {
                                  if (isSelected && isTarget) {
                                      cardClass = "bg-emerald-100 dark:bg-emerald-900/30 border-emerald-500 shadow-emerald-500/20";
                                  } else if (isSelected && !isTarget) {
                                      cardClass = "bg-rose-100 dark:bg-rose-900/30 border-rose-500 opacity-80";
                                  } else if (!isSelected && isTarget) {
                                      cardClass = "bg-emerald-50 dark:bg-emerald-900/10 border-emerald-300 border-dashed";
                                  } else {
                                      cardClass = "bg-slate-50 dark:bg-slate-900/50 border-slate-100 dark:border-slate-800 opacity-50";
                                  }
                              }

                              return (
                                  <button
                                      key={optId}
                                      onClick={() => handleReviewSelect(optId)}
                                      disabled={!!u4ReviewSelection}
                                      className={`p-4 rounded-2xl border-2 flex flex-col items-center justify-center transition-all duration-300 aspect-square ${cardClass}`}
                                  >
                                      <div className="w-full h-full pointer-events-none p-2">
                                          <svg viewBox="0 0 160 140" className={`w-full h-full fill-none stroke-[3] ${u4ReviewSelection && isTarget ? 'stroke-emerald-600 dark:stroke-emerald-400' : 'stroke-slate-800 dark:stroke-slate-200'}`}>
                                              <path d={term?.path} />
                                          </svg>
                                      </div>
                                  </button>
                              );
                          })}
                      </div>

                      {/* Feedback */}
                      <div className="h-12 mt-8 flex items-center justify-center w-full">
                          {feedback && (
                              <span className={`text-xl font-bold animate-bounce ${feedback === 'Correct!' ? 'text-emerald-500' : 'text-rose-500'}`}>
                                  {feedback}
                              </span>
                          )}
                      </div>
                 </div>
            </div>
        );
    }

    // --- UNIT 4 LESSON 2, 3 & 5: FINANCIAL & LEGAL VOCABULARY DASHBOARD ---
    if (activeLesson?.id === 'unit4-2' || activeLesson?.id === 'unit4-3' || activeLesson?.id === 'unit4-5') {
        const isLesson3 = activeLesson.id === 'unit4-3';
        const isLesson5 = activeLesson.id === 'unit4-5';
        
        let currentVocabData = FINANCIAL_VOCAB_DATA;
        let lessonTitle = "Financial Vocabulary I";
        let subTitle = "Advanced Business Terminology";
        
        if (isLesson3) {
            currentVocabData = FINANCIAL_VOCAB_II_DATA;
            lessonTitle = "Financial Vocabulary II";
        } else if (isLesson5) {
            currentVocabData = LEGAL_VOCAB_DATA;
            lessonTitle = "Legal Vocabulary";
            subTitle = "Court Reporting Essentials";
        }

        const selectedTerm = currentVocabData.find(t => t.id === u4SelectedTermId);

        const handlePracticeResult = (correct: boolean) => {
            if (u4SelectedTermId) {
                onProgressUpdate(u4SelectedTermId, correct);
                setFeedback(correct ? "Excellent!" : "Reviewing...");
                setTimeout(() => {
                    setFeedback(null);
                    setU4VocabView('DETAIL');
                    setU4PracticeReveal(false);
                    setClearTrigger(c => c + 1);
                }, 1000);
            }
        };

        return (
            <div className="max-w-6xl mx-auto py-8 px-4 h-full flex flex-col">
                {/* Header */}
                <div className="flex justify-between items-center mb-8">
                    <button 
                        onClick={() => {
                            if (u4VocabView === 'DASHBOARD') setInternalView('MENU');
                            else if (u4VocabView === 'DETAIL') { setU4VocabView('DASHBOARD'); setU4SelectedTermId(null); }
                            else { setU4VocabView('DETAIL'); setU4PracticeReveal(false); }
                        }} 
                        className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 flex items-center gap-1 transition-colors"
                    >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7 7-7" />
                        </svg>
                        {u4VocabView === 'DASHBOARD' ? 'Back to Unit 4' : u4VocabView === 'DETAIL' ? 'Back to Dashboard' : 'Back to Term'}
                    </button>
                    <div className="text-right">
                        <h2 className="text-2xl font-black text-slate-900 dark:text-white">
                            {lessonTitle}
                        </h2>
                        <p className="text-sm text-slate-500">{subTitle}</p>
                    </div>
                </div>

                {/* VIEW: DASHBOARD */}
                {u4VocabView === 'DASHBOARD' && (
                    <>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in">
                            {currentVocabData.map((item) => {
                                const prog = progress.find(p => p.strokeId === item.id);
                                const level = prog ? prog.level : 0;
                                const percent = Math.min((level / 5) * 100, 100);

                                return (
                                    <div 
                                        key={item.id} 
                                        onClick={() => { setU4SelectedTermId(item.id); setU4VocabView('DETAIL'); }}
                                        className="bg-white dark:bg-slate-900 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col hover:border-indigo-400 dark:hover:border-indigo-600 transition-all group cursor-pointer hover:-translate-y-1"
                                    >
                                        <div className="flex-1 min-h-[200px] bg-slate-50 dark:bg-slate-800/50 flex items-center justify-center p-6 relative">
                                            <svg viewBox="0 0 160 140" className="w-full h-full stroke-slate-800 dark:stroke-slate-200 fill-none stroke-[3] group-hover:stroke-indigo-600 dark:group-hover:stroke-indigo-400 transition-colors">
                                                <path d={item.path} />
                                            </svg>
                                        </div>
                                        
                                        <div className="p-6 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800">
                                            <h3 className="text-xl font-bold text-center text-slate-700 dark:text-slate-300 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors mb-4">
                                                {item.word}
                                            </h3>
                                            <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                                <div 
                                                    className="h-full bg-emerald-500 transition-all duration-700" 
                                                    style={{ width: `${percent}%` }} 
                                                />
                                            </div>
                                            <div className="text-xs text-slate-400 mt-2 text-right font-mono">
                                                Mastery: {level}/5
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                        <div className="mt-12 flex justify-center">
                            <button 
                                onClick={() => { if (onSubLessonComplete) onSubLessonComplete(activeLesson.id); setInternalView('MENU'); }}
                                className="px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow-lg transition-all active:scale-95"
                            >
                                Finish Lesson
                            </button>
                        </div>
                    </>
                )}

                {/* VIEW: DETAIL */}
                {u4VocabView === 'DETAIL' && selectedTerm && (
                    <div className="flex flex-col items-center animate-in zoom-in duration-300 max-w-4xl mx-auto w-full">
                        <div className="w-full bg-white dark:bg-slate-900 rounded-3xl shadow-xl p-12 border border-slate-100 dark:border-slate-800 flex flex-col items-center mb-8">
                            <h2 className="text-4xl font-black text-slate-800 dark:text-white mb-8">{selectedTerm.word}</h2>
                            
                            <div className="relative w-80 h-60 bg-slate-50 dark:bg-slate-800 rounded-2xl border-2 border-slate-200 dark:border-slate-700 flex items-center justify-center mb-8 shadow-inner overflow-visible">
                                <svg viewBox="0 0 160 140" className="w-64 h-64 overflow-visible">
                                    {/* Base path faint */}
                                    <path d={selectedTerm.path} className="stroke-slate-200 dark:stroke-slate-700 fill-none stroke-[3]" />
                                    
                                    {/* Interactive Segments */}
                                    {selectedTerm.segments?.map((seg, i) => (
                                        <path 
                                            key={i}
                                            d={seg.path}
                                            onMouseEnter={() => setU4HoverLabel(seg.label)}
                                            onMouseLeave={() => setU4HoverLabel(null)}
                                            className={`fill-none stroke-[5] transition-all duration-300 cursor-crosshair ${
                                                u4HoverLabel === seg.label 
                                                    ? 'stroke-indigo-600 dark:stroke-indigo-400 drop-shadow-md' 
                                                    : 'stroke-slate-800 dark:stroke-slate-200'
                                            }`}
                                        />
                                    ))}
                                </svg>
                                
                                <div className="absolute top-4 right-4 bg-white dark:bg-slate-900 px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm text-xs font-bold text-slate-400 uppercase tracking-widest pointer-events-none">
                                    Hover Parts
                                </div>
                            </div>

                            <div className="h-16 flex items-center justify-center w-full">
                                {u4HoverLabel ? (
                                    <span className="text-3xl font-black text-indigo-600 dark:text-indigo-400 animate-in fade-in slide-in-from-bottom-2">
                                        "{u4HoverLabel}"
                                    </span>
                                ) : (
                                    <span className="text-slate-400 text-sm italic">Hover over the shorthand strokes to deconstruct the word.</span>
                                )}
                            </div>

                            <button 
                                onClick={() => { setU4VocabView('PRACTICE'); setClearTrigger(c => c+1); }}
                                className="mt-8 btn-primary text-lg px-12"
                            >
                                Practice This Word
                            </button>
                        </div>
                    </div>
                )}

                {/* VIEW: PRACTICE */}
                {u4VocabView === 'PRACTICE' && selectedTerm && (
                    <div className="flex flex-col items-center animate-in slide-in-from-right max-w-2xl mx-auto w-full">
                        <h2 className="text-3xl font-black text-slate-800 dark:text-white mb-2">Practice: {selectedTerm.word}</h2>
                        <p className="text-slate-500 mb-8">Draw the stroke from memory.</p>

                        <div className="mb-8 relative">
                            <StrokeCanvas 
                                width={500} 
                                height={350} 
                                onDrawComplete={() => {}} 
                                clearTrigger={clearTrigger}
                                ghostPath={u4PracticeReveal ? selectedTerm.path : undefined}
                                strokeColor="#2563eb"
                            />
                            {u4PracticeReveal && (
                                <div className="absolute top-4 right-4 text-xs font-bold text-indigo-300 uppercase bg-indigo-900/50 px-2 py-1 rounded">
                                    Answer Key Overlay
                                </div>
                            )}
                        </div>

                        <div className="flex gap-4 w-full justify-center">
                            {!u4PracticeReveal ? (
                                <button 
                                    onClick={() => setU4PracticeReveal(true)}
                                    className="px-8 py-3 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold rounded-xl hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors"
                                >
                                    Show Answer Key
                                </button>
                            ) : (
                                <div className="flex gap-4 w-full animate-in fade-in slide-in-from-bottom">
                                    <button 
                                        onClick={() => handlePracticeResult(false)}
                                        className="flex-1 py-3 bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400 font-bold rounded-xl hover:bg-rose-200 transition-colors"
                                    >
                                        Needs Work
                                    </button>
                                    <button 
                                        onClick={() => handlePracticeResult(true)}
                                        className="flex-1 py-3 bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 font-bold rounded-xl hover:bg-emerald-200 transition-colors"
                                    >
                                        Perfect!
                                    </button>
                                </div>
                            )}
                        </div>
                        {feedback && (
                            <div className="mt-6 text-xl font-bold text-emerald-500 animate-bounce">
                                {feedback}
                            </div>
                        )}
                    </div>
                )}
            </div>
        );
    }

    // --- UNIT 4 LESSON 1: RAPID REVIEW ---
    if (activeLesson?.id === 'unit4-1') {
        const handleU4Result = (correct: boolean) => {
             if (correct) {
                 setU4ReviewScore(s => s + 1);
                 onProgressUpdate(UNIT_4_REVIEW_ITEMS[u4ReviewIndex].id, true);
             } else {
                 onProgressUpdate(UNIT_4_REVIEW_ITEMS[u4ReviewIndex].id, false);
             }

             // Advance
             setTimeout(() => {
                 setU4ReviewRevealed(false);
                 setU4LastDraw(null);
                 setClearTrigger(c => c+1);
                 if (u4ReviewIndex < UNIT_4_REVIEW_ITEMS.length - 1) {
                     setU4ReviewIndex(i => i + 1);
                 } else {
                     setU4ReviewPhase('SUMMARY');
                     if (onSubLessonComplete) onSubLessonComplete('unit4-1');
                 }
             }, 300);
        };

        const currentReviewItem = UNIT_4_REVIEW_ITEMS[u4ReviewIndex];
        const targetStroke = GREGG_ALPHABET.find(s => s.id === currentReviewItem.id);

        if (u4ReviewPhase === 'START') {
            return (
                <div className="flex flex-col items-center justify-center h-full max-w-lg mx-auto py-12 px-4 text-center animate-in fade-in">
                    <div className="w-24 h-24 bg-indigo-100 dark:bg-indigo-900/30 rounded-full flex items-center justify-center mb-6">
                         <svg className="w-12 h-12 text-indigo-600 dark:text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                         </svg>
                    </div>
                    <h2 className="text-4xl font-black text-slate-900 dark:text-white mb-4">Speed Recall</h2>
                    <p className="text-slate-500 mb-8 text-lg">
                        Rapidly review 10 essential brief forms from Units 2 & 3.
                        <br/>
                        <span className="text-indigo-600 font-bold block mt-2">Draw, Reveal, Self-Grade.</span>
                    </p>
                    <button onClick={() => setU4ReviewPhase('DRILL')} className="px-10 py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl shadow-xl shadow-indigo-500/30 transition-all active:scale-95 text-xl">
                       Start Review
                    </button>
                    <button onClick={() => setInternalView('MENU')} className="mt-8 text-slate-400 hover:text-slate-600">Back</button>
                </div>
            );
        }

        if (u4ReviewPhase === 'SUMMARY') {
             return (
                 <div className="flex flex-col items-center justify-center h-full py-12 px-4 text-center animate-in zoom-in">
                     <h2 className="text-4xl font-black text-slate-900 dark:text-white mb-2">Review Complete</h2>
                     <div className="text-8xl font-black text-indigo-600 dark:text-indigo-400 mb-4">{u4ReviewScore}/10</div>
                     <p className="text-slate-500 mb-8 max-w-sm">
                         You've refreshed your memory. Ready for Unit 4 dictation?
                     </p>
                     <button onClick={() => setInternalView('MENU')} className="btn-primary">Return to Menu</button>
                 </div>
             );
        }

        // DRILL PHASE
        return (
             <div className="max-w-3xl mx-auto py-8 px-4 h-full flex flex-col items-center">
                 {/* Header */}
                 <div className="w-full flex justify-between items-center mb-8">
                     <button onClick={() => setInternalView('MENU')} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">Exit</button>
                     <div className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                         Word {u4ReviewIndex + 1} / 10
                     </div>
                 </div>

                 {/* Card */}
                 <div className="w-full bg-white dark:bg-slate-900 rounded-3xl shadow-xl p-8 border border-slate-100 dark:border-slate-800 flex flex-col items-center transition-all duration-300">
                     
                     <div className="mb-6 text-center">
                         <span className="text-xs font-bold text-indigo-500 uppercase tracking-widest mb-1 block">Draw the Stroke</span>
                         <h2 className="text-6xl font-black text-slate-800 dark:text-white">{currentReviewItem.word}</h2>
                         {u4ReviewRevealed && <p className="text-slate-400 mt-2 text-sm">{currentReviewItem.hint}</p>}
                     </div>

                     <div className="flex gap-8 items-center justify-center w-full">
                         {/* Drawing Area */}
                         <div className={`flex flex-col items-center transition-all ${u4ReviewRevealed ? 'scale-90 opacity-70' : 'scale-100'}`}>
                             <div className="relative">
                                 <StrokeCanvas 
                                     width={300} 
                                     height={250} 
                                     onDrawComplete={setU4LastDraw} 
                                     clearTrigger={clearTrigger}
                                     strokeColor="#2563eb"
                                 />
                                 <span className="absolute bottom-2 left-0 w-full text-center text-[10px] text-slate-300 uppercase font-bold pointer-events-none">Your Attempt</span>
                             </div>
                         </div>

                         {/* Answer Reveal */}
                         {u4ReviewRevealed && (
                             <div className="flex flex-col items-center animate-in slide-in-from-right">
                                 <div className="w-[300px] h-[250px] bg-emerald-50 dark:bg-emerald-900/10 rounded-xl border-2 border-emerald-200 dark:border-emerald-800 flex items-center justify-center mb-0">
                                     <svg viewBox="0 0 100 100" className="w-48 h-48 stroke-emerald-600 dark:stroke-emerald-400 fill-none stroke-[4]">
                                         <path d={targetStroke?.path} />
                                     </svg>
                                 </div>
                                 <span className="text-xs font-bold text-emerald-500 mt-2 uppercase tracking-widest">Correct Form</span>
                             </div>
                         )}
                     </div>

                     <div className="mt-8 w-full max-w-sm flex flex-col gap-3">
                         {!u4ReviewRevealed ? (
                             <button 
                                onClick={() => { if(u4LastDraw) setU4ReviewRevealed(true); }}
                                className={`w-full py-4 rounded-xl font-bold text-lg transition-all ${
                                    u4LastDraw 
                                        ? 'bg-indigo-600 text-white shadow-lg hover:bg-indigo-700' 
                                        : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                                }`}
                             >
                                Reveal Answer
                             </button>
                         ) : (
                             <div className="flex gap-4 animate-in fade-in slide-in-from-bottom">
                                 <button onClick={() => handleU4Result(false)} className="flex-1 py-4 bg-rose-100 hover:bg-rose-200 text-rose-700 font-bold rounded-xl transition-colors flex items-center justify-center gap-2">
                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                                    Missed
                                 </button>
                                 <button onClick={() => handleU4Result(true)} className="flex-1 py-4 bg-emerald-100 hover:bg-emerald-200 text-emerald-700 font-bold rounded-xl transition-colors flex items-center justify-center gap-2">
                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                                    Got it
                                 </button>
                             </div>
                         )}
                     </div>
                 </div>
             </div>
        );
    }

     // --- UNIT 3 CAPSTONE EXAM ---
     if (activeLesson?.id === 'unit3-5') {
         const U3_CAPSTONE_QUESTIONS = [
            {
                id: 'q1',
                type: 'STROKE_RECOGNITION',
                prompt: "Identify the stroke for 'Tomorrow'.",
                targetId: 'tomorrow',
                options: ['tomorrow', 'time', 'told'] // T-M-O vs T-M vs T-O
            },
            {
                id: 'q2',
                type: 'STROKE_RECOGNITION',
                prompt: "Identify the stroke for 'World'.",
                targetId: 'world',
                options: ['world', 'word', 'work'] // M-shape vs U-D vs R-K
            },
            {
                id: 'q3',
                type: 'ALPHABETIC_BRIEF',
                prompt: "The letter 'K' represents which word?",
                targetId: 'k',
                options: ['Can', 'Good', 'Go'],
                answer: 'Can'
            },
            {
                id: 'q4',
                type: 'CONTEXT_FILL',
                prompt: "Fill in the blank:",
                sentence: "I [___] go.",
                targetId: 'k', // Can
                word: "can",
                options: ['k', 'l', 'r']
            },
            {
                id: 'q5',
                type: 'FAMILY_RECOGNITION',
                prompt: "Which stroke represents 'Those'?",
                targetId: 'those',
                options: ['those', 'this', 'that']
            }
         ];

         const currentQ = U3_CAPSTONE_QUESTIONS[u3CapstoneQIdx];
         
         const handleU3CapstoneSubmit = () => {
             let isCorrect = false;
             
             if (currentQ.type === 'STROKE_RECOGNITION' || currentQ.type === 'FAMILY_RECOGNITION') {
                 isCorrect = u3CapstoneSelection === currentQ.targetId;
             } else if (currentQ.type === 'ALPHABETIC_BRIEF') {
                 isCorrect = u3CapstoneSelection === currentQ.answer;
             } else if (currentQ.type === 'CONTEXT_FILL') {
                 // For context fill, we use the selection of the stroke to match targetId
                 isCorrect = u3CapstoneSelection === currentQ.targetId;
             }

             if (isCorrect) {
                 setU3CapstoneScore(s => s + 1);
                 setFeedback("Correct!");
             } else {
                 setFeedback("Incorrect.");
             }
             
             setTimeout(() => {
                 setFeedback(null);
                 setU3CapstoneSelection(null);
                 setU3CapstoneInput('');
                 
                 if (u3CapstoneQIdx < U3_CAPSTONE_QUESTIONS.length - 1) {
                     setU3CapstoneQIdx(prev => prev + 1);
                 } else {
                     setU3CapstonePhase('RESULT');
                 }
             }, 1000);
         };

         if (u3CapstonePhase === 'START') {
            return (
                <div className="flex flex-col items-center justify-center h-full max-w-lg mx-auto py-12 px-4 text-center">
                    <div className="w-24 h-24 bg-amber-100 dark:bg-amber-900/30 rounded-full flex items-center justify-center mb-6 border-4 border-amber-200 dark:border-amber-800 animate-pulse">
                        <svg className="w-12 h-12 text-amber-600 dark:text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    </div>
                    <h2 className="text-4xl font-black text-slate-900 dark:text-white mb-4">Unit 3 Final Exam</h2>
                    <p className="text-slate-500 mb-8 text-lg">
                       Test your knowledge of Brief Forms, Alphabetic Briefs, and Context.
                       <br/>
                       <strong className="text-amber-600 block mt-2">100% Score Required to Pass.</strong>
                    </p>
                    <button onClick={() => setU3CapstonePhase('QUESTION')} className="px-10 py-4 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-2xl shadow-xl shadow-amber-500/30 transition-all active:scale-95 text-xl">
                       Begin Exam
                    </button>
                    <button onClick={() => setInternalView('MENU')} className="mt-8 text-slate-400 hover:text-slate-600">Cancel</button>
                </div>
            );
         }

         if (u3CapstonePhase === 'RESULT') {
            const passed = u3CapstoneScore === U3_CAPSTONE_QUESTIONS.length;
            return (
               <div className="flex flex-col items-center justify-center h-full py-12 px-4 text-center animate-in zoom-in">
                   <div className={`w-32 h-32 rounded-full flex items-center justify-center mb-6 ${passed ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600' : 'bg-rose-100 dark:bg-rose-900/30 text-rose-600'}`}>
                       {passed ? (
                           <svg className="w-16 h-16" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                       ) : (
                           <span className="text-4xl font-black">{Math.round((u3CapstoneScore / U3_CAPSTONE_QUESTIONS.length) * 100)}%</span>
                       )}
                   </div>
                   <h2 className="text-4xl font-black text-slate-900 dark:text-white mb-4">{passed ? "Unit 3 Mastered!" : "Study More"}</h2>
                   <p className="text-slate-500 mb-8 max-w-sm">
                       {passed 
                           ? "You have mastered the advanced brief forms. Unit 4 is now unlocked."
                           : "You need a perfect score to proceed. Review the brief forms and try again."}
                   </p>
                   {passed ? (
                       <button onClick={() => { onComplete('unit3'); setInternalView('MENU'); }} className="btn-primary bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/30">
                           Unlock Unit 4
                       </button>
                   ) : (
                       <div className="flex gap-4">
                           <button onClick={() => setInternalView('MENU')} className="px-6 py-3 rounded-xl font-bold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">Review Lessons</button>
                           <button onClick={() => { setU3CapstoneScore(0); setU3CapstoneQIdx(0); setU3CapstonePhase('QUESTION'); }} className="btn-primary">Retry Exam</button>
                       </div>
                   )}
               </div>
            );
         }

         return (
             <div className="max-w-3xl mx-auto py-8 px-4 h-full flex flex-col items-center">
                 {/* Header */}
                 <div className="w-full flex justify-between items-center mb-8">
                     <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Question {u3CapstoneQIdx + 1} / {U3_CAPSTONE_QUESTIONS.length}</span>
                     <div className="flex gap-1">
                         {U3_CAPSTONE_QUESTIONS.map((_, i) => (
                             <div key={i} className={`w-8 h-2 rounded-full ${i < u3CapstoneQIdx ? 'bg-emerald-500' : i === u3CapstoneQIdx ? 'bg-amber-500' : 'bg-slate-200 dark:bg-slate-700'}`}></div>
                         ))}
                     </div>
                 </div>

                 {/* Question Card */}
                 <div className="w-full max-w-xl bg-white dark:bg-slate-900 rounded-3xl shadow-xl p-10 border border-slate-100 dark:border-slate-800 flex flex-col items-center animate-in slide-in-from-right duration-300">
                     <h3 className="text-2xl font-bold text-slate-800 dark:text-white mb-8 text-center">{currentQ.prompt}</h3>
                     
                     {currentQ.type === 'CONTEXT_FILL' && (
                         <div className="text-3xl font-serif text-slate-700 dark:text-slate-300 mb-8 italic text-center">
                             "{currentQ.sentence.replace('___', '______')}"
                         </div>
                     )}

                     {currentQ.type === 'ALPHABETIC_BRIEF' && (
                        <div className="w-24 h-24 mb-6 flex items-center justify-center bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
                             <svg viewBox="0 0 100 100" className="w-20 h-20 stroke-indigo-600 dark:stroke-indigo-400 fill-none stroke-[3]">
                                 <path d={GREGG_ALPHABET.find(s => s.id === currentQ.targetId)?.path} />
                             </svg>
                        </div>
                     )}

                     <div className={`grid ${currentQ.type === 'ALPHABETIC_BRIEF' ? 'grid-cols-3' : 'grid-cols-3'} gap-4 w-full`}>
                         {currentQ.options?.map((opt, idx) => {
                             // If options are strings (alphabetic) or IDs (strokes)
                             const isStroke = currentQ.type !== 'ALPHABETIC_BRIEF';
                             const stroke = isStroke ? GREGG_ALPHABET.find(s => s.id === opt) : null;
                             const label = isStroke ? null : opt;
                             const selectionVal = isStroke ? opt : opt;

                             return (
                                 <button 
                                    key={idx}
                                    onClick={() => setU3CapstoneSelection(selectionVal)}
                                    className={`
                                        p-6 rounded-2xl border-2 transition-all flex flex-col items-center gap-4
                                        ${u3CapstoneSelection === selectionVal
                                            ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-900/20' 
                                            : 'border-slate-200 dark:border-slate-700 hover:border-indigo-300'
                                        }
                                    `}
                                 >
                                     {isStroke ? (
                                        <svg viewBox="0 0 100 100" className="w-16 h-16 fill-none stroke-[3] stroke-slate-800 dark:stroke-slate-200">
                                             <path d={stroke?.path} />
                                         </svg>
                                     ) : (
                                        <span className="text-xl font-bold text-slate-800 dark:text-slate-200">{label}</span>
                                     )}
                                 </button>
                             );
                         })}
                     </div>

                     {feedback && (
                         <div className={`mt-8 font-bold text-xl animate-bounce ${feedback === 'Correct!' ? 'text-emerald-500' : 'text-rose-500'}`}>
                             {feedback}
                         </div>
                     )}

                     <button 
                        onClick={handleU3CapstoneSubmit}
                        disabled={!!feedback || !u3CapstoneSelection}
                        className="mt-8 w-full btn-primary disabled:opacity-50"
                     >
                         Submit Answer
                     </button>
                 </div>
             </div>
         );
     }
     
     // --- UNIT 2 CAPSTONE EXAM ---
     if (activeLesson?.id === 'unit2-capstone') {
         // ... (Preserve Unit 2 Capstone implementation from previous)
         const CAPSTONE_QUESTIONS = [
             {
                 id: 'q1',
                 type: 'RECOGNITION',
                 prompt: "Identify the brief form for 'They'.",
                 target: 'they',
                 options: ['that', 'they', 'this']
             },
             {
                 id: 'q2',
                 type: 'TRANSCRIPTION',
                 prompt: "Transcribe this word:",
                 word: "forget",
                 path: PREFIX_SUFFIX_DATA.forget.joinedBrief, // Using the brief form
                 answer: "forget"
             },
             {
                 id: 'q3',
                 type: 'TRANSCRIPTION',
                 prompt: "Transcribe this word:",
                 word: "package",
                 path: null, 
                 render: () => (
                     <g>
                         <path d={PREFIX_SUFFIX_DATA.package.root} className="stroke-slate-800 dark:stroke-slate-200" />
                         <path d={PREFIX_SUFFIX_DATA.package.suffix} className="stroke-slate-800 dark:stroke-slate-200" />
                     </g>
                 ),
                 answer: "package"
             }
         ];

         const currentQ = CAPSTONE_QUESTIONS[capstoneQIdx];

         const handleCapstoneSubmit = () => {
             let isCorrect = false;
             if (currentQ.type === 'RECOGNITION') {
                 isCorrect = capstoneSelection === currentQ.target;
             } else {
                 isCorrect = capstoneInput.trim().toLowerCase() === currentQ.answer;
             }

             if (isCorrect) {
                 setCapstoneScore(s => s + 1);
                 setFeedback("Correct!");
             } else {
                 setFeedback(`Incorrect. Answer: ${currentQ.answer || (currentQ.options && currentQ.options.find(o => o === currentQ.target))}`);
             }

             // Wait a moment then proceed
             setTimeout(() => {
                 setFeedback(null);
                 setCapstoneSelection(null);
                 setCapstoneInput("");
                 if (capstoneQIdx < CAPSTONE_QUESTIONS.length - 1) {
                     setCapstoneQIdx(i => i + 1);
                 } else {
                     setCapstonePhase('RESULT');
                 }
             }, 1500);
         };

         if (capstonePhase === 'START') {
             return (
                 <div className="flex flex-col items-center justify-center h-full max-w-lg mx-auto py-12 px-4 text-center">
                     <div className="w-24 h-24 bg-amber-100 dark:bg-amber-900/30 rounded-full flex items-center justify-center mb-6 border-4 border-amber-200 dark:border-amber-800 animate-pulse">
                         <svg className="w-12 h-12 text-amber-600 dark:text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                         </svg>
                     </div>
                     <h2 className="text-4xl font-black text-slate-900 dark:text-white mb-4">Unit 2 Final Exam</h2>
                     <p className="text-slate-500 mb-8 text-lg">
                        Prove your mastery of Blends, Families, and Affixes.
                        <br/>
                        <strong className="text-amber-600 block mt-2">100% Score Required to Pass.</strong>
                     </p>
                     <button onClick={() => setCapstonePhase('QUESTION')} className="px-10 py-4 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-2xl shadow-xl shadow-amber-500/30 transition-all active:scale-95 text-xl">
                        Begin Exam
                     </button>
                     <button onClick={() => setInternalView('MENU')} className="mt-8 text-slate-400 hover:text-slate-600">Cancel</button>
                 </div>
             );
         }

         if (capstonePhase === 'RESULT') {
             const passed = capstoneScore === CAPSTONE_QUESTIONS.length;
             return (
                <div className="flex flex-col items-center justify-center h-full py-12 px-4 text-center animate-in zoom-in">
                    <div className={`w-32 h-32 rounded-full flex items-center justify-center mb-6 ${passed ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600' : 'bg-rose-100 dark:bg-rose-900/30 text-rose-600'}`}>
                        {passed ? (
                            <svg className="w-16 h-16" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                        ) : (
                            <span className="text-4xl font-black">{Math.round((capstoneScore / CAPSTONE_QUESTIONS.length) * 100)}%</span>
                        )}
                    </div>
                    <h2 className="text-4xl font-black text-slate-900 dark:text-white mb-4">{passed ? "Unit 2 Mastered!" : "Study More"}</h2>
                    <p className="text-slate-500 mb-8 max-w-sm">
                        {passed 
                            ? "You have demonstrated proficiency in the intermediate concepts. Unit 3 is now unlocked."
                            : "You need a perfect score to proceed. Review the lessons and try again."}
                    </p>
                    {passed ? (
                        <button onClick={() => { onComplete('unit2'); setInternalView('MENU'); }} className="btn-primary bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/30">
                            Unlock Unit 3
                        </button>
                    ) : (
                        <div className="flex gap-4">
                            <button onClick={() => setInternalView('MENU')} className="px-6 py-3 rounded-xl font-bold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">Review Lessons</button>
                            <button onClick={() => { setCapstoneScore(0); setCapstoneQIdx(0); setCapstonePhase('QUESTION'); }} className="btn-primary">Retry Exam</button>
                        </div>
                    )}
                </div>
             );
         }

         return (
             <div className="max-w-3xl mx-auto py-8 px-4 h-full flex flex-col items-center">
                 {/* Header */}
                 <div className="w-full flex justify-between items-center mb-8">
                     <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Question {capstoneQIdx + 1} / {CAPSTONE_QUESTIONS.length}</span>
                     <div className="flex gap-1">
                         {CAPSTONE_QUESTIONS.map((_, i) => (
                             <div key={i} className={`w-8 h-2 rounded-full ${i < capstoneQIdx ? 'bg-emerald-500' : i === capstoneQIdx ? 'bg-amber-500' : 'bg-slate-200 dark:bg-slate-700'}`}></div>
                         ))}
                     </div>
                 </div>

                 {/* Question Card */}
                 <div className="w-full max-w-xl bg-white dark:bg-slate-900 rounded-3xl shadow-xl p-10 border border-slate-100 dark:border-slate-800 flex flex-col items-center animate-in slide-in-from-right duration-300">
                     <h3 className="text-2xl font-bold text-slate-800 dark:text-white mb-8 text-center">{currentQ.prompt}</h3>

                     {currentQ.type === 'RECOGNITION' && (
                         <div className="grid grid-cols-3 gap-4 w-full">
                             {currentQ.options?.map(optId => {
                                 const variant = TH_FAMILY_DATA.variants.find(v => v.id === optId);
                                 return (
                                     <button 
                                        key={optId}
                                        onClick={() => setCapstoneSelection(optId)}
                                        className={`
                                            p-6 rounded-2xl border-2 transition-all flex flex-col items-center gap-4
                                            ${capstoneSelection === optId 
                                                ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-900/20' 
                                                : 'border-slate-200 dark:border-slate-700 hover:border-indigo-300'
                                            }
                                        `}
                                     >
                                         <svg viewBox="0 0 100 100" className="w-20 h-20 fill-none stroke-[3] stroke-slate-800 dark:stroke-slate-200">
                                             <path d={variant?.fullPath} />
                                         </svg>
                                         <span className="text-xs font-bold text-slate-400 uppercase">Option {optId.slice(0, 1).toUpperCase()}</span>
                                     </button>
                                 );
                             })}
                         </div>
                     )}

                     {currentQ.type === 'TRANSCRIPTION' && (
                         <div className="flex flex-col items-center w-full">
                             <div className="w-64 h-40 bg-slate-50 dark:bg-slate-800 rounded-2xl border-2 border-slate-200 dark:border-slate-700 flex items-center justify-center mb-8">
                                 <svg viewBox="0 0 100 100" className="w-48 h-48 fill-none stroke-[3] stroke-slate-800 dark:stroke-slate-200">
                                     {currentQ.path ? <path d={currentQ.path} /> : currentQ.render && currentQ.render()}
                                 </svg>
                             </div>
                             <input 
                                type="text" 
                                value={capstoneInput}
                                onChange={(e) => setCapstoneInput(e.target.value)}
                                placeholder="Type the word..."
                                className="w-full text-center text-3xl font-black py-4 border-b-2 border-slate-200 dark:border-slate-700 bg-transparent focus:border-indigo-600 focus:outline-none dark:text-white mb-2"
                                autoFocus
                                onKeyDown={(e) => e.key === 'Enter' && handleCapstoneSubmit()}
                            />
                         </div>
                     )}

                     {feedback && (
                         <div className={`mt-8 font-bold text-xl animate-bounce ${feedback === 'Correct!' ? 'text-emerald-500' : 'text-rose-500'}`}>
                             {feedback}
                         </div>
                     )}

                     <button 
                        onClick={handleCapstoneSubmit}
                        disabled={!!feedback || (currentQ.type === 'RECOGNITION' && !capstoneSelection) || (currentQ.type === 'TRANSCRIPTION' && !capstoneInput)}
                        className="mt-8 w-full btn-primary disabled:opacity-50"
                     >
                         Submit Answer
                     </button>
                 </div>
             </div>
         );
     }

     // --- UNIT 2 LESSON 5: PREFIXES & SUFFIXES ---
     if (activeLesson?.id === 'unit2-5') {
         // ... (Preserve Unit 2 Lesson 5 implementation from previous)
         const forgetData = PREFIX_SUFFIX_DATA.forget;
         const packageData = PREFIX_SUFFIX_DATA.package;
         return (
             <div className="max-w-4xl mx-auto py-8 px-4 h-full flex flex-col items-center">
                 <div className="w-full flex justify-between items-center mb-6">
                    <button onClick={() => setInternalView('MENU')} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 flex items-center gap-1">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                        Back to Unit 2
                    </button>
                    <div className="flex bg-slate-100 dark:bg-slate-800 rounded-lg p-1">
                        <button onClick={() => setPsPhase('PREFIX')} className={`px-4 py-1 rounded-md text-sm font-bold transition-colors ${psPhase === 'PREFIX' ? 'bg-white dark:bg-slate-700 shadow-sm text-indigo-600 dark:text-indigo-400' : 'text-slate-500'}`}>
                            Prefixes
                        </button>
                        <button onClick={() => { setPsPhase('SUFFIX'); setSuffixStep('ROOT'); }} className={`px-4 py-1 rounded-md text-sm font-bold transition-colors ${psPhase === 'SUFFIX' ? 'bg-white dark:bg-slate-700 shadow-sm text-indigo-600 dark:text-indigo-400' : 'text-slate-500'}`}>
                            Suffixes
                        </button>
                        <button onClick={() => { setPsPhase('DASHBOARD'); }} className={`px-4 py-1 rounded-md text-sm font-bold transition-colors ${psPhase === 'DASHBOARD' ? 'bg-white dark:bg-slate-700 shadow-sm text-indigo-600 dark:text-indigo-400' : 'text-slate-500'}`}>
                            Dashboard
                        </button>
                    </div>
                 </div>

                 {psPhase === 'PREFIX' && (
                     <div className="flex flex-col items-center w-full max-w-2xl animate-in fade-in">
                         <h2 className="text-3xl font-black text-slate-800 dark:text-white mb-2">Prefix: For-, Fore-, Fur-</h2>
                         <p className="text-slate-500 mb-8">Word: "Forget"</p>

                         {prefixStep === 'FULL' && (
                             <div className="flex flex-col items-center animate-in zoom-in">
                                 <div className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">Step 1: Full Phonetics</div>
                                 <div className="w-80 h-40 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 flex items-center justify-center relative shadow-lg">
                                     <svg viewBox="0 0 120 100" className="w-full h-full fill-none stroke-[3] stroke-slate-800 dark:stroke-slate-200">
                                         {/* F-O-R part */}
                                         <path d={forgetData.part1} />
                                         {/* G-E-T part */}
                                         <path d={forgetData.part2} />
                                     </svg>
                                     <div className="absolute bottom-4 left-0 w-full text-center font-mono text-slate-400 text-sm tracking-[0.5em]">F-O-R-G-E-T</div>
                                 </div>
                                 <button onClick={() => setPrefixStep('STRIKE')} className="mt-8 btn-primary">Simplify It</button>
                             </div>
                         )}

                         {prefixStep === 'STRIKE' && (
                             <div className="flex flex-col items-center animate-in zoom-in">
                                 <div className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">Step 2: Remove the Excess</div>
                                 <div className="w-80 h-40 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 flex items-center justify-center relative shadow-lg">
                                     <svg viewBox="0 0 120 100" className="w-full h-full fill-none stroke-[3] stroke-slate-800 dark:stroke-slate-200">
                                         {/* F-O-R part being struck through */}
                                         <path d={forgetData.part1} className="opacity-50" />
                                         <path d="M 15 45 L 50 65" className="stroke-rose-500 stroke-[4] animate-[draw_0.5s_ease-out_forwards]" strokeDasharray="100" strokeDashoffset="100" />
                                         
                                         {/* G-E-T part remains */}
                                         <path d={forgetData.part2} />
                                     </svg>
                                     <div className="absolute bottom-4 left-0 w-full text-center font-mono text-sm tracking-[0.5em]">
                                        <span className="text-rose-500 line-through decoration-2">F-O-R</span>-G-E-T
                                     </div>
                                 </div>
                                 <style>{` @keyframes draw { to { stroke-dashoffset: 0; } } `}</style>
                                 <p className="mt-4 text-center text-slate-500 max-w-sm">The sounds F-O-R are bulky. We can just use the initial 'F' stroke.</p>
                                 <button onClick={() => setPrefixStep('BRIEF')} className="mt-8 btn-primary">Show Result</button>
                             </div>
                         )}

                         {prefixStep === 'BRIEF' && (
                             <div className="flex flex-col items-center animate-in zoom-in">
                                 <div className="text-sm font-bold text-emerald-500 uppercase tracking-widest mb-4">Step 3: The Prefix Form</div>
                                 <div className="w-80 h-40 bg-emerald-50 dark:bg-emerald-900/20 rounded-3xl border border-emerald-200 dark:border-emerald-800 flex items-center justify-center relative shadow-lg">
                                     <svg viewBox="0 0 120 100" className="w-full h-full fill-none stroke-[3]">
                                         {/* Prefix F stroke highlighted */}
                                         <path d={forgetData.prefixStroke} className="stroke-indigo-500 stroke-[4]" />
                                         {/* Joined GET stroke */}
                                         <path d={forgetData.part2} className="stroke-slate-800 dark:stroke-slate-200" transform="translate(-25, 8)" />
                                     </svg>
                                     <div className="absolute top-4 left-4 bg-white dark:bg-slate-900 px-2 py-1 rounded shadow-sm text-xs font-bold text-indigo-500">For-</div>
                                     <div className="absolute bottom-4 left-0 w-full text-center font-mono text-slate-800 dark:text-white text-lg tracking-widest">FORGET</div>
                                 </div>
                                 <p className="mt-4 text-center text-slate-500 max-w-sm">
                                     The 'F' stroke disconnects or joins to represent For-, Fore-, or Fur-.
                                 </p>
                                 <button onClick={() => { setPsPhase('SUFFIX'); setSuffixStep('ROOT'); }} className="mt-8 btn-primary bg-indigo-600">Next: Suffixes</button>
                             </div>
                         )}
                     </div>
                 )}

                 {psPhase === 'SUFFIX' && (
                     <div className="flex flex-col items-center w-full max-w-2xl animate-in fade-in">
                         <h2 className="text-3xl font-black text-slate-800 dark:text-white mb-2">Suffix: -age</h2>
                         <p className="text-slate-500 mb-8">Word: "Package"</p>
                         
                         <div className="relative w-80 h-64 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 flex items-center justify-center shadow-lg overflow-hidden">
                             <svg viewBox="0 0 100 100" className="w-64 h-64 fill-none stroke-[3]">
                                 <path d={packageData.root} className="stroke-slate-800 dark:stroke-slate-200" />
                                 
                                 {suffixStep !== 'ROOT' && (
                                     <path 
                                        d={packageData.suffix} 
                                        className="stroke-blue-500 stroke-[4] animate-[draw_0.8s_ease-out_forwards]" 
                                        strokeDasharray="100" 
                                        strokeDashoffset="100" 
                                     />
                                 )}
                             </svg>
                             
                             {/* Labels */}
                             <div className="absolute bottom-4 flex gap-2 font-mono text-sm font-bold">
                                 <span className="text-slate-500">P-A-K</span>
                                 {suffixStep !== 'ROOT' && <span className="text-blue-500 animate-in fade-in slide-in-from-left">+ AGE (J)</span>}
                             </div>
                         </div>

                         <div className="mt-8 h-16">
                            {suffixStep === 'ROOT' && (
                                <button onClick={() => setSuffixStep('ADD')} className="btn-primary">Add Suffix</button>
                            )}
                            {suffixStep === 'ADD' && (
                                <p className="text-center text-slate-500 animate-in fade-in">
                                    The <strong className="text-blue-500">J stroke</strong> (downward straight) represents -age.
                                    <br/>
                                    <button onClick={() => setPsPhase('DASHBOARD')} className="mt-4 text-indigo-600 font-bold hover:underline">See More Examples</button>
                                </p>
                            )}
                         </div>
                     </div>
                 )}

                 {psPhase === 'DASHBOARD' && (
                     <div className="flex flex-col w-full h-full animate-in fade-in slide-in-from-right overflow-y-auto px-2 pb-10">
                         <h2 className="text-2xl font-black text-slate-800 dark:text-white mb-6 text-center">Common Affixes Dashboard</h2>
                         
                         <div className="grid md:grid-cols-2 gap-8">
                             {/* Prefixes Section */}
                             <div className="flex flex-col gap-4">
                                 <div className="flex items-center gap-2 mb-2">
                                     <div className="h-px bg-slate-200 dark:bg-slate-700 flex-1"></div>
                                     <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Word Beginnings</span>
                                     <div className="h-px bg-slate-200 dark:bg-slate-700 flex-1"></div>
                                 </div>
                                 <div className="grid grid-cols-2 gap-3">
                                     {PREFIX_SUFFIX_REFERENCE.prefixes.map((item, i) => {
                                         const stroke = GREGG_ALPHABET.find(s => s.id === item.strokeId);
                                         return (
                                             <div key={i} className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-col items-center shadow-sm hover:shadow-md transition-shadow">
                                                 <span className="font-bold text-indigo-600 dark:text-indigo-400 mb-2">{item.text}</span>
                                                 <div className="w-16 h-16 flex items-center justify-center mb-2">
                                                     <svg viewBox="0 0 100 100" className="w-12 h-12 stroke-slate-800 dark:stroke-slate-200 fill-none stroke-[3]">
                                                         <path d={stroke?.path} />
                                                     </svg>
                                                 </div>
                                                 <span className="text-xs text-slate-500 italic">"{item.example}"</span>
                                             </div>
                                         );
                                     })}
                                 </div>
                             </div>

                             {/* Suffixes Section */}
                             <div className="flex flex-col gap-4">
                                 <div className="flex items-center gap-2 mb-2">
                                     <div className="h-px bg-slate-200 dark:bg-slate-700 flex-1"></div>
                                     <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Word Endings</span>
                                     <div className="h-px bg-slate-200 dark:bg-slate-700 flex-1"></div>
                                 </div>
                                 <div className="grid grid-cols-2 gap-3">
                                     {PREFIX_SUFFIX_REFERENCE.suffixes.map((item, i) => {
                                         const stroke = GREGG_ALPHABET.find(s => s.id === item.strokeId);
                                         return (
                                             <div key={i} className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-col items-center shadow-sm hover:shadow-md transition-shadow">
                                                 <span className="font-bold text-blue-600 dark:text-blue-400 mb-2">{item.text}</span>
                                                 <div className="w-16 h-16 flex items-center justify-center mb-2">
                                                     <svg viewBox="0 0 100 100" className="w-12 h-12 stroke-slate-800 dark:stroke-slate-200 fill-none stroke-[3]">
                                                         <path d={stroke?.path} />
                                                     </svg>
                                                 </div>
                                                 <span className="text-xs text-slate-500 italic">"{item.example}"</span>
                                             </div>
                                         );
                                     })}
                                 </div>
                             </div>
                         </div>

                         <div className="mt-12 flex justify-center">
                             <button onClick={() => { if(onSubLessonComplete) onSubLessonComplete('unit2-5'); setInternalView('MENU'); }} className="btn-primary w-full md:w-auto">
                                 Finish Lesson
                             </button>
                         </div>
                     </div>
                 )}
             </div>
         );
     }

     // --- UNIT 2 LESSON 4: SPEED DRILLS (SPRINT COCKPIT) ---
     if (activeLesson?.id === 'unit2-4') {
         // ... (Preserve Unit 2 Lesson 4 implementation from previous)
         const currentSprintId = sprintQueue[currentSprintIndex];
         const currentSprintStroke = GREGG_ALPHABET.find(s => s.id === currentSprintId);

         // Game Loop Handlers
         const startSprintRound = () => {
             // 1. VIEW Phase: Show ink, fade it out
             setSprintPhase('VIEW');
             setSprintInkOpacity(1);
             setSprintTimeLeft(3); // 3 seconds to memorize
             
             // Transition ink to disappear after mount
             setTimeout(() => setSprintInkOpacity(0), 100);

             // Wait 3 seconds then start drawing
             setTimeout(() => {
                 setSprintPhase('DRAW');
                 setSprintTimeLeft(5); // 5 seconds to draw
                 setClearTrigger(c => c + 1);
                 
                 // Start Draw Timer
                 sprintIntervalRef.current = setInterval(() => {
                    setSprintTimeLeft(prev => {
                        if (prev <= 1) {
                            clearInterval(sprintIntervalRef.current);
                            handleSprintResult(false); // Time out
                            return 0;
                        }
                        return prev - 1;
                    });
                 }, 1000);

             }, 3100);
         };

         const handleSprintDraw = (dataUrl: string) => {
             // Stop timer immediately on draw completion
             clearInterval(sprintIntervalRef.current);
             handleSprintResult(true);
         };

         const handleSprintResult = (success: boolean) => {
             // For now, assume drawing is correct if they finish in time (Speed Drill focus is recall speed)
             // Ideally we'd verify with AI or simple bounding box checks, but for this "Red Shift" drill, completion speed is key.
             setSprintPhase('RESULT');
             if (success) {
                 setSprintScore(s => s + 1);
                 setFeedback("Fast!");
             } else {
                 setFeedback("Time's Up!");
             }

             // Auto advance
             setTimeout(() => {
                 if (currentSprintIndex < sprintQueue.length - 1) {
                     setCurrentSprintIndex(prev => prev + 1);
                     startSprintRound();
                 } else {
                     setSprintPhase('SUMMARY');
                     if (onSubLessonComplete) onSubLessonComplete('unit2-4');
                 }
             }, 1000);
         };

         // -- RENDER: COCKPIT MODE --
         // Minimalist UI: No headers, no nav during drill
         
         if (sprintPhase === 'PREP') {
             return (
                 <div className="flex flex-col items-center justify-center h-full max-w-lg mx-auto py-12 px-4 text-center">
                     <div className="w-24 h-24 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mb-6 animate-pulse">
                         <svg className="w-12 h-12 text-blue-600 dark:text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                         </svg>
                     </div>
                     <h2 className="text-4xl font-black text-slate-900 dark:text-white mb-4">Speed Drill: Disappearing Ink</h2>
                     <p className="text-slate-500 mb-8 text-lg">
                        The symbol will appear for 3 seconds, then vanish. 
                        You have 5 seconds to draw it from memory. 
                        <br/><br/>
                        <strong className="text-blue-600">The Red Shift</strong> borders will glow as time runs out.
                     </p>
                     <button onClick={startSprintRound} className="px-10 py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl shadow-xl shadow-blue-500/30 transition-all active:scale-95 text-xl">
                        Start Sprint
                     </button>
                     <button onClick={() => setInternalView('MENU')} className="mt-8 text-slate-400 hover:text-slate-600">Cancel</button>
                 </div>
             );
         }

         if (sprintPhase === 'SUMMARY') {
             return (
                <div className="flex flex-col items-center justify-center h-full py-12 px-4">
                    <h2 className="text-4xl font-black text-slate-900 dark:text-white mb-4">Drill Complete</h2>
                    <div className="text-8xl font-black text-indigo-600 mb-2">{sprintScore}/{sprintQueue.length}</div>
                    <p className="text-slate-500 mb-8">Reflexes sharpened.</p>
                    <button onClick={() => setInternalView('MENU')} className="btn-primary">Return to Menu</button>
                </div>
             );
         }

         // THE COCKPIT
         const isRedShift = sprintPhase === 'DRAW' && sprintTimeLeft <= 2;
         const isCritical = sprintPhase === 'DRAW' && sprintTimeLeft <= 1;

         return (
             <div className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 transition-all duration-300 border-[20px] 
                ${isCritical ? 'border-blue-600 shadow-[inset_0_0_100px_rgba(37,99,235,0.5)]' : isRedShift ? 'border-blue-400 shadow-[inset_0_0_50px_rgba(37,99,235,0.2)]' : 'border-slate-200 dark:border-slate-800'}
             `}>
                 {/* EXIT / ABORT BUTTON */}
                 <button 
                    onClick={() => {
                        clearInterval(sprintIntervalRef.current);
                        setInternalView('MENU');
                    }}
                    className="absolute top-6 right-6 z-50 p-3 rounded-full bg-slate-800/20 hover:bg-red-500/20 text-slate-400 hover:text-red-400 transition-all border border-transparent hover:border-red-500/50 backdrop-blur-sm group"
                    title="Abort Drill"
                 >
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                 </button>

                 {/* Top HUD */}
                 <div className="absolute top-10 w-full pl-12 pr-24 flex justify-between items-center text-slate-400 font-mono font-bold uppercase tracking-widest pointer-events-none">
                     <span>Target: {currentSprintIndex + 1}/{sprintQueue.length}</span>
                     <span>Score: {sprintScore}</span>
                 </div>

                 {/* Center View */}
                 <div className="relative w-full max-w-lg flex flex-col items-center">
                     
                     {/* Phase 1: Disappearing Ink */}
                     {sprintPhase === 'VIEW' && (
                         <div className="flex flex-col items-center">
                             <div 
                                className="transition-opacity ease-linear duration-[3000ms]"
                                style={{ opacity: sprintInkOpacity }}
                             >
                                 <svg viewBox="0 0 100 100" className="w-64 h-64 stroke-slate-900 dark:stroke-white fill-none stroke-[5]">
                                     <path d={currentSprintStroke?.path} />
                                 </svg>
                             </div>
                             <div className="text-xl font-bold text-slate-500 mt-4 animate-pulse">Memorize: {currentSprintStroke?.letter}</div>
                         </div>
                     )}

                     {/* Phase 2: Draw (Red Shift) */}
                     {(sprintPhase === 'DRAW' || sprintPhase === 'RESULT') && (
                         <div className="flex flex-col items-center w-full animate-in zoom-in duration-100">
                             <div className={`text-6xl font-black mb-8 font-mono ${sprintTimeLeft <= 2 ? 'text-blue-600 scale-125 transition-transform' : 'text-slate-300'}`}>
                                 0:0{sprintTimeLeft}
                             </div>
                             <div className="relative">
                                 <StrokeCanvas 
                                     width={500} 
                                     height={300} 
                                     onDrawComplete={handleSprintDraw} 
                                     clearTrigger={clearTrigger}
                                     strokeColor={sprintTimeLeft <= 2 ? '#60a5fa' : '#2563eb'}
                                 />
                                 <div className="absolute top-4 left-4 text-xs font-bold text-slate-300 uppercase tracking-widest pointer-events-none">
                                     Draw: {currentSprintStroke?.letter}
                                 </div>
                             </div>
                             {feedback && (
                                 <div className={`mt-8 text-4xl font-black animate-bounce ${feedback === 'Fast!' ? 'text-emerald-500' : 'text-blue-500'}`}>
                                     {feedback}
                                 </div>
                             )}
                         </div>
                     )}
                 </div>
             </div>
         );
     }

     if (activeLesson?.id === 'unit2-1') {
         // ... (Preserve Unit 2 Lesson 1 implementation from previous)
         const activeData = BLEND_LESSON_DATA[activeBlend];
         const handleMorphChange = (e: React.ChangeEvent<HTMLInputElement>) => { setMorphValue(parseInt(e.target.value)); };
         const handleStrokeStart = () => { drillStartTime.current = Date.now(); setDrillTime(null); setDrillComplete(false); };
         const handleDrillLift = (dataUrl: string) => { const timeElapsed = (Date.now() - drillStartTime.current) / 1000; setDrillTime(timeElapsed); setDrillComplete(true); };
         const finishLesson = () => { if (onSubLessonComplete) onSubLessonComplete('unit2-1'); setInternalView('MENU'); };
         return (<div className="max-w-4xl mx-auto py-8 px-4 h-full flex flex-col items-center"><div className="w-full flex justify-between items-center mb-6"><button onClick={() => setInternalView('MENU')} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 flex items-center gap-1"><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>Back to Unit 2</button><div className="flex bg-slate-100 dark:bg-slate-800 rounded-lg p-1"><button onClick={() => setBlendLessonPhase('MORPH')} className={`px-4 py-1 rounded-md text-sm font-bold transition-colors ${blendLessonPhase === 'MORPH' ? 'bg-white dark:bg-slate-700 shadow-sm text-indigo-600 dark:text-indigo-400' : 'text-slate-500'}`}>Morph View</button><button onClick={() => { setBlendLessonPhase('DRILL'); setClearTrigger(c=>c+1); setDrillComplete(false); }} className={`px-4 py-1 rounded-md text-sm font-bold transition-colors ${blendLessonPhase === 'DRILL' ? 'bg-white dark:bg-slate-700 shadow-sm text-indigo-600 dark:text-indigo-400' : 'text-slate-500'}`}>Speed Drill</button></div></div>{blendLessonPhase === 'MORPH' && (<div className="flex flex-col items-center w-full animate-in fade-in max-w-2xl mx-auto"><h2 className="text-3xl font-black text-slate-800 dark:text-white mb-2">{activeData.label} Concept</h2>{morphStep === 'SEPARATE' && (<div className="flex flex-col items-center w-full animate-in zoom-in"><p className="text-slate-500 mb-8">Two distinct letters...</p><div className="flex gap-8 items-center mb-12"><div className="flex flex-col items-center"><div className="w-40 h-40 bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 rounded-2xl flex items-center justify-center"><svg viewBox="0 0 100 100" className="w-32 h-32 stroke-slate-800 dark:stroke-slate-200 fill-none stroke-[3]"><path d={activeData.separateLeft} /></svg></div><span className="mt-4 font-bold text-2xl text-slate-500">{activeData.parts.left}</span></div><span className="text-4xl text-slate-300 font-light">+</span><div className="flex flex-col items-center"><div className="w-40 h-40 bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 rounded-2xl flex items-center justify-center"><svg viewBox="0 0 100 100" className="w-32 h-32 stroke-slate-800 dark:stroke-slate-200 fill-none stroke-[3]"><path d={activeData.separateRight} /></svg></div><span className="mt-4 font-bold text-2xl text-slate-500">{activeData.parts.right}</span></div></div><button onClick={() => setMorphStep('JOINED')} className="btn-primary">Join Them</button></div>)}{morphStep === 'JOINED' && (<div className="flex flex-col items-center w-full animate-in zoom-in"><p className="text-slate-500 mb-8">Joined, but too sharp and slow!</p><div className="w-64 h-64 bg-rose-50 dark:bg-rose-900/20 border-2 border-rose-200 dark:border-rose-800 rounded-3xl flex items-center justify-center mb-12 shadow-lg"><svg viewBox="0 0 100 100" className="w-48 h-48 stroke-rose-500 fill-none stroke-[4]"><path d={activeData.sharpJoin} /></svg></div><button onClick={() => setMorphStep('SMOOTHING')} className="btn-primary">Smooth it Out</button></div>)}{morphStep === 'SMOOTHING' && (<div className="flex flex-col items-center w-full animate-in zoom-in"><p className="text-slate-500 mb-8">Use the slider to melt the corner.</p><div className="w-72 h-72 bg-white dark:bg-slate-900 border-2 border-indigo-100 dark:border-indigo-900 rounded-3xl flex items-center justify-center mb-8 shadow-xl relative overflow-hidden"><svg viewBox="0 0 100 100" className="w-56 h-56 fill-none stroke-[5] transition-all duration-75"><path d={calculateMorphPath(morphValue / 100, activeBlend)} className="transition-colors duration-500" style={{ stroke: morphValue === 100 ? '#3b82f6' : '#f97316' }} /></svg><div className="absolute bottom-6 left-8 right-8"><input type="range" min="0" max="100" value={morphValue} onChange={handleMorphChange} className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600" /></div></div>{morphValue >= 95 ? (<button onClick={() => setMorphStep('CONTEXT')} className="btn-primary animate-in fade-in slide-in-from-bottom-2">See Example</button>) : (<span className="text-sm font-bold text-slate-400 uppercase tracking-widest">Drag to 100%</span>)}</div>)}{morphStep === 'CONTEXT' && (<div className="flex flex-col items-center w-full animate-in zoom-in"><p className="text-slate-500 mb-8">Used in the word:</p><h3 className="text-4xl font-black text-slate-800 dark:text-white mb-6">"{activeData.exampleWord}"</h3><div className="w-64 h-64 bg-indigo-50 dark:bg-indigo-900/20 border-2 border-indigo-200 dark:border-indigo-800 rounded-3xl flex items-center justify-center mb-12 shadow-lg relative"><svg viewBox="0 0 100 100" className="w-48 h-48 stroke-slate-800 dark:stroke-slate-200 fill-none stroke-[3] opacity-50"><path d={activeData.examplePath} /></svg><svg viewBox="0 0 100 100" className="w-48 h-48 stroke-indigo-500 fill-none stroke-[5] absolute inset-0 drop-shadow-[0_0_10px_rgba(99,102,241,0.6)]"><path d={activeData.exampleHighlight} className="animate-[draw_2s_ease-out_forwards]" strokeDasharray="100" strokeDashoffset="100" /></svg><style>{` @keyframes draw { to { stroke-dashoffset: 0; } } `}</style></div><div className="flex gap-4">{activeBlend === 'pr' ? (<button onClick={() => { setActiveBlend('br'); setMorphStep('SEPARATE'); setMorphValue(0); }} className="px-6 py-3 border-2 border-slate-200 rounded-xl font-bold hover:bg-slate-50">Next Blend (BR)</button>) : (<button onClick={() => { setBlendLessonPhase('DRILL'); setClearTrigger(c=>c+1); }} className="btn-primary">Start Drills</button>)}</div></div>)}</div>)}{blendLessonPhase === 'DRILL' && (<div className="flex flex-col items-center w-full animate-in fade-in"><div className="flex items-center gap-2 mb-6"><h2 className="text-3xl font-black text-slate-800 dark:text-white">{activeData.label} Drill</h2><div className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-sm font-bold">{drillTime ? `${drillTime.toFixed(2)}s` : "Ready"}</div></div><p className="text-slate-500 mb-8 max-w-md text-center">Trace continuously. The timer starts when you draw and stops when you lift.</p><div className={`relative transition-all duration-500 rounded-xl ${drillComplete ? 'shadow-[0_0_40px_rgba(16,185,129,0.4)]' : ''}`}><StrokeCanvas width={500} height={300} ghostPath={activeData.blended} onStrokeStart={handleStrokeStart} onDrawComplete={handleDrillLift} clearTrigger={clearTrigger} strokeColor={drillComplete ? '#10b981' : '#2563eb'} /></div><div className="mt-8 flex gap-4 h-12 items-center">{drillComplete && (<span className="text-emerald-600 font-bold animate-bounce mr-4">Great Flow!</span>)}<button onClick={() => { setActiveBlend(activeBlend === 'pr' ? 'br' : 'pr'); setClearTrigger(c=>c+1); setDrillComplete(false); setDrillTime(null); }} className="px-6 py-2 rounded-lg font-bold border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800">Switch to {activeBlend === 'pr' ? 'BR' : 'PR'}</button>{drillComplete && (<button onClick={finishLesson} className="btn-primary">I've got the feel</button>)}</div></div>)}</div>);
     }

     if (activeLesson?.id === 'unit2-2') {
         // ... (Preserve Unit 2 Lesson 2 implementation from previous)
         const { base, variants } = TH_FAMILY_DATA;
         const activeVariant = variants.find(v => v.id === activeBranch);
         const startThGame = () => { setThPhase('GAME'); setThGameRound(0); setThGameScore(0); setThGameTarget(variants[Math.floor(Math.random() * variants.length)].id); setFeedback(null); };
         const handleGameChoice = (choiceId: string) => { if (choiceId === thGameTarget) { setThGameScore(s => s + 1); setFeedback("Correct! +1"); setTimeout(() => { setFeedback(null); if (thGameRound < 9) { setThGameRound(r => r + 1); let newTarget = thGameTarget; while(newTarget === thGameTarget) { newTarget = variants[Math.floor(Math.random() * variants.length)].id; } setThGameTarget(newTarget); } else { if (onSubLessonComplete) onSubLessonComplete('unit2-2'); setTimeout(() => setInternalView('MENU'), 1500); } }, 500); } else { setFeedback("Miss! Try again."); setTimeout(() => setFeedback(null), 500); } };
         return (<div className="max-w-4xl mx-auto py-8 px-4 h-full flex flex-col items-center"><div className="w-full flex justify-between items-center mb-6"><button onClick={() => setInternalView('MENU')} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 flex items-center gap-1"><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>Back to Menu</button>{thPhase === 'EXPLORE' && (<div className="flex items-center gap-4"><span className="text-sm font-bold text-slate-500">Show Geometry</span><button onClick={() => setShowGeometry(!showGeometry)} className={`w-12 h-6 rounded-full p-1 transition-colors ${showGeometry ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-700'}`}><div className={`w-4 h-4 bg-white rounded-full shadow-md transform transition-transform ${showGeometry ? 'translate-x-6' : 'translate-x-0'}`} /></button></div>)}{thPhase === 'GAME' && (<span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">Score: {thGameScore} | Round: {thGameRound + 1}/10</span>)}</div>{thPhase === 'EXPLORE' && (<div className="w-full max-w-2xl flex flex-col items-center animate-in fade-in"><h2 className="text-3xl font-black text-slate-800 dark:text-white mb-2">The Slant Comparator</h2><p className="text-slate-500 mb-8 text-center">Hover over the words to analyze their geometry.</p><div className="relative w-80 h-80 bg-white dark:bg-slate-900 rounded-full border-4 border-indigo-50 dark:border-indigo-900/30 shadow-xl flex items-center justify-center mb-12"><svg viewBox="0 0 100 100" className="w-64 h-64 overflow-visible"><path d={activeVariant && activeVariant.baseOverride ? activeVariant.baseOverride : base.path} className="stroke-slate-200 dark:stroke-slate-700 fill-none stroke-[3]" />{activeVariant && (<>{!activeVariant.baseOverride && (<path d={base.path} className="stroke-slate-800 dark:stroke-slate-200 fill-none stroke-[3] opacity-50" />)}<path d={activeVariant.suffixPath || activeVariant.fullPath} className="fill-none stroke-[4] animate-[draw_1s_ease-out_forwards]" stroke={activeVariant.color} strokeDasharray="100" strokeDashoffset="100" />{showGeometry && activeVariant.geometry && (<path d={activeVariant.geometry} className="stroke-slate-400 fill-none stroke-[1]" strokeDasharray="2,2" />)}</>)}<style>{` @keyframes draw { to { stroke-dashoffset: 0; } } `}</style></svg>{variants.map((v, i) => { const angle = (i * 90) - 45; const radius = 160; const x = Math.cos((angle * Math.PI) / 180) * radius; const y = Math.sin((angle * Math.PI) / 180) * radius; return (<div key={v.id} className="absolute" style={{ transform: `translate(${x}px, ${y}px)` }} onMouseEnter={() => setActiveBranch(v.id)} onMouseLeave={() => setActiveBranch(null)}><button className={`w-24 h-24 rounded-2xl flex flex-col items-center justify-center border-2 transition-all shadow-lg ${activeBranch === v.id ? `scale-110 border-[${v.color}] bg-white dark:bg-slate-800 z-10` : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-400 opacity-90'}`} style={{ borderColor: activeBranch === v.id ? v.color : undefined }}><span className={`font-bold text-lg ${activeBranch === v.id ? 'text-slate-900 dark:text-white' : ''}`}>{v.label}</span>{activeBranch === v.id && (<div className="w-2 h-2 rounded-full mt-2" style={{ backgroundColor: v.color }} />)}</button></div>); })}</div><div className="h-16 flex items-center justify-center">{activeVariant ? (<div className="text-center animate-in fade-in slide-in-from-bottom-2"><span className="text-sm font-bold uppercase tracking-widest" style={{ color: activeVariant.color }}>Analysis</span><p className="text-slate-600 dark:text-slate-300">{activeVariant.id === 'that' && "TH curve + Inside 'A' Circle"}{activeVariant.id === 'this' && "TH curve + Soft 'S' Blend"}{activeVariant.id === 'they' && "TH curve + Inside 'E' Circle"}{activeVariant.id === 'there' && "Reverse curve (Under TH)"}</p></div>) : (<p className="text-slate-400 text-sm">Hover a word to inspect</p>)}</div><button onClick={startThGame} className="mt-8 btn-primary bg-indigo-600 hover:bg-indigo-700 shadow-indigo-500/20">Spot the Difference Game</button></div>)}{thPhase === 'GAME' && thGameTarget && (<div className="w-full max-w-md flex flex-col items-center animate-in zoom-in duration-300"><div className="mb-8 text-center"><span className="text-slate-400 uppercase tracking-widest text-xs font-bold">Find the shorthand for</span><h2 className="text-5xl font-black text-slate-800 dark:text-white mt-2">"{variants.find(v => v.id === thGameTarget)?.label}"</h2></div><div className="grid grid-cols-2 gap-4 w-full">{variants.map((v) => (<button key={v.id} onClick={() => handleGameChoice(v.id)} className="bg-white dark:bg-slate-800 p-8 rounded-2xl border-2 border-slate-200 dark:border-slate-700 hover:border-indigo-500 hover:shadow-xl transition-all flex items-center justify-center group"><svg viewBox="0 0 100 100" className="w-24 h-24 fill-none stroke-[3] stroke-slate-800 dark:stroke-slate-200 group-hover:stroke-indigo-600 group-hover:scale-110 transition-all"><path d={v.fullPath} /></svg></button>))}</div>{feedback && (<div className={`mt-8 text-2xl font-black animate-bounce ${feedback.includes('Correct') ? 'text-emerald-500' : 'text-rose-500'}`}>{feedback}</div>)}</div>)}</div>);
     }

     // --- UNIT 2 LESSON 3: The Essential Connectors ---
     if (activeLesson?.id === 'unit2-3') {
         // ... (Preserve Unit 2 Lesson 3 implementation from previous)
         // ... (Logic from previous implementation for unit2-3)
         if (!selectedWordId) {
             const handleTileClick = (id: string, index: number) => {
                 const isUnlocked = index === 0 || u2Unlocked.includes(U2L1_TILES[index-1]);
                 if (isUnlocked) {
                     setSelectedWordId(id);
                     setU2Phase('ANIMATION');
                     setU2TraceCount(0);
                     setClearTrigger(c => c+1);
                 }
             };

             const isAllMastered = U2L1_TILES.every(id => u2Unlocked.includes(id));

             return (
                 <div className="max-w-4xl mx-auto py-8 px-4 h-full flex flex-col">
                    <div className="flex justify-between items-center mb-8">
                        <button onClick={() => setInternalView('MENU')} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 flex items-center gap-1">
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                            Back to Unit 2
                        </button>
                        <h2 className="text-2xl font-black text-slate-900 dark:text-white">The Tile Grid</h2>
                    </div>

                    <p className="text-center text-slate-500 mb-8 max-w-lg mx-auto">
                        Master the 6 essential connector words. Unlock each tile to progress to the next.
                    </p>

                    <div className="grid grid-cols-2 md:grid-cols-3 gap-6 max-w-3xl mx-auto w-full">
                        {U2L1_TILES.map((id, index) => {
                            const isUnlocked = index === 0 || u2Unlocked.includes(U2L1_TILES[index-1]);
                            const isMastered = u2Unlocked.includes(id);
                            const stroke = GREGG_ALPHABET.find(s => s.id === id);

                            return (
                                <button
                                    key={id}
                                    onClick={() => handleTileClick(id, index)}
                                    disabled={!isUnlocked}
                                    className={`
                                        aspect-[4/3] rounded-2xl flex flex-col items-center justify-center p-6 border-2 transition-all relative overflow-hidden
                                        ${!isUnlocked 
                                            ? 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 cursor-not-allowed opacity-60' 
                                            : isMastered
                                                ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800 hover:border-emerald-400 hover:scale-[1.02]'
                                                : 'bg-white dark:bg-slate-900 border-indigo-200 dark:border-indigo-800 hover:border-indigo-500 hover:shadow-lg hover:scale-[1.02]'
                                        }
                                    `}
                                >
                                    {!isUnlocked && (
                                        <div className="absolute inset-0 flex items-center justify-center bg-slate-200/50 dark:bg-slate-900/50 z-10">
                                            <svg className="w-8 h-8 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                            </svg>
                                        </div>
                                    )}
                                    
                                    <div className="flex-1 flex items-center justify-center w-full">
                                        {(isMastered || isUnlocked) && (
                                            <svg viewBox="0 0 100 100" className={`w-24 h-24 fill-none stroke-[3] ${isMastered ? 'stroke-emerald-600 dark:stroke-emerald-400' : 'stroke-indigo-600 dark:stroke-indigo-400'}`}>
                                                <path d={stroke?.path} />
                                            </svg>
                                        )}
                                    </div>
                                    <span className={`font-bold text-lg uppercase tracking-wider ${isMastered ? 'text-emerald-700 dark:text-emerald-300' : isUnlocked ? 'text-indigo-700 dark:text-indigo-300' : 'text-slate-400'}`}>
                                        {stroke?.letter}
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    {isAllMastered && (
                        <div className="mt-8 flex justify-center animate-in fade-in slide-in-from-bottom">
                            <button 
                                onClick={() => setInternalView('MENU')}
                                className="px-8 py-4 bg-emerald-600 text-white rounded-2xl font-bold shadow-lg hover:scale-105 transition-all text-lg flex items-center gap-2"
                            >
                                <span>Complete Lesson</span>
                                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                            </button>
                        </div>
                    )}
                 </div>
             );
         }

         const currentStroke = GREGG_ALPHABET.find(s => s.id === selectedWordId);
         const contextData = UNIT_2_CONNECTORS_CONTEXT[selectedWordId];
         const nounStroke = GREGG_ALPHABET.find(s => s.id === contextData.nounId);

         const handleTraceSuccess = (dataUrl: string) => {
             const newCount = u2TraceCount + 1;
             setU2TraceCount(newCount);
             setClearTrigger(c => c+1);
             
             if (newCount >= 3) {
                 let nextUnlocked = [...u2Unlocked];
                 if (!u2Unlocked.includes(selectedWordId)) {
                     nextUnlocked.push(selectedWordId);
                     setU2Unlocked(nextUnlocked);
                 }
                 const allDone = U2L1_TILES.every(id => nextUnlocked.includes(id));
                 if (allDone) {
                     setFeedback("All Connectors Mastered!");
                     if (onSubLessonComplete) onSubLessonComplete('unit2-3');
                 } else {
                     setFeedback("Unlocked!");
                 }
                 setTimeout(() => {
                    setFeedback(null);
                    setSelectedWordId(null);
                 }, 1500);
             }
         };

         return (
             <div className="max-w-4xl mx-auto py-8 px-4 h-full flex flex-col items-center">
                 <div className="w-full flex justify-between items-center mb-6">
                    <button onClick={() => setSelectedWordId(null)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 flex items-center gap-1">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                        Back to Grid
                    </button>
                    <div className="flex gap-2">
                        {['ANIMATION', 'CONTEXT', 'TRACE'].map(p => (
                             <div key={p} className={`h-1 w-8 rounded-full transition-colors ${u2Phase === p ? 'bg-indigo-600' : 'bg-slate-200 dark:bg-slate-700'}`} />
                        ))}
                    </div>
                 </div>

                 {u2Phase === 'ANIMATION' && (
                     <div className="flex flex-col items-center animate-in fade-in zoom-in duration-500">
                         <h2 className="text-4xl font-black text-slate-800 dark:text-white mb-8">{currentStroke?.letter}</h2>
                         <div className="w-64 h-64 bg-white dark:bg-slate-900 rounded-3xl border border-indigo-100 dark:border-indigo-900 flex items-center justify-center relative shadow-xl">
                             <svg viewBox="0 0 100 100" className="w-48 h-48 stroke-indigo-600 dark:stroke-indigo-400 fill-none stroke-[4]">
                                <path 
                                    id="anim-path"
                                    d={currentStroke?.path} 
                                    className="animate-[draw_3s_ease-in-out_infinite]"
                                    strokeDasharray="100"
                                    strokeDashoffset="100"
                                />
                             </svg>
                             <div className="absolute inset-0 pointer-events-none animate-[hand-move_3s_ease-in-out_infinite]">
                                <span className="text-2xl absolute" style={{ offsetPath: `path('${currentStroke?.path}')`, offsetDistance: '0%' }}>✍️</span>
                             </div>
                             <style>{`
                                @keyframes draw { 0% { stroke-dashoffset: 100; opacity: 0; } 10% { opacity: 1; } 50% { stroke-dashoffset: 0; } 80% { stroke-dashoffset: 0; opacity: 1; } 100% { stroke-dashoffset: 0; opacity: 0; } }
                                @keyframes hand-move { 0% { offset-distance: 0%; opacity: 0; } 10% { opacity: 1; } 50% { offset-distance: 100%; } 80% { opacity: 0; } 100% { opacity: 0; } }
                             `}</style>
                         </div>
                         <p className="mt-8 text-slate-500 text-center max-w-sm">{currentStroke?.description}</p>
                         <button onClick={() => setU2Phase('CONTEXT')} className="mt-8 btn-primary">Next: See Connection</button>
                     </div>
                 )}

                 {u2Phase === 'CONTEXT' && (
                     <div className="flex flex-col items-center justify-center w-full animate-in fade-in slide-in-from-right duration-500">
                         <h2 className="text-3xl font-bold text-slate-800 dark:text-white mb-12">Connecting Words</h2>
                         <div className="flex items-center justify-center gap-4 md:gap-8 mb-8 flex-wrap">
                             <div className="flex flex-col items-center">
                                 <div className="w-24 h-24 bg-white dark:bg-slate-800 rounded-2xl border border-indigo-200 flex items-center justify-center">
                                     <svg viewBox="0 0 100 100" className="w-16 h-16 stroke-indigo-600 dark:stroke-indigo-400 fill-none stroke-[3]">
                                         <path d={currentStroke?.path} />
                                     </svg>
                                 </div>
                                 <span className="mt-2 font-bold text-indigo-600">{currentStroke?.letter}</span>
                             </div>
                             <span className="text-3xl font-black text-slate-300">+</span>
                             <div className="flex flex-col items-center">
                                 <div className="w-24 h-24 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 flex items-center justify-center">
                                     <svg viewBox="0 0 100 100" className="w-16 h-16 stroke-slate-600 dark:stroke-slate-300 fill-none stroke-[3]">
                                         <path d={nounStroke?.path} />
                                     </svg>
                                 </div>
                                 <span className="mt-2 font-bold text-slate-500">{contextData.nounWord}</span>
                             </div>
                         </div>
                         <div className="flex flex-col items-center animate-in fade-in slide-in-from-bottom duration-700 delay-300">
                            <svg className="w-8 h-8 text-indigo-500 mb-4 animate-bounce" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                            </svg>
                            <div className="w-64 h-48 bg-indigo-50 dark:bg-slate-800 rounded-3xl border-2 border-indigo-200 dark:border-indigo-900 flex items-center justify-center shadow-lg transform transition-transform hover:scale-105">
                                 <svg viewBox="0 0 100 100" className="w-40 h-40 stroke-indigo-700 dark:stroke-indigo-400 fill-none stroke-[3]">
                                     <path d={contextData.joinedPath} />
                                 </svg>
                            </div>
                            <span className="mt-4 font-black text-2xl text-indigo-800 dark:text-indigo-200">"{contextData.phrase}"</span>
                         </div>
                         <button onClick={() => setU2Phase('TRACE')} className="mt-12 btn-primary">Ready to Practice</button>
                     </div>
                 )}

                 {u2Phase === 'TRACE' && (
                     <div className="flex flex-col items-center w-full animate-in fade-in slide-in-from-bottom duration-500">
                         <div className="mb-6 text-center">
                             <h2 className="text-3xl font-bold text-slate-800 dark:text-white mb-2">Unlock: {currentStroke?.letter}</h2>
                             <p className="text-slate-500">Trace the stroke accurately 3 times.</p>
                         </div>
                         <div className="flex gap-2 mb-6">
                             {[0, 1, 2].map(i => (
                                 <div key={i} className={`w-12 h-2 rounded-full transition-all ${i < u2TraceCount ? 'bg-emerald-500' : 'bg-slate-200 dark:bg-slate-700'}`} />
                             ))}
                         </div>
                         <div className="relative">
                            <StrokeCanvas 
                                width={350} 
                                height={250} 
                                onDrawComplete={handleTraceSuccess}
                                clearTrigger={clearTrigger}
                                ghostPath={currentStroke?.path}
                                strokeColor="#2563eb"
                            />
                            <span className="text-xs text-slate-400 mt-2 block text-center uppercase font-bold tracking-widest">Draw Here</span>
                         </div>
                         {feedback && <div className="mt-6 text-xl font-bold text-emerald-500 animate-bounce">{feedback}</div>}
                     </div>
                 )}
             </div>
         );
     }
     
     // --- UNIT 3 Lesson 3: Alphabetic Brief Forms ---
     if (activeLesson?.id === 'unit3-3') {
         const toggleCard = (id: string) => {
             setFlippedCards(prev => ({ ...prev, [id]: !prev[id] }));
         };

         return (
             <div className="max-w-6xl mx-auto py-8 px-4 h-full flex flex-col items-center">
                 <div className="w-full flex justify-between items-center mb-8">
                    <button onClick={() => setInternalView('MENU')} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 flex items-center gap-1">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                        Exit Lesson
                    </button>
                    <h2 className="text-2xl font-black text-slate-900 dark:text-white">Alphabetic Briefs Flashcards</h2>
                 </div>

                 <p className="text-center text-slate-500 mb-8">Click a card to reveal its common meanings.</p>
                 
                 <div className="grid grid-cols-2 md:grid-cols-4 gap-6 w-full">
                     {ALPHABETIC_BRIEFS_DATA.map((item) => {
                         const stroke = GREGG_ALPHABET.find(s => s.id === item.id);
                         const isFlipped = flippedCards[item.id];
                         
                         return (
                             <div 
                                key={item.id} 
                                className="group h-64 perspective-1000 cursor-pointer"
                                onClick={() => toggleCard(item.id)}
                             >
                                 <div className={`relative w-full h-full transition-all duration-500 transform-style-3d ${isFlipped ? 'rotate-y-180' : ''}`}>
                                     
                                     {/* Front Face */}
                                     <div className="absolute inset-0 backface-hidden bg-white dark:bg-slate-900 rounded-2xl border-2 border-indigo-100 dark:border-indigo-900 shadow-lg flex flex-col items-center justify-center p-6 group-hover:border-indigo-400 transition-colors">
                                         <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 absolute top-4">{item.category}</div>
                                         <div className="w-24 h-24">
                                             <svg viewBox="0 0 100 100" className="w-full h-full stroke-indigo-600 dark:stroke-indigo-400 fill-none stroke-[4]">
                                                 <path d={stroke?.path} />
                                             </svg>
                                         </div>
                                         <div className="mt-4 text-sm text-slate-400">Click to Flip</div>
                                     </div>

                                     {/* Back Face */}
                                     <div className="absolute inset-0 backface-hidden rotate-y-180 bg-indigo-600 dark:bg-indigo-800 rounded-2xl shadow-xl flex flex-col items-center justify-center p-6 text-center">
                                         <div className="text-xs font-bold text-indigo-300 uppercase tracking-widest mb-4 absolute top-4">Meanings</div>
                                         <div className="space-y-2">
                                             {item.meanings.map((m, i) => (
                                                 <div key={i} className="text-2xl font-black text-white">{m}</div>
                                             ))}
                                         </div>
                                     </div>

                                 </div>
                             </div>
                         );
                     })}
                 </div>

                 {/* New Complete Lesson Button */}
                 <div className="mt-12 w-full flex justify-center">
                     <button 
                        onClick={() => { if(onSubLessonComplete) onSubLessonComplete('unit3-3'); setInternalView('MENU'); }} 
                        className="btn-primary w-full md:w-auto shadow-lg shadow-emerald-500/20 bg-emerald-600 hover:bg-emerald-700"
                     >
                         Complete Lesson
                     </button>
                 </div>

                 {/* Tailwind Utilities for 3D Transform injected via style tag */}
                 <style>{`
                    .perspective-1000 { perspective: 1000px; }
                    .transform-style-3d { transform-style: preserve-3d; }
                    .backface-hidden { backface-visibility: hidden; }
                    .rotate-y-180 { transform: rotateY(180deg); }
                 `}</style>
             </div>
         );
     }

     // --- UNIT 3 Lesson 4: Context Disambiguation ---
     if (activeLesson?.id === 'unit3-4') {
        const currentData = UNIT_3_CONTEXT_DATA[contextLevel];
        const handleOptionSelect = (selectedId: string) => {
             if (contextSelection) return; // Prevent multi-click
             setContextSelection(selectedId);
             
             const isCorrect = selectedId === currentData.targetId;
             if (isCorrect) {
                 setContextScore(s => s + 1);
                 setFeedback("Correct!");
                 // Mark progress for this specific brief form
                 onProgressUpdate(selectedId, true);
             } else {
                 setFeedback("Incorrect.");
             }

             // Auto advance
             setTimeout(() => {
                 setContextSelection(null);
                 setFeedback(null);
                 if (contextLevel < UNIT_3_CONTEXT_DATA.length - 1) {
                     setContextLevel(l => l + 1);
                 } else {
                     setContextComplete(true);
                     if (onSubLessonComplete) onSubLessonComplete('unit3-4');
                 }
             }, 1500);
        };

        if (contextComplete) {
            return (
                <div className="max-w-4xl mx-auto py-8 px-4 h-full flex flex-col items-center justify-center animate-in zoom-in">
                    <div className="w-24 h-24 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center mb-6">
                         <svg className="w-12 h-12 text-emerald-600 dark:text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                         </svg>
                    </div>
                    <h2 className="text-4xl font-black text-slate-900 dark:text-white mb-2">Lesson Complete!</h2>
                    <p className="text-slate-500 mb-8 text-xl">
                        You scored <strong className="text-emerald-600">{contextScore}/{UNIT_3_CONTEXT_DATA.length}</strong> on Context Clues.
                    </p>
                    <button onClick={() => setInternalView('MENU')} className="btn-primary bg-indigo-600">Back to Unit 3 Menu</button>
                </div>
            );
        }

        return (
            <div className="max-w-4xl mx-auto py-8 px-4 h-full flex flex-col items-center">
                {/* Header */}
                 <div className="w-full flex justify-between items-center mb-8">
                    <button onClick={() => setInternalView('MENU')} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 flex items-center gap-1">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                        Exit
                    </button>
                    <div className="flex gap-1">
                         {UNIT_3_CONTEXT_DATA.map((_, i) => (
                             <div key={i} className={`w-8 h-2 rounded-full ${i < contextLevel ? 'bg-emerald-500' : i === contextLevel ? 'bg-indigo-500' : 'bg-slate-200 dark:bg-slate-700'}`}></div>
                         ))}
                    </div>
                 </div>

                 <div className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl shadow-xl p-10 border border-slate-100 dark:border-slate-800 flex flex-col items-center animate-in slide-in-from-right duration-300">
                      <span className="text-xs font-bold text-indigo-500 uppercase tracking-widest mb-6 bg-indigo-50 dark:bg-indigo-900/20 px-3 py-1 rounded-full">Fill in the Blank</span>
                      
                      {/* Sentence Display */}
                      <h3 className="text-3xl font-medium text-slate-800 dark:text-white mb-10 text-center leading-relaxed">
                          {currentData.prefix}
                          <span className={`inline-block border-b-4 px-2 transition-colors duration-300 ${contextSelection === currentData.targetId ? 'border-emerald-500 text-emerald-600 font-bold' : 'border-slate-300 dark:border-slate-600 min-w-[3ch] text-transparent'}`}>
                              {contextSelection === currentData.targetId ? currentData.word : "___"}
                          </span>
                          {currentData.suffix}
                      </h3>

                      {/* Options Grid */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 w-full">
                          {currentData.options.map(optId => {
                              const stroke = GREGG_ALPHABET.find(s => s.id === optId);
                              const isSelected = contextSelection === optId;
                              const isTarget = optId === currentData.targetId;
                              
                              // Visual State Logic
                              let cardClass = "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-indigo-400 hover:shadow-md";
                              if (contextSelection) {
                                  if (isSelected && isTarget) {
                                      cardClass = "bg-emerald-100 dark:bg-emerald-900/30 border-emerald-500 shadow-emerald-500/20";
                                  } else if (isSelected && !isTarget) {
                                      cardClass = "bg-rose-100 dark:bg-rose-900/30 border-rose-500 opacity-80";
                                  } else if (!isSelected && isTarget) {
                                      // Reveal correct answer if wrong one picked
                                      cardClass = "bg-emerald-50 dark:bg-emerald-900/10 border-emerald-300 border-dashed";
                                  } else {
                                      cardClass = "bg-slate-50 dark:bg-slate-900/50 border-slate-100 dark:border-slate-800 opacity-50";
                                  }
                              }

                              return (
                                  <button
                                      key={optId}
                                      onClick={() => handleOptionSelect(optId)}
                                      disabled={!!contextSelection}
                                      className={`p-4 rounded-2xl border-2 flex flex-col items-center justify-center transition-all duration-300 ${cardClass}`}
                                  >
                                      <div className="w-16 h-16 pointer-events-none">
                                          <svg viewBox="0 0 100 100" className={`w-full h-full fill-none stroke-[3] ${contextSelection && isTarget ? 'stroke-emerald-600 dark:stroke-emerald-400' : 'stroke-slate-800 dark:stroke-slate-200'}`}>
                                              <path d={stroke?.path} />
                                          </svg>
                                      </div>
                                  </button>
                              );
                          })}
                      </div>

                      {/* Hint / Feedback */}
                      <div className="h-12 mt-8 flex items-center justify-center w-full">
                          {feedback ? (
                              <span className={`text-xl font-bold animate-bounce ${feedback === 'Correct!' ? 'text-emerald-500' : 'text-rose-500'}`}>
                                  {feedback}
                              </span>
                          ) : (
                              <span className="text-slate-400 text-sm italic">{currentData.hint}</span>
                          )}
                      </div>
                 </div>
            </div>
        );
     }

     if (activeLesson?.id === 'unit3-2') {
         // ... (Preserve Unit 3 Lesson 2 Bingo implementation)
         const currentTargetId = bingoQueue[0];
         const currentTargetStroke = GREGG_ALPHABET.find(s => s.id === currentTargetId);
         const handleBingoClick = (id: string) => {
             if (bingoComplete) return;
             if (id === currentTargetId) {
                 const newFound = [...bingoFound, id];
                 setBingoFound(newFound);
                 setBingoWrong(null);
                 const newQueue = bingoQueue.slice(1);
                 setBingoQueue(newQueue);
                 if (newQueue.length === 0) {
                     setBingoComplete(true);
                     if (onSubLessonComplete) onSubLessonComplete('unit3-2');
                 }
             } else {
                 setBingoWrong(id);
                 setTimeout(() => setBingoWrong(null), 500);
             }
         };
         return (
             <div className="max-w-4xl mx-auto py-8 px-4 h-full flex flex-col items-center">
                 <div className="w-full flex justify-between items-center mb-6">
                    <button onClick={() => setInternalView('MENU')} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 flex items-center gap-1">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                        Exit Bingo
                    </button>
                    <div className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                        {bingoComplete ? "Complete!" : `Remaining: ${bingoQueue.length}`}
                    </div>
                 </div>
                 {bingoComplete ? (
                     <div className="bg-white dark:bg-slate-900 p-12 rounded-3xl shadow-xl text-center border border-emerald-100 dark:border-emerald-900/30 animate-in zoom-in">
                         <h2 className="text-6xl font-black text-emerald-500 mb-4">BINGO!</h2>
                         <p className="text-slate-600 dark:text-slate-300 text-lg mb-8">You found all the words.</p>
                         <button onClick={() => setInternalView('MENU')} className="btn-primary bg-emerald-500 hover:bg-emerald-600">Back to Menu</button>
                     </div>
                 ) : (
                     <div className="w-full max-w-md">
                         <div className="mb-8 text-center bg-indigo-600 text-white p-8 rounded-2xl shadow-lg shadow-indigo-500/30">
                             <span className="text-indigo-200 text-xs font-bold uppercase tracking-widest mb-2 block">Find the symbol for</span>
                             <h2 className="text-5xl font-black">{currentTargetStroke?.letter}</h2>
                         </div>
                         <div className="grid grid-cols-4 gap-3">
                             {bingoGrid.map(id => {
                                 const stroke = GREGG_ALPHABET.find(s => s.id === id);
                                 const isFound = bingoFound.includes(id);
                                 const isWrong = bingoWrong === id;
                                 return (
                                     <button 
                                        key={id}
                                        onClick={() => handleBingoClick(id)}
                                        className={`
                                            aspect-square rounded-xl flex items-center justify-center border-2 transition-all
                                            ${isFound 
                                                ? 'bg-emerald-500 border-emerald-500 text-white shadow-inner' 
                                                : isWrong
                                                    ? 'bg-rose-500 border-rose-500 text-white animate-shake'
                                                    : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-indigo-400 hover:shadow-md'
                                            }
                                        `}
                                     >
                                        <svg viewBox="0 0 100 100" className={`w-3/4 h-3/4 stroke-[3] fill-none ${isFound || isWrong ? 'stroke-white' : 'stroke-slate-800 dark:stroke-slate-200'}`}>
                                            <path d={stroke?.path} />
                                        </svg>
                                     </button>
                                 );
                             })}
                         </div>
                         <style>{`
                            @keyframes shake {
                                0%, 100% { transform: translateX(0); }
                                25% { transform: translateX(-5px); }
                                75% { transform: translateX(5px); }
                            }
                            .animate-shake { animation: shake 0.3s cubic-bezier(.36,.07,.19,.97) both; }
                         `}</style>
                     </div>
                 )}
             </div>
         );
     }

     // ... (Lesson 3.1 & Generic fallback from previous implementation)
     if (activeLesson?.id === 'unit3-1' && !selectedWordId) {
        // ... (Brief Form Dashboard)
        const words = Array.from(new Set(activeLesson.exercises.map(e => e.targetId))).map(id => GREGG_ALPHABET.find(s => s.id === id)!);
        return (<div className="max-w-6xl mx-auto py-8 px-4 h-full flex flex-col"><div className="flex justify-between items-center mb-8"><button onClick={() => setInternalView('MENU')} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 flex items-center gap-1"><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>Back to Unit 3 Menu</button><h2 className="text-2xl font-black text-slate-900 dark:text-white">Brief Forms Collection</h2></div><div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">{words.map(word => { const userProg = progress.find(p => p.strokeId === word.id); const level = userProg?.level || 0; const percent = (level / 5) * 100; return (<button key={word.id} onClick={() => { setSelectedWordId(word.id); setActiveExerciseIndex(0); setFeedback(null); setTranscriptionInput(""); }} className="flex flex-col items-center bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 hover:shadow-lg hover:border-indigo-500 transition-all group"><div className="w-16 h-16 mb-4 flex items-center justify-center"><svg viewBox="0 0 100 100" className="w-full h-full stroke-slate-800 dark:stroke-slate-200 fill-none stroke-[3] group-hover:stroke-indigo-600 dark:group-hover:stroke-indigo-400 transition-colors"><path d={word.path} /></svg></div><span className="font-bold text-slate-700 dark:text-slate-300 mb-3 text-center text-sm">{word.letter}</span><div className="w-full h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden"><div className={`h-full transition-all duration-500 ${level >= 4 ? 'bg-emerald-500' : 'bg-indigo-500'}`} style={{ width: `${percent}%` }} /></div></button>); })}</div></div>);
     }

     if (!activeLesson) { return (<div className="flex flex-col items-center justify-center h-full text-center"><div className="w-24 h-24 bg-indigo-50 dark:bg-indigo-900/20 rounded-full flex items-center justify-center mb-6"><svg className="w-12 h-12 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg></div><h2 className="text-3xl font-bold text-slate-800 dark:text-white mb-2">Lesson In Development</h2><p className="text-slate-500 mb-8 max-w-md">Our stenographers are transcribing this lesson. Check back soon!</p><button onClick={() => setInternalView('MENU')} className="btn-primary">Back to Menu</button></div>); }
     
     // Generic Exercise Loop
     const currentExercise = activeLesson.exercises[activeExerciseIndex];
     if (!currentExercise) { return (<div className="flex flex-col items-center justify-center h-full"><p>Lesson Complete!</p><button onClick={() => setSelectedWordId(null)} className="btn-primary mt-4">Back to List</button></div>); }
     const targetStroke = GREGG_ALPHABET.find(s => s.id === currentExercise.targetId);
     const handleNextExercise = () => { if (activeExerciseIndex < activeLesson.exercises.length - 1) { setActiveExerciseIndex(prev => prev + 1); setFeedback(null); setTranscriptionInput(""); setCanvasData(null); setShowAnswerKey(false); setClearTrigger(prev => prev + 1); } else { setFeedback("Complete!"); setTimeout(() => { setFeedback(null); if (activeLesson.id === 'unit3-1') { setSelectedWordId(null); } else { if (onSubLessonComplete) onSubLessonComplete(activeLesson.id); setInternalView('MENU'); } }, 1000); } };
     const handleSelfCheckValidation = (correct: boolean) => { if (correct) { setFeedback("Marked as Correct."); onProgressUpdate(currentExercise.targetId, true); setTimeout(handleNextExercise, 500); } else { setFeedback("Marked for review. Try again!"); onProgressUpdate(currentExercise.targetId, false); setShowAnswerKey(false); setClearTrigger(prev => prev + 1); setCanvasData(null); } };
     const handleTranscriptionCheck = () => { const answers = (currentExercise.data?.answers as string[]) || []; if (answers.includes(transcriptionInput.trim().toLowerCase())) { setFeedback("Correct! Well done."); onProgressUpdate(currentExercise.targetId, true); setTimeout(handleNextExercise, 1000); } else { setFeedback(`Incorrect. The answer is "${answers[0]}".`); } };
     if (!targetStroke) return <div>Stroke data missing...</div>;
     return (<div className="max-w-4xl mx-auto py-8 px-4 h-full flex flex-col"><div className="flex justify-between items-center mb-6"><button onClick={() => { if (activeLesson.id === 'unit3-1') { setSelectedWordId(null); } else { setInternalView('MENU'); } }} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 flex items-center gap-1"><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>{activeLesson.id === 'unit3-1' ? 'Back to List' : 'Back to Unit Menu'}</button><div className="text-xs font-bold text-slate-400 uppercase tracking-widest">{activeLesson.title} • {activeExerciseIndex + 1}/{activeLesson.exercises.length}</div></div><div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl p-8 md:p-12 border border-slate-100 dark:border-slate-800 flex-1 flex flex-col items-center justify-center"><div className="text-center mb-8"><span className="text-xs font-bold text-indigo-500 uppercase tracking-widest mb-2 block">{currentExercise.type}</span><h2 className="text-3xl font-black text-slate-800 dark:text-white mb-2">{currentExercise.prompt}</h2>{currentExercise.data?.explanation && (<p className="text-slate-600 dark:text-slate-300 max-w-lg mx-auto mt-2">{currentExercise.data.explanation}</p>)}</div><div className="flex flex-col items-center w-full max-w-md relative">{currentExercise.type === 'DEMONSTRATION' && (<div className="w-[300px] h-[200px] flex items-center justify-center border border-slate-100 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-800"><svg viewBox="0 0 100 100" className="w-48 h-48 stroke-indigo-600 dark:stroke-indigo-400 fill-none stroke-[4]"><path d={targetStroke.path} className="animate-[draw_3s_ease-in-out_infinite]" strokeDasharray="100" strokeDashoffset="100" /><style>{` @keyframes draw { 0% { stroke-dashoffset: 100; opacity: 0; } 10% { opacity: 1; } 50% { stroke-dashoffset: 0; } 80% { stroke-dashoffset: 0; opacity: 1; } 100% { stroke-dashoffset: 0; opacity: 0; } } `}</style></svg></div>)}{(currentExercise.type === 'TRACING' || currentExercise.type === 'SELF_CHECK') && (<div className="relative"><StrokeCanvas width={350} height={250} onDrawComplete={setCanvasData} clearTrigger={clearTrigger} ghostPath={(currentExercise.type === 'TRACING' || (showAnswerKey && currentExercise.type === 'SELF_CHECK')) ? targetStroke.path : undefined} strokeColor="#2563eb" />{!showAnswerKey && <span className="text-xs text-slate-400 mt-2 block text-center uppercase font-bold tracking-widest">Draw Here</span>}</div>)}{currentExercise.type === 'TRANSCRIPTION' && (<div className="flex flex-col items-center w-full"><div className="w-[300px] h-[200px] bg-slate-50 dark:bg-slate-800 rounded-lg border-2 border-slate-200 dark:border-slate-700 flex items-center justify-center mb-6"><svg viewBox="0 0 100 100" className="w-32 h-32 stroke-slate-900 dark:stroke-white fill-none stroke-[3]"><path d={targetStroke.path} /></svg></div><input type="text" value={transcriptionInput} onChange={(e) => setTranscriptionInput(e.target.value)} placeholder="Type the English word..." className="w-full text-center text-2xl font-bold py-3 border-b-2 border-slate-300 dark:border-slate-600 bg-transparent focus:border-indigo-600 focus:outline-none dark:text-white" onKeyDown={(e) => e.key === 'Enter' && handleTranscriptionCheck()} autoFocus /></div>)}</div><div className="mt-8 w-full max-w-xs">{feedback && <div className={`mb-4 text-center font-bold ${feedback.includes('Correct') ? 'text-emerald-500' : 'text-indigo-500'}`}>{feedback}</div>}{currentExercise.type === 'DEMONSTRATION' && <button onClick={handleNextExercise} className="w-full btn-primary">Continue</button>}{currentExercise.type === 'TRANSCRIPTION' && <button onClick={handleTranscriptionCheck} className="w-full btn-primary">Check Answer</button>}{currentExercise.type === 'SELF_CHECK' && (<div className="flex flex-col gap-3">{!showAnswerKey ? (<button onClick={() => { if(!canvasData) { setFeedback("Please draw something first."); return; } setShowAnswerKey(true); setFeedback(null); }} className="w-full btn-primary">Reveal Answer Key</button>) : (<div className="flex gap-4"><button onClick={() => handleSelfCheckValidation(false)} className="flex-1 py-3 bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400 rounded-xl font-bold hover:bg-rose-200">Needs Work</button><button onClick={() => handleSelfCheckValidation(true)} className="flex-1 py-3 bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 rounded-xl font-bold hover:bg-emerald-200">Looks Good!</button></div>)}</div>)}</div></div><style>{` .btn-primary { @apply px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow-lg transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed; } `}</style></div>);
  }

  // =========================================================
  // VIEW 3: UNIT 1 (FULL LOGIC RESTORED)
  // =========================================================
  const renderOverview = () => {
    const strokeUnits = LESSON_1_STRUCTURE.filter(u => u.type === 'STROKES');
    const renderGroup = (unit: SubUnit) => (
        <div key={unit.id} className="bg-slate-50 dark:bg-slate-800 p-4 rounded-xl border border-slate-100 dark:border-slate-700">
            <h4 className="font-bold text-xs text-slate-400 uppercase tracking-wider mb-3 text-center">
                {unit.title}
            </h4>
            <div className="flex justify-between items-end gap-2">
                {unit.strokes?.map(strokeId => {
                    const strokeDef = GREGG_ALPHABET.find(s => s.id === strokeId);
                    const p = progress.find(px => px.strokeId === strokeId);
                    const level = p ? p.level : 0;
                    if (!strokeDef) return null;
                    return (
                        <button 
                            key={strokeId} 
                            onClick={() => jumpToStroke(strokeId)}
                            className="flex-1 flex flex-col items-center hover:-translate-y-1 transition-transform"
                            title={strokeDef.description}
                        >
                            <div className="w-16 h-16 flex items-center justify-center relative">
                                <svg viewBox="0 0 100 100" className="w-full h-full stroke-blue-900 dark:stroke-blue-400 fill-none stroke-[3]">
                                    <path d={strokeDef.path} />
                                </svg>
                            </div>
                            <span className="text-lg font-black text-slate-700 dark:text-slate-200">{strokeDef.letter}</span>
                            <div className="w-full h-1 bg-slate-200 dark:bg-slate-700 rounded-full mt-1 overflow-hidden">
                                <div className="h-full bg-emerald-500 transition-all duration-500" style={{ width: `${(level/5)*100}%` }}></div>
                            </div>
                        </button>
                    )
                })}
            </div>
        </div>
    );
    return (
      <div className="flex flex-col animate-in fade-in h-full">
        <h3 className="text-3xl font-black mb-2 text-slate-800 dark:text-white">Gregg Alphabet Proportions</h3>
        <p className="text-slate-500 mb-6">Click any character to jump directly to its lesson.</p>
        <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar space-y-6">
            <div><span className="text-xs font-bold text-indigo-500 uppercase mb-2 block">Upward Characters</span><div className="grid grid-cols-1 md:grid-cols-3 gap-4">{strokeUnits.slice(0, 3).map(renderGroup)}</div></div>
            <div><span className="text-xs font-bold text-indigo-500 uppercase mb-2 block">Horizontal Characters</span><div className="grid grid-cols-1 md:grid-cols-3 gap-4">{strokeUnits.slice(3, 6).map(renderGroup)}</div></div>
            <div><span className="text-xs font-bold text-indigo-500 uppercase mb-2 block">Downward Characters</span><div className="grid grid-cols-1 md:grid-cols-3 gap-4">{strokeUnits.slice(6, 9).map(renderGroup)}</div></div>
            <div><span className="text-xs font-bold text-indigo-500 uppercase mb-2 block">Vowels</span><div className="grid grid-cols-1 md:grid-cols-3 gap-4">{strokeUnits.slice(9, 10).map(renderGroup)}</div></div>
        </div>
        <div className="mt-6 flex justify-center pt-4 border-t border-slate-100 dark:border-slate-800">
            <button onClick={nextUnit} className="btn-primary w-full md:w-auto shadow-indigo-500/20">Start Sequential Lesson</button>
        </div>
      </div>
    );
  };

  const renderAnimation = () => { if (!lessonStroke) return null; return (<div className="flex flex-col items-center animate-in fade-in"><h3 className="text-2xl font-bold mb-4 text-slate-800 dark:text-white">Watch the Stroke: {lessonStroke.letter}</h3><p className="mb-8 text-slate-500">Observe the direction and length.</p><div className="flex gap-4 mb-8">{[1, 2, 3].map((speed) => (<div key={speed} className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700"><span className="text-xs uppercase font-bold text-slate-400 block mb-2 text-center">{speed === 1 ? 'Slow' : speed === 2 ? 'Normal' : 'Fast'}</span><svg viewBox="0 0 100 100" className="w-24 h-24 stroke-blue-900 dark:stroke-blue-400 fill-none stroke-[3]"><path d={lessonStroke.path} className="animate-draw" style={{ strokeDasharray: 200, strokeDashoffset: 200, animation: `draw ${4/speed}s ease-in-out infinite` }}/></svg></div>))}</div><button onClick={nextPhase} className="btn-primary">Ready to Trace</button><style>{`@keyframes draw { 0% { stroke-dashoffset: 200; } 50% { stroke-dashoffset: 0; } 100% { stroke-dashoffset: 0; } }`}</style></div>); };
  const renderTrace = () => { if (!lessonStroke) return null; return (<div className="flex flex-col items-center animate-in fade-in"><h3 className="text-2xl font-bold mb-2 text-slate-800 dark:text-white">Trace: {lessonStroke.letter}</h3><p className="mb-6 text-slate-500">Trace over the ghost line to get the feel.</p><StrokeCanvas onDrawComplete={() => {}} ghostPath={lessonStroke.path} width={300} height={200} clearTrigger={clearTrigger} strokeColor="#2563eb" /><button onClick={nextPhase} className="btn-primary mt-6">I've got the feel</button></div>); };
  const renderPractice = () => { if (!lessonStroke) return null; const handleDraw = (dataUrl: string) => { setPracticeCount(c => c + 1); setPracticeDrawings(p => [...p, dataUrl]); setClearTrigger(c => c + 1); }; if (practiceCount >= 5) { return (<div className="flex flex-col items-center animate-in fade-in w-full"><h3 className="text-2xl font-bold mb-4 text-slate-800 dark:text-white">Review Your Practice</h3><div className="flex flex-col md:flex-row gap-8 w-full items-start justify-center mb-8"><div className="flex flex-col items-center w-full md:w-auto"><span className="text-xs uppercase font-bold text-slate-400 mb-2">Target: {lessonStroke.letter}</span><div className="w-32 h-32 bg-white dark:bg-slate-800 rounded-xl border-2 border-indigo-100 dark:border-indigo-900 flex items-center justify-center shadow-sm"><svg viewBox="0 0 100 100" className="w-24 h-24 stroke-blue-900 dark:stroke-blue-400 fill-none stroke-[3]"><path d={lessonStroke.path} /></svg></div></div><div className="flex-1 w-full"><span className="text-xs uppercase font-bold text-slate-400 mb-2 block text-center md:text-left">Your 5 Attempts</span><div className="grid grid-cols-3 sm:grid-cols-5 gap-3">{practiceDrawings.map((img, i) => (<div key={i} className="flex flex-col items-center"><div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg w-full aspect-[3/2] flex items-center justify-center overflow-hidden relative"><img src={img} alt={`Attempt ${i+1}`} className="w-full h-full object-contain p-1" /></div></div>))}</div></div></div><div className="flex gap-4"><button onClick={() => { setPracticeCount(0); setPracticeDrawings([]); }} className="px-6 py-3 rounded-xl font-bold border-2 border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors">Practice Again</button><button onClick={nextPhase} className="btn-primary">Continue to Quiz</button></div></div>); } return (<div className="flex flex-col items-center animate-in fade-in"><h3 className="text-2xl font-bold mb-2 text-slate-800 dark:text-white">Practice: {lessonStroke.letter}</h3><p className="mb-6 text-slate-500">Draw the stroke 5 times from memory.</p><div className="mb-6 flex gap-2">{[...Array(5)].map((_, i) => (<div key={i} className={`w-4 h-4 rounded-full transition-all ${i < practiceCount ? 'bg-blue-600' : 'bg-slate-200 dark:bg-slate-700'}`}></div>))}</div><StrokeCanvas onDrawComplete={handleDraw} width={300} height={200} clearTrigger={clearTrigger} strokeColor="#2563eb"/></div>); };
  const renderQuiz = () => { if (!currentQuizStroke) return null; const handleSelect = (id: string) => { setQuizSelection(id); const isCorrect = id === currentQuizStroke.id; if (isCorrect) { onProgressUpdate(currentQuizStroke.id, true); setTimeout(() => { if (currentQuizIndex < quizQueue.length - 1) setCurrentQuizIndex(p => p + 1); else nextPhase(); }, 1000); } else { onProgressUpdate(currentQuizStroke.id, false); } }; return (<div className="flex flex-col items-center animate-in fade-in"><div className="mb-2 flex items-center gap-2"><h3 className="text-2xl font-bold text-slate-800 dark:text-white">Identify: {currentQuizStroke.letter}</h3></div><div className="grid grid-cols-3 gap-6">{quizOptions.map((opt) => (<button key={opt.id} onClick={() => handleSelect(opt.id)} className={`p-6 rounded-xl border-2 transition-all flex items-center justify-center ${quizSelection === opt.id ? opt.id === currentQuizStroke.id ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20' : 'border-rose-500 bg-rose-50 dark:bg-rose-900/20' : 'border-slate-200 dark:border-slate-700 hover:border-indigo-400 bg-white dark:bg-slate-800'}`}><svg viewBox="0 0 100 100" className="w-16 h-16 stroke-slate-700 dark:stroke-slate-200 fill-none stroke-[3]"><path d={opt.path} /></svg></button>))}</div></div>); };
  const renderBigWordsDashboard = () => { const words = subUnit.strokes ? subUnit.strokes.map(id => GREGG_ALPHABET.find(s => s.id === id)!) : []; return (<div className="flex flex-col items-center animate-in fade-in w-full"><h3 className="text-2xl font-bold mb-2 text-slate-800 dark:text-white">The "Big 4" Brief Forms</h3><p className="text-slate-500 mb-8">These 4 words appear in 25% of all English text.</p><div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8 w-full max-w-4xl">{words.map(word => { const userProg = progress.find(p => p.strokeId === word.id); const level = userProg?.level || 0; return (<button key={word.id} onClick={() => { const idx = subUnit.strokes!.indexOf(word.id); setCurrentStrokeIdx(idx); setSubUnitPhase('ANIMATION'); }} className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 hover:border-indigo-500 dark:hover:border-indigo-500 transition-all flex flex-col items-center group"><div className="w-20 h-20 mb-2 flex items-center justify-center"><svg viewBox="0 0 100 100" className="w-full h-full stroke-slate-800 dark:stroke-slate-200 fill-none stroke-[3] group-hover:stroke-indigo-600 transition-colors"><path d={word.path} /></svg></div><span className="font-bold text-lg mb-2 text-slate-700 dark:text-slate-300">{word.letter}</span><div className="w-full h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden"><div className="h-full bg-emerald-500 transition-all" style={{ width: `${(level/5)*100}%` }}></div></div></button>) })}</div><button onClick={() => { setCurrentStrokeIdx(0); setSubUnitPhase('ANIMATION'); }} className="btn-primary">Start Sequential Practice</button></div>); };
  const renderPhonetics = () => { const challenge = currentPhoneticChallenge; if (!challenge) return null; if (phoneticPhase === 'DECODE') { const options = [challenge.roman, ...challenge.distractors].sort(() => 0.5 - Math.random()); const handleOptionClick = (option: string) => { if (option === challenge.roman) { setFeedback(`Correct! ${challenge.hint}`); setTimeout(() => { setFeedback(null); setPhoneticPhase('BUILD'); }, 1500); } else { setFeedback("Try again. Listen to the sounds."); } }; return (<div className="flex flex-col items-center animate-in fade-in max-w-lg mx-auto w-full"><span className="text-xs font-bold text-indigo-500 uppercase tracking-widest mb-2">Phonetic Decoding {phoneticWordIdx + 1}/{PHONETIC_CHALLENGES.length}</span><h3 className="text-4xl font-black mb-4 text-slate-800 dark:text-white">"{challenge.word}"</h3><p className="text-slate-500 mb-8 text-center">Which sequence of shorthand sounds matches this word?</p><div className="grid gap-3 w-full">{options.map((opt, i) => (<button key={i} onClick={() => handleOptionClick(opt)} className="p-4 rounded-xl border-2 border-slate-200 dark:border-slate-700 hover:border-indigo-500 dark:hover:border-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 font-bold text-lg text-slate-700 dark:text-slate-200 transition-all">{opt}</button>))}</div>{feedback && <div className={`mt-6 p-3 rounded-lg font-bold ${feedback.includes('Correct') ? 'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/30' : 'text-rose-600 bg-rose-50 dark:bg-rose-900/30'}`}>{feedback}</div>}</div>); } if (phoneticPhase === 'BUILD') { const poolIds = phoneticPoolIds; const handleStrokeClick = (id: string) => { const nextBuilder = [...phoneticBuilder, id]; setPhoneticBuilder(nextBuilder); const isCorrectSoFar = nextBuilder.every((val, index) => val === challenge.strokes[index]); if (!isCorrectSoFar) { setFeedback("Incorrect sequence. Resetting..."); setTimeout(() => { setPhoneticBuilder([]); setFeedback(null); }, 800); } else if (nextBuilder.length === challenge.strokes.length) { setFeedback("Perfect Match!"); setTimeout(() => { setFeedback(null); setPhoneticBuilder([]); if (phoneticWordIdx < PHONETIC_CHALLENGES.length - 1) { setPhoneticWordIdx(prev => prev + 1); setPhoneticPhase('DECODE'); } else { nextUnit(); } }, 1000); } }; return (<div className="flex flex-col items-center animate-in fade-in w-full"><span className="text-xs font-bold text-indigo-500 uppercase tracking-widest mb-2">Stroke Builder</span><h3 className="text-3xl font-black mb-6 text-slate-800 dark:text-white">Build "{challenge.word}"</h3><div className="flex items-center justify-center gap-2 mb-8 h-32 w-full bg-slate-50 dark:bg-slate-800 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-700">{phoneticBuilder.length === 0 && <span className="text-slate-400 text-sm">Tap strokes below to build</span>}{phoneticBuilder.map((id, i) => { const s = GREGG_ALPHABET.find(x => x.id === id); return (<div key={i} className="w-20 h-20 bg-white dark:bg-slate-900 rounded-lg shadow-sm flex items-center justify-center border border-slate-200 dark:border-slate-700"><svg viewBox="0 0 100 100" className="w-16 h-16 stroke-indigo-600 dark:stroke-indigo-400 fill-none stroke-[3]"><path d={s?.path} /></svg></div>); })}</div><div className="grid grid-cols-3 gap-3">{poolIds.map(id => { const s = GREGG_ALPHABET.find(x => x.id === id); return (<button key={id} onClick={() => handleStrokeClick(id)} className="p-2 flex flex-col items-center bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-indigo-500 hover:shadow-md transition-all active:scale-95"><svg viewBox="0 0 100 100" className="w-12 h-12 stroke-slate-700 dark:stroke-slate-200 fill-none stroke-[3]"><path d={s?.path} /></svg><span className="text-xs font-bold text-slate-400 uppercase mt-1">{s?.letter}</span></button>); })}</div>{feedback && <div className={`mt-6 font-bold ${feedback.includes('Incorrect') ? 'text-rose-500' : 'text-emerald-500'}`}>{feedback}</div>}</div>); } return null; };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 h-full flex flex-col">
       <div className="flex justify-between items-center mb-8">
          <button onClick={onExit} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 flex items-center gap-1">
             <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
             Back to Roadmap
          </button>
          <div className="flex gap-4">
             <button onClick={goToOverview} className="text-xs font-bold text-slate-400 hover:text-indigo-500 uppercase tracking-widest transition-colors">
                {subUnit.title}
             </button>
             {subUnit.type === 'STROKES' && (
                <span className="text-xs font-bold text-slate-300 uppercase tracking-widest">• {subUnitPhase}</span>
             )}
          </div>
       </div>

       <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl p-8 md:p-12 border border-slate-100 dark:border-slate-800 flex-1 flex flex-col items-center justify-center min-h-[400px]">
          {subUnit.type === 'OVERVIEW' && renderOverview()}
          {subUnit.type === 'BIG_WORDS' && subUnitPhase === 'DASHBOARD' && renderBigWordsDashboard()}
          {subUnit.type === 'BIG_WORDS' && subUnitPhase !== 'DASHBOARD' && (
             <>
                {subUnitPhase === 'ANIMATION' && renderAnimation()}
                {subUnitPhase === 'TRACE' && renderTrace()}
                {subUnitPhase === 'PRACTICE' && renderPractice()}
                {subUnitPhase === 'QUIZ' && renderQuiz()}
             </>
          )}
          {subUnit.type === 'STROKES' && (
             <>
                {subUnitPhase === 'ANIMATION' && renderAnimation()}
                {subUnitPhase === 'TRACE' && renderTrace()}
                {subUnitPhase === 'PRACTICE' && renderPractice()}
                {subUnitPhase === 'QUIZ' && renderQuiz()}
             </>
          )}
          {subUnit.type === 'PHONETICS' && renderPhonetics()}
       </div>
       <style>{`
          .btn-primary {
             @apply px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow-lg transition-all active:scale-95;
          }
       `}</style>
    </div>
  );
};

export default LessonModule;
