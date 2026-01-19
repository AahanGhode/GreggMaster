
export interface ShorthandStroke {
  id: string;
  letter: string;
  description: string;
  path: string; // SVG path data
  category: 'consonant' | 'vowel' | 'blend' | 'brief';
}

export interface ParagraphChallenge {
  id: string;
  title: string;
  text: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  answerImage: string; // URL or base64 of the shorthand reference
}

export interface UserProgress {
  strokeId: string;
  level: number; // SRS level (0-5)
  nextReview: number; // Timestamp
  lastAttempt: number;
}

export interface MnemonicResponse {
  strokeId: string;
  mnemonic: string;
  visualAnchor: string;
}

export enum View {
  Dashboard = 'DASHBOARD',
  Lesson = 'LESSON',
  Practice = 'PRACTICE',
  Dictation = 'DICTATION',
  Stats = 'STATS'
}

// New Types for Structured Lessons
export type ExerciseType = 
  | 'DEMONSTRATION'    // Phase A: Input/Anchor
  | 'TRACING'          // Phase B: Shadow Write
  | 'MEMORY_DRAW'      // Phase B: Flash-Draw (Computer Graded or Timed)
  | 'SELF_CHECK'       // Phase B/C: User draws then compares with answer key
  | 'TRANSCRIPTION';   // Phase C: Speed Test

export interface Exercise {
  id: string;
  type: ExerciseType;
  prompt: string;
  targetId: string;
  data?: any; // For explanations, context, or answer keys
}

export interface LessonStructure {
  id: string;
  title: string;
  exercises: Exercise[];
}
