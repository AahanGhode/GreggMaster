
import { ShorthandStroke, ParagraphChallenge, LessonStructure } from './types';

export const GREGG_ALPHABET: ShorthandStroke[] = [
  // --- ROW 1: UPWARD STROKES ---
  
  // Group 1: Straight Upward (T, D, TD)
  { id: 't', letter: 'T', description: 'Short upward straight line', path: 'M 40 70 L 50 60', category: 'consonant' },
  { id: 'd', letter: 'D', description: 'Medium upward straight line', path: 'M 35 80 L 65 50', category: 'consonant' },
  { id: 'td', letter: 'TD', description: 'Long upward straight line (Blend)', path: 'M 30 90 L 80 40', category: 'blend' },

  // Group 2: Upward Curves (Convex Left) - TH, TN, DM
  { id: 'th_l', letter: 'TH', description: 'Short upward curve (left)', path: 'M 40 70 Q 42 65 50 60', category: 'consonant' },
  { id: 'tn', letter: 'TN', description: 'Medium upward curve (left)', path: 'M 35 80 Q 40 65 65 50', category: 'blend' },
  { id: 'dm', letter: 'DM', description: 'Long upward curve (left)', path: 'M 30 90 Q 40 60 80 40', category: 'blend' },

  // Group 3: Upward Curves (Convex Right) - TH, NT, MD
  { id: 'th_r', letter: 'TH', description: 'Short upward curve (right)', path: 'M 40 70 Q 48 65 50 60', category: 'consonant' },
  { id: 'nt', letter: 'NT', description: 'Medium upward curve (right)', path: 'M 35 80 Q 60 65 65 50', category: 'blend' },
  { id: 'md', letter: 'MD', description: 'Long upward curve (right)', path: 'M 30 90 Q 70 60 80 40', category: 'blend' },


  // --- ROW 2: HORIZONTAL STROKES ---

  // Group 1: Convex Up (U, K, G)
  { id: 'u', letter: 'U', description: 'Tiny upward hook', path: 'M 45 55 Q 50 60 55 55', category: 'vowel' },
  { id: 'k', letter: 'K', description: 'Short curve (hump)', path: 'M 35 55 Q 50 40 65 55', category: 'consonant' },
  { id: 'g', letter: 'G', description: 'Long curve (hump)', path: 'M 10 55 Q 50 15 90 55', category: 'consonant' },

  // Group 2: Straight Horizontal (N, M, MN)
  { id: 'n', letter: 'N', description: 'Short horizontal straight line', path: 'M 40 50 L 60 50', category: 'consonant' },
  { id: 'm', letter: 'M', description: 'Medium horizontal straight line', path: 'M 25 50 L 75 50', category: 'consonant' },
  { id: 'mn', letter: 'MN', description: 'Long horizontal straight line', path: 'M 10 50 L 90 50', category: 'blend' },

  // Group 3: Convex Down (O, R, L)
  { id: 'o', letter: 'O', description: 'Tiny downward hook', path: 'M 45 45 Q 50 40 55 45', category: 'vowel' },
  { id: 'r', letter: 'R', description: 'Short curve (dish)', path: 'M 35 45 Q 50 60 65 45', category: 'consonant' },
  { id: 'l', letter: 'L', description: 'Long curve (dish)', path: 'M 10 45 Q 50 85 90 45', category: 'consonant' },


  // --- ROW 3: DOWNWARD STROKES ---

  // Group 1: Convex Right (S, F, V)
  { id: 's_r', letter: 'S', description: 'Tiny downward curve (right)', path: 'M 45 40 Q 55 45 45 50', category: 'consonant' },
  { id: 'f', letter: 'F', description: 'Short downward curve (right)', path: 'M 45 35 Q 65 50 55 65', category: 'consonant' },
  { id: 'v', letter: 'V', description: 'Long downward curve (right)', path: 'M 40 20 Q 80 50 50 90', category: 'consonant' },

  // Group 2: Straight Down (SH, CH, J)
  { id: 'sh', letter: 'SH', description: 'Short downward straight line', path: 'M 53 40 L 47 60', category: 'consonant' },
  { id: 'ch', letter: 'CH', description: 'Medium downward straight line', path: 'M 56 25 L 44 75', category: 'consonant' },
  { id: 'j', letter: 'J', description: 'Long downward straight line', path: 'M 60 15 L 40 85', category: 'consonant' },

  // Group 3: Convex Left (S, P, B)
  { id: 's_l', letter: 'S', description: 'Tiny downward curve (left)', path: 'M 55 40 Q 45 45 55 50', category: 'consonant' },
  { id: 'p', letter: 'P', description: 'Short downward curve (left)', path: 'M 55 35 Q 35 50 45 65', category: 'consonant' },
  { id: 'b', letter: 'B', description: 'Long downward curve (left)', path: 'M 65 20 Q 20 50 50 90', category: 'consonant' },

  // Misc Vowels (Circles - A, E)
  { id: 'a_vowel', letter: 'A (Vowel)', description: 'Large circle', path: 'M 50 50 m -15, 0 a 15,15 0 1,0 30,0 a 15,15 0 1,0 -30,0', category: 'vowel' },
  { id: 'e_vowel', letter: 'E (Vowel)', description: 'Tiny circle', path: 'M 50 50 m -8, 0 a 8,8 0 1,0 16,0 a 8,8 0 1,0 -16,0', category: 'vowel' },

  // --- UNIT 3 BRIEF FORMS (Based on provided document) ---

  // 1. TH Family
  { id: 'the', letter: 'The', description: '[Over TH] Short upward curve, convex left', path: 'M 45 65 Q 42 55 55 45', category: 'brief' },
  { id: 'that', letter: 'That', description: '[Over TH] + A circle', path: 'M 40 65 Q 38 55 50 45 A 6 6 0 1 1 50 57', category: 'brief' },
  { id: 'their', letter: 'Their/There', description: '[Under TH] Short upward curve, convex right', path: 'M 45 65 Q 55 55 55 45', category: 'brief' },
  { id: 'them', letter: 'Them', description: '[Over TH] + M', path: 'M 35 65 Q 32 55 45 45 L 85 45', category: 'brief' },
  { id: 'they', letter: 'They', description: '[Over TH] + E circle', path: 'M 45 65 Q 42 55 55 45 A 3 3 0 1 1 55 51', category: 'brief' },
  { id: 'thing', letter: 'Thing/Think', description: '[Over TH] + Dot under', path: 'M 45 65 Q 42 55 55 45 M 48 75 L 49 75', category: 'brief' },
  { id: 'this', letter: 'This', description: '[Over TH] + S (blend)', path: 'M 45 65 Q 42 55 55 45 Q 60 55 50 70', category: 'brief' }, // Smooth join to S
  { id: 'those', letter: 'Those', description: '[Over TH] + Left S', path: 'M 45 65 Q 42 55 55 45 Q 50 50 40 55', category: 'brief' },
  { id: 'thousand', letter: 'Thousand', description: '[Over TH] + A + U', path: 'M 30 65 Q 28 55 40 45 A 5 5 0 1 1 40 55 Q 45 60 50 55', category: 'brief' },
  { id: 'throughout', letter: 'Throughout', description: '[Under TH] + R + U + T', path: 'M 20 60 Q 30 50 30 40 Q 40 50 50 40 Q 55 45 60 40 L 70 30', category: 'brief' },

  // 2. T Family
  { id: 'time', letter: 'Time', description: 'T + M', path: 'M 20 70 L 30 60 L 80 60', category: 'brief' },
  { id: 'told', letter: 'Told', description: 'T + O', path: 'M 40 70 L 50 60 Q 50 55 55 60', category: 'brief' }, // T then small hook
  { id: 'tomorrow', letter: 'Tomorrow', description: 'T + M + O', path: 'M 20 70 L 30 60 L 70 60 Q 70 55 75 60', category: 'brief' },

  // 3. W Family
  { id: 'want', letter: 'Want', description: 'O + ND', path: 'M 40 60 Q 45 55 50 60 Q 60 45 80 35', category: 'brief' }, // O hook then long up curve
  { id: 'was', letter: 'Was', description: 'O + Left S', path: 'M 50 50 Q 55 45 60 50 Q 55 60 45 65', category: 'brief' },
  { id: 'word', letter: 'Word', description: 'U + D', path: 'M 40 60 Q 45 65 50 60 L 80 30', category: 'brief' }, // U hook then long straight up
  { id: 'work', letter: 'Work', description: 'R + K', path: 'M 30 50 Q 45 60 60 50 Q 70 40 80 50', category: 'brief' }, // Dish then hump
  { id: 'world', letter: 'World', description: 'U + U (M-shape)', path: 'M 40 50 Q 45 55 50 50 Q 55 55 60 50', category: 'brief' },
  { id: 'would', letter: 'Would', description: 'D', path: 'M 35 80 L 75 40', category: 'brief' },

  // 4. Y Family
  { id: 'yes', letter: 'Yes', description: '[Loop]', path: 'M 50 50 A 8 12 0 1 0 50 74 A 8 12 0 1 0 50 50', category: 'brief' },
  { id: 'yesterday', letter: 'Yesterday', description: 'E + S + T', path: 'M 40 50 A 4 4 0 1 1 40 58 Q 45 65 35 75 L 45 65', category: 'brief' },
  { id: 'you', letter: 'You/Your', description: 'U hook', path: 'M 45 55 Q 50 60 55 55', category: 'brief' },
  { id: 'i', letter: 'I', description: 'Broken circle', path: 'M 50 50 A 6 6 0 1 0 55 45', category: 'brief' },
  { id: 'he', letter: 'He', description: 'E circle', path: 'M 50 50 m -8, 0 a 8,8 0 1,0 16,0 a 8,8 0 1,0 -16,0', category: 'brief' },
  { id: 'it', letter: 'It', description: 'T stroke', path: 'M 40 70 L 50 60', category: 'brief' },

  // 5. A/Other Family
  { id: 'and', letter: 'And/End', description: 'ND blend (Long upward curve)', path: 'M 30 70 Q 50 55 80 40', category: 'brief' },
  { id: 'any', letter: 'Any', description: 'N + E', path: 'M 30 60 L 50 60 A 4 4 0 1 1 50 68', category: 'brief' },
  { id: 'are', letter: 'Are/Our/Hour', description: 'R (Short curve/dish)', path: 'M 40 50 Q 50 60 60 50', category: 'brief' },
  { id: 'arrange', letter: 'Arrange', description: 'A + R + A', path: 'M 30 50 A 8 8 0 1 1 30 66 Q 45 75 60 66 A 8 8 0 1 1 60 50', category: 'brief' },
  { id: 'a', letter: 'A / An', description: '[Dot]', path: 'M 50 65 A 1 1 0 1 1 50 67', category: 'brief' },
  { id: 'of', letter: 'Of', description: 'O hook (Tiny downward hook)', path: 'M 45 45 Q 50 40 55 45', category: 'brief' },
];

const BRIEF_FORM_IDS = [
  'the', 'that', 'their', 'them', 'they', 'thing', 'this', 'those', 'thousand', 'throughout',
  'time', 'told', 'tomorrow',
  'want', 'was', 'word', 'work', 'world', 'would',
  'yes', 'yesterday', 'you', 'i', 'he', 'it',
  'and', 'any', 'are', 'arrange', 'a', 'of'
];

// Helper to generate a standard learning loop for a single word
const createWordExercises = (targetId: string): any[] => {
  const stroke = GREGG_ALPHABET.find(s => s.id === targetId);
  const name = stroke ? stroke.letter : targetId;
  return [
    { 
      id: `3.1.${targetId}.demo`, 
      type: 'DEMONSTRATION', 
      prompt: `Learn: "${name}"`, 
      targetId: targetId, 
      data: { explanation: stroke?.description } 
    },
    { 
      id: `3.1.${targetId}.check`, 
      type: 'SELF_CHECK', 
      prompt: `Practice: "${name}"`, 
      targetId: targetId 
    },
    { 
        id: `3.1.${targetId}.transcribe`, 
        type: 'TRANSCRIPTION', 
        prompt: `Verify:`, 
        targetId: targetId,
        data: { answers: [name.toLowerCase().split('/')[0], name.toLowerCase().split('/')[1]].filter(Boolean) }
    }
  ];
};

export const ALPHABETIC_BRIEFS_DATA = [
    { id: 'k', meanings: ['Can'], category: 'Horizontal Curve' },
    { id: 'g', meanings: ['Go', 'Good'], category: 'Horizontal Curve' },
    { id: 'r', meanings: ['Are', 'Our', 'Hour'], category: 'Horizontal Curve' },
    { id: 'l', meanings: ['Will', 'Well'], category: 'Horizontal Curve' },
    { id: 'p', meanings: ['Put'], category: 'Downward Curve' },
    { id: 'b', meanings: ['Be', 'By', 'But'], category: 'Downward Curve' },
    { id: 'f', meanings: ['For'], category: 'Downward Curve' },
    { id: 'v', meanings: ['Have'], category: 'Downward Curve' },
];

export const UNIT_3_CONTEXT_DATA = [
    {
        id: 'ctx_1',
        prefix: "",
        suffix: " you go to the store?",
        targetId: 'k', // Can
        word: "Can",
        options: ['k', 'g', 'r', 'l'], // Can, Go, Are, Will
        hint: "Alphabetic Brief: Horizontal Curve (Small)"
    },
    {
        id: 'ctx_2',
        prefix: "I ",
        suffix: " be there soon.",
        targetId: 'l', // Will
        word: "Will",
        options: ['k', 'l', 'p', 'f'], // Can, Will, Put, For
        hint: "Alphabetic Brief: Horizontal Curve (Large)"
    },
    {
        id: 'ctx_3',
        prefix: "He represents a ",
        suffix: " cause.",
        targetId: 'g', // Good
        word: "Good",
        options: ['b', 'v', 'k', 'g'], // Be, Have, Can, Good
        hint: "Alphabetic Brief: Horizontal Curve (Large)"
    },
    {
        id: 'ctx_4',
        prefix: "It is time ",
        suffix: " us to leave.",
        targetId: 'f', // For
        word: "for",
        options: ['f', 'v', 'p', 'b'], // For, Have, Put, Be
        hint: "Alphabetic Brief: Downward Curve (Small)"
    }
];

export const UNIT_3_LESSON_1: LessonStructure = {
  id: 'unit3-1',
  title: 'Lesson 3.1: Brief Forms Collection',
  exercises: BRIEF_FORM_IDS.flatMap(id => createWordExercises(id))
};

export const UNIT_3_LESSON_2: LessonStructure = {
    id: 'unit3-2',
    title: 'Lesson 3.2: Shorthand Bingo',
    exercises: [] // Handled via custom view in LessonModule
};

export const UNIT_3_LESSON_3: LessonStructure = {
    id: 'unit3-3',
    title: 'Lesson 3.3: Alphabetic Brief Forms',
    exercises: [] // Handled via custom view
};

export const UNIT_3_LESSON_4: LessonStructure = {
    id: 'unit3-4',
    title: 'Lesson 3.4: Context Disambiguation',
    exercises: [] // Handled via custom view
};

export const UNIT_3_LESSON_5: LessonStructure = {
    id: 'unit3-5',
    title: 'Lesson 3.5: Unit 3 Capstone',
    exercises: [] // Handled via custom view
};

// --- UNIT 2 DATA ---

export const UNIT_2_LESSON_1: LessonStructure = {
  id: 'unit2-1',
  title: 'Lesson 2.1: Consonant Blends (PR & BR)',
  exercises: [] // Handled via custom view
};

export const UNIT_2_LESSON_2: LessonStructure = {
  id: 'unit2-2',
  title: 'Lesson 2.2: The "Th" Family',
  exercises: [] // Handled via custom view
};

export const UNIT_2_LESSON_3: LessonStructure = {
  id: 'unit2-3',
  title: 'Lesson 2.3: The Essential Connectors',
  exercises: [] // Handled via custom view
};

export const UNIT_2_LESSON_4: LessonStructure = {
  id: 'unit2-4',
  title: 'Lesson 2.4: Speed Drills',
  exercises: [] // Handled via custom view
};

export const UNIT_2_LESSON_5: LessonStructure = {
  id: 'unit2-5',
  title: 'Lesson 2.5: Prefixes & Suffixes',
  exercises: [] // Handled via custom view
};

export const SPEED_DRILL_DATA = [
    'the', 'that', 'this', 'they', // Th Family
    'i', 'you', 'he', 'it', 'a', // Connectors
    't', 'd', 'n', 'm', // Base
    'r', 'l', 'k', 'g',
    'time', 'can', 'will', 'are'
];

// Data for Prefixes (Lesson 2.5)
export const PREFIX_SUFFIX_DATA = {
    forget: {
        word: "Forget",
        // Parts for visualization: F (down curve), O (hook), R (dish), G (hump), E (circle), T (up)
        // Part 1: F-O-R
        part1: "M 20 40 Q 30 50 25 60 L 28 58 Q 35 65 45 58", 
        // Part 2: G-E-T (Attached to end of part 1)
        part2: "M 45 58 Q 65 38 80 50 A 6 6 0 1 1 80 52 L 95 38",
        // The Brief Form: Just F (representing For-) connected to GET
        prefixStroke: "M 20 40 Q 30 50 25 60", // Just the F stroke
        joinedBrief: "M 20 40 Q 30 50 25 60 Q 45 40 60 52 A 6 6 0 1 1 60 54 L 75 40" // F + GET
    },
    package: {
        word: "Package",
        // Root: P-A-K (P down left, A circle, K hump)
        root: "M 40 40 Q 20 55 30 70 A 8 8 0 1 1 35 60 Q 50 50 65 60",
        // Suffix: -age (J stroke, straight down long)
        suffix: "M 65 60 L 50 95" 
    }
}

export const PREFIX_SUFFIX_REFERENCE = {
    prefixes: [
        { text: "be-", strokeId: "b", example: "beneath" },
        { text: "com-", strokeId: "k", example: "comply" },
        { text: "con-", strokeId: "k", example: "consider" },
        { text: "de-", strokeId: "d", example: "delay" },
        { text: "dis-", strokeId: "d", example: "display" }, 
        { text: "en-/in-", strokeId: "n", example: "income" },
        { text: "for-", strokeId: "f", example: "forgive" },
        { text: "im-", strokeId: "m", example: "impress" },
        { text: "re-", strokeId: "r", example: "receive" },
        { text: "sub-", strokeId: "s_l", example: "subsidy" }
    ],
    suffixes: [
        { text: "-ble", strokeId: "b", example: "table" },
        { text: "-cal", strokeId: "k", example: "chemical" },
        { text: "-cle", strokeId: "k", example: "cycle" },
        { text: "-ful", strokeId: "f", example: "joyful" },
        { text: "-ing", strokeId: "a", example: "trying" }, // 'a' brief is a dot
        { text: "-ly", strokeId: "e_vowel", example: "early" },
        { text: "-ment", strokeId: "m", example: "moment" },
        { text: "-tion", strokeId: "sh", example: "nation" },
        { text: "-ure", strokeId: "u", example: "nature" },
        { text: "-age", strokeId: "j", example: "package" }
    ]
};

// Context data for the bridging animation
// Using existing stroke IDs to simulate the "Noun" part
export const UNIT_2_CONNECTORS_CONTEXT: Record<string, { phrase: string, nounId: string, nounWord: string, joinedPath: string }> = {
    'the': { 
        phrase: "The Book", 
        nounId: 'b', 
        nounWord: "Book",
        joinedPath: "M 30 60 Q 32 50 40 45 Q 10 75 40 95" // The (up curve) + Book (down curve B)
    }, 
    'a': { 
        phrase: "A Cat", 
        nounId: 'k', 
        nounWord: "Cat",
        joinedPath: "M 40 60 A 5 5 0 1 1 45 55 Q 60 40 75 55" // A (circle) + Cat (K hump)
    },     
    'i': { 
        phrase: "I Will", 
        nounId: 'l', 
        nounWord: "Will",
        joinedPath: "M 30 50 A 6 6 0 1 0 35 45 Q 65 85 95 45" // I (broken circle) + Will (L dish)
    },    
    'you': { 
        phrase: "You Can", 
        nounId: 'k', 
        nounWord: "Can",
        joinedPath: "M 30 55 Q 35 60 40 55 Q 55 40 70 55" // You (U hook) + Can (K hump)
    },  
    'he': { 
        phrase: "He Can", 
        nounId: 'k', 
        nounWord: "Can",
        joinedPath: "M 35 55 A 4 4 0 1 1 40 50 Q 55 35 70 50" // He (E circle) + Can (K hump)
    },    
    'it': { 
        phrase: "It Is", 
        nounId: 's_r', 
        nounWord: "Is",
        joinedPath: "M 35 40 L 45 30 Q 55 35 45 40" // It (T line) + Is (S curve)
    }
};

export const TH_FAMILY_DATA = {
    base: { id: 'th_l', path: 'M 45 65 Q 42 55 55 45' }, // Using 'The' stroke as base TH for this family (over TH)
    variants: [
        { 
            id: 'that', 
            label: 'That', 
            suffixPath: 'M 50 45 A 6 6 0 1 1 50 57', // The A circle part approx
            fullPath: 'M 40 65 Q 38 55 50 45 A 6 6 0 1 1 50 57',
            geometry: 'M 50 45 L 65 30', // Angle line
            color: '#f97316' // Orange
        },
        { 
            id: 'this', 
            label: 'This', 
            suffixPath: 'Q 60 55 50 70', // The S blend part approx
            fullPath: 'M 45 65 Q 42 55 55 45 Q 60 55 50 70',
            geometry: 'M 55 45 L 60 70', // Slant line
            color: '#3b82f6' // Blue
        },
        { 
            id: 'they', 
            label: 'They', 
            suffixPath: 'M 55 45 A 3 3 0 1 1 55 51', // The E circle part approx
            fullPath: 'M 45 65 Q 42 55 55 45 A 3 3 0 1 1 55 51',
            geometry: 'M 55 45 L 60 40', // Tiny angle
            color: '#10b981' // Emerald
        },
        { 
            id: 'there', 
            label: 'There', 
            // There/Their uses "Under TH" (th_r), so base is different. 
            // For the visual comparison, we show it contrasting the others.
            baseOverride: 'M 45 65 Q 55 55 55 45',
            suffixPath: '', 
            fullPath: 'M 45 65 Q 55 55 55 45',
            geometry: 'M 45 65 Q 65 55 65 45', // Convex visual curve
            color: '#a855f7' // Purple
        }
    ]
};

export const PR_BLEND_DATA = {
    wrong: {
        label: "The Wrong Way",
        path: "M 55 35 Q 35 50 45 65 M 45 65 Q 60 80 75 65", // P stroke then R stroke with distinct join
        description: "Standard P + R (Too Angular)"
    },
    right: {
        label: "The Flow Way",
        path: "M 55 35 Q 35 65 75 65", // Smooth PR Blend curve
        description: "PR Blend (Smooth Curve)"
    },
    bridge: {
        word: "Principle",
        contextPath: "M 55 35 Q 35 65 75 65" // Just reusing PR blend for visual simplicity in this context
    }
};

export const BLEND_LESSON_DATA = {
    pr: {
        label: "PR Blend",
        parts: { left: "P", right: "R" },
        separateLeft: "M 55 35 Q 35 50 45 65", // P Curve
        separateRight: "M 55 65 Q 70 80 85 65", // R Curve (Positioned next to it)
        sharpJoin: "M 55 30 Q 35 45 45 65 L 45 65 Q 55 70 75 55",
        blended: "M 55 30 Q 35 70 75 55",
        exampleWord: "Principle",
        // Principle in Gregg is often just PR. 
        examplePath: "M 55 30 Q 35 70 75 55",
        exampleHighlight: "M 55 30 Q 35 70 75 55"
    },
    br: {
        label: "BR Blend",
        parts: { left: "B", right: "R" },
        separateLeft: "M 65 15 Q 15 50 40 85", // B Curve
        separateRight: "M 50 85 Q 65 100 85 85", // R Curve
        sharpJoin: "M 65 15 Q 15 50 40 85 L 40 85 Q 55 90 85 65",
        blended: "M 65 15 Q 15 90 85 65",
        exampleWord: "Bright",
        // Bright = B-R-I-T. B-R Blend, Broken circle I, T
        examplePath: "M 65 15 Q 15 90 85 65 M 85 65 A 5 5 0 1 0 90 60 M 90 60 L 98 52",
        exampleHighlight: "M 65 15 Q 15 90 85 65"
    }
};

export const UNIT_4_REVIEW_ITEMS = [
    { word: "Can", id: "k", hint: "Alphabetic Brief (k)" },
    { word: "Go", id: "g", hint: "Alphabetic Brief (g)" },
    { word: "Will", id: "l", hint: "Alphabetic Brief (l)" },
    { word: "Are", id: "r", hint: "Alphabetic Brief (r)" },
    { word: "Put", id: "p", hint: "Alphabetic Brief (p)" },
    { word: "Be", id: "b", hint: "Alphabetic Brief (b)" },
    { word: "For", id: "f", hint: "Alphabetic Brief (f)" },
    { word: "Have", id: "v", hint: "Alphabetic Brief (v)" },
    { word: "The", id: "the", hint: "Unit 2 Brief" },
    { word: "That", id: "that", hint: "Unit 2 Brief" }
];

// Unit 2 Manifest (Intermediate - Sentences and Context)
export const UNIT_2_MANIFEST = [
    { id: 'unit2-1', title: 'Consonant Blends', description: 'Master PR and BR blends with the Smoothing Iron.', content: UNIT_2_LESSON_1 },
    { id: 'unit2-2', title: 'The "Th" Family', description: 'Compare This, That, They, There.', content: UNIT_2_LESSON_2 },
    { id: 'unit2-3', title: 'The Essential Connectors', description: 'Master the tile grid: The, A, I, You, He, It.', content: UNIT_2_LESSON_3 },
    { id: 'unit2-4', title: 'Speed Drills', description: 'Disappearing ink speed challenges.', content: UNIT_2_LESSON_4 },
    { id: 'unit2-5', title: 'Prefixes & Suffixes', description: 'Transform "Forget" and "Package" with affixes.', content: UNIT_2_LESSON_5 },
    { id: 'unit2-capstone', title: 'Unit 2 Capstone', description: 'Prove your mastery to unlock Unit 3.', content: { id: 'unit2-capstone', title: 'Unit 2 Capstone', exercises: [] } }
];

// Unit 4 Manifest (Pro - Dictation)
export const UNIT_4_MANIFEST = [
    { id: 'unit4-1', title: 'Lesson 4.1: Rapid Review', description: 'Speed recall of Unit 2 & 3 essentials.', content: { id: 'unit4-1', title: 'Lesson 4.1: Rapid Review', exercises: [] } },
    { id: 'unit4-2', title: 'Lesson 4.2: Financial Vocabulary I', description: 'Bankrupt, Amortization, and more.', content: { id: 'unit4-2', title: 'Lesson 4.2: Financial Vocabulary I', exercises: [] } },
    { id: 'unit4-3', title: 'Lesson 4.3: Financial Vocabulary II', description: 'Depreciation, Liabilities, and Net Worth.', content: { id: 'unit4-3', title: 'Lesson 4.3: Financial Vocabulary II', exercises: [] } },
    { id: 'unit4-4', title: 'Lesson 4.4: Financial Vocabulary Review', description: 'Fill-in-the-blank context drills.', content: { id: 'unit4-4', title: 'Lesson 4.4: Financial Vocabulary Review', exercises: [] } },
    { id: 'unit4-5', title: 'Lesson 4.5: Legal Vocabulary', description: 'Court reporting essentials: Allegation, Appeal, etc.', content: { id: 'unit4-5', title: 'Lesson 4.5: Legal Vocabulary', exercises: [] } },
    { id: 'unit4-6', title: 'Lesson 4.6: Unit 4 Capstone', description: 'Have you mastered courtroom and financial vocabulary?.', content: { id: 'unit4-6', title: 'Unit 4 Capstone', exercises: [] } }
];

export const UNIT_3_MANIFEST = [
    { id: 'unit3-1', title: 'Brief Forms', description: 'Interactive dashboard for the 25+ essential brief forms.', content: UNIT_3_LESSON_1 },
    { id: 'unit3-2', title: 'Reading Shorthand Passages', description: 'Play Shorthand Bingo to test your recall.', content: UNIT_3_LESSON_2 },
    { id: 'unit3-3', title: 'Alphabetic Brief Forms', description: 'Single letters representing common words.', content: UNIT_3_LESSON_3 },
    { id: 'unit3-4', title: 'Context Disambiguation', description: 'Fill in the blank using Brief Forms.', content: UNIT_3_LESSON_4 },
    { id: 'unit3-5', title: 'Unit 3 Capstone', description: 'Final Exam: Prove your mastery to unlock Unit 4.', content: UNIT_3_LESSON_5 },
];

// Base64 representations of the provided shorthand images
const P1_IMAGE = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAQAAAAEAAQMAAABFUIHFAAAAA1BMVEUAAACnej3aAAAAAXRSTlMAQObYZgAAABpJREFUeN7twQENAAAAwqD3T20PBxQAAAAAAMCXARIAAAGiS93eAAAAAElFTkSuQmCC"; // Placeholder
const P2_IMAGE = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAQAAAAEAAQMAAABFUIHFAAAAA1BMVEUAAACnej3aAAAAAXRSTlMAQObYZgAAABpJREFUeN7twQENAAAAwqD3T20PBxQAAAAAAMCXARIAAAGiS93eAAAAAElFTkSuQmCC"; // Placeholder

// SVG Data URI for "Dave fed the cat"
// Created to support Unit 1 Capstone self-check
export const CAPSTONE_IMAGE = P1_IMAGE;

export const PARAGRAPH_CHALLENGES: ParagraphChallenge[] = [
    {
        id: 'p1',
        title: 'Beginner Dictation',
        text: 'He read the letter.',
        difficulty: 'Beginner',
        answerImage: P1_IMAGE
    },
    {
        id: 'p2',
        title: 'Intermediate Letter',
        text: 'I will go to the train with the man.',
        difficulty: 'Intermediate',
        answerImage: P2_IMAGE
    },
    {
        id: 'p3',
        title: 'Advanced Speed',
        text: 'Dear Sir: I have your letter of the day.',
        difficulty: 'Advanced',
        answerImage: P1_IMAGE
    }
];

// --- Financial Vocabulary Data I ---
export const FINANCIAL_VOCAB_DATA = [
  {
    id: 'bankrupt',
    word: 'Bankrupt',
    path: 'M 65 20 Q 20 50 50 90 M 50 90 L 90 90 M 90 90 Q 70 100 80 85 M 80 85 L 90 75',
    segments: [
        { label: "Bank", path: "M 65 20 Q 20 50 50 90 M 50 90 Q 80 110 100 90" },
        { label: "Rupt", path: "M 50 90 L 90 90 M 90 90 Q 70 100 80 85 M 80 85 L 90 75" }
    ]
  },
  {
    id: 'amortization',
    word: 'Amortization',
    path: 'M 50 65 A 5 5 0 1 1 50 67 M 50 67 L 80 67 M 80 67 Q 90 80 100 65 M 100 65 L 110 55 M 110 55 L 105 75',
    segments: [
        { label: "Amort-", path: "M 50 65 A 5 5 0 1 1 50 67 M 50 67 L 80 67" },
        { label: "-ization", path: "M 80 67 Q 90 80 100 65 M 100 65 L 110 55 M 110 55 L 105 75" }
    ]
  },
  {
    id: 'balance_sheet',
    word: 'Balance Sheet',
    path: 'M 65 20 Q 20 50 50 90 M 50 90 Q 80 110 100 90 M 100 90 Q 110 95 100 100 M 100 100 L 95 120 M 95 120 L 105 110',
    segments: [
        { label: "Balance", path: "M 65 20 Q 20 50 50 90 M 50 90 Q 80 110 100 90" },
        { label: "Sheet", path: "M 100 90 Q 110 95 100 100 M 100 100 L 95 120 M 95 120 L 105 110" }
    ]
  },
  {
    id: 'capital_surplus',
    word: 'Capital and Surplus',
    path: 'M 35 55 Q 50 40 65 55 M 65 55 Q 45 70 55 85 M 55 85 L 65 75 M 70 55 Q 80 60 70 65 M 70 65 Q 85 80 100 65 M 100 65 Q 80 80 90 95',
    segments: [
        { label: "Capital", path: "M 35 55 Q 50 40 65 55 M 65 55 Q 45 70 55 85 M 55 85 L 65 75" },
        { label: "Surplus", path: "M 70 55 Q 80 60 70 65 M 70 65 Q 85 80 100 65 M 100 65 Q 80 80 90 95" }
    ]
  },
  {
    id: 'cash_value',
    word: 'Cash Value',
    path: 'M 35 55 Q 50 40 65 55 M 65 55 A 5 5 0 1 1 65 57 M 65 57 L 60 77 M 70 20 Q 110 50 80 90 M 80 90 Q 120 130 160 90',
    segments: [
        { label: "Cash", path: "M 35 55 Q 50 40 65 55 M 65 55 A 5 5 0 1 1 65 57 M 65 57 L 60 77" },
        { label: "Value", path: "M 70 20 Q 110 50 80 90 M 80 90 Q 120 130 160 90" }
    ]
  },
  {
    id: 'compound_interest',
    word: 'Compound Interest',
    path: 'M 35 55 Q 50 40 65 55 M 65 55 L 115 55 M 115 55 Q 95 70 105 85 M 40 50 L 60 50 M 60 50 L 70 40',
    segments: [
        { label: "Compound", path: "M 35 55 Q 50 40 65 55 M 65 55 L 115 55 M 115 55 Q 95 70 105 85" },
        { label: "Interest", path: "M 40 50 L 60 50 M 60 50 L 70 40" }
    ]
  }
];

// --- Financial Vocabulary Data II ---
export const FINANCIAL_VOCAB_II_DATA = [
  {
    id: 'depreciation',
    word: 'Depreciation',
    // D (up right) + P (down left) + R (dish) + SH (down)
    path: 'M 30 80 L 50 60 Q 30 75 40 90 Q 55 90 70 85 L 70 110', 
    segments: [
        { label: "D-P", path: "M 30 80 L 50 60 Q 30 75 40 90" },
        { label: "R-Sh-Tion", path: "Q 55 90 70 85 L 70 110" }
    ]
  },
  {
    id: 'interest',
    word: 'Interest',
    // N (flat) + T (up)
    path: 'M 40 60 L 70 60 L 90 40',
    segments: [
        { label: "N (In-)", path: "M 40 60 L 70 60" },
        { label: "T (-terest)", path: "M 70 60 L 90 40" }
    ]
  },
  {
    id: 'liabilities',
    word: 'Liabilities',
    // L (dish) + B (down left) + L (dish) + T (up) + S (tiny down)
    path: 'M 20 50 Q 40 60 50 50 Q 25 70 30 80 Q 50 90 60 80 L 70 70 L 70 75',
    segments: [
        { label: "L-B", path: "M 20 50 Q 40 60 50 50 Q 25 70 30 80" },
        { label: "L-T-S", path: "Q 50 90 60 80 L 70 70 L 70 75" }
    ]
  },
  {
    id: 'net_worth',
    word: 'Net Worth',
    // Net: N-E-T. Worth: U-R-TH
    path: 'M 20 60 L 40 60 A 4 4 0 1 1 40 52 L 50 45 M 60 45 Q 65 50 70 45 Q 80 50 90 45 Q 95 35 100 45',
    segments: [
        { label: "Net", path: "M 20 60 L 40 60 A 4 4 0 1 1 40 52 L 50 45" },
        { label: "Worth", path: "M 60 45 Q 65 50 70 45 Q 80 50 90 45 Q 95 35 100 45" }
    ]
  },
  {
    id: 'rate_interest',
    word: 'Rate of Interest',
    // Rate (R-A-T) + Interest (N-T)
    path: 'M 20 50 Q 30 60 40 50 A 5 5 0 1 1 40 55 L 50 40 M 60 60 L 80 60 L 90 50',
    segments: [
        { label: "Rate", path: "M 20 50 Q 30 60 40 50 A 5 5 0 1 1 40 55 L 50 40" },
        { label: "Interest", path: "M 60 60 L 80 60 L 90 50" }
    ]
  },
  {
    id: 'transaction',
    word: 'Transaction',
    // T-R-A-N-S-K-SH
    path: 'M 20 80 L 30 70 Q 40 80 50 70 A 4 4 0 1 1 50 74 L 70 74 Q 75 80 70 85 Q 80 75 90 85 L 90 105',
    segments: [
        { label: "Trans-", path: "M 20 80 L 30 70 Q 40 80 50 70 A 4 4 0 1 1 50 74 L 70 74 Q 75 80 70 85" },
        { label: "-action", path: "Q 80 75 90 85 L 90 105" }
    ]
  }
];

// --- Legal Vocabulary Data (Unit 4 Lesson 5) ---
export const LEGAL_VOCAB_DATA = [
  {
    id: 'aforesaid',
    word: 'Aforesaid',
    // A (circle) + F (down) + R (dish) + S (curve) + D (up)
    path: 'M 30 60 A 5 5 0 1 1 30 62 M 30 62 Q 40 70 35 80 Q 50 80 65 75 M 65 75 Q 70 80 60 85 L 80 65',
    segments: [
        { label: "A-For", path: "M 30 60 A 5 5 0 1 1 30 62 M 30 62 Q 40 70 35 80" },
        { label: "Said", path: "Q 50 80 65 75 M 65 75 Q 70 80 60 85 L 80 65" }
    ]
  },
  {
    id: 'aggressor',
    word: 'Aggressor',
    // A (circle) + G (hump) + R (dish) + E (circle) + S (curve) + R (dish)
    path: 'M 20 60 A 5 5 0 1 1 20 62 Q 50 40 80 60 Q 90 70 100 60 M 100 60 A 4 4 0 1 1 100 64 Q 105 70 95 75 Q 105 85 115 75',
    segments: [
        { label: "Aggress-", path: "M 20 60 A 5 5 0 1 1 20 62 Q 50 40 80 60 Q 90 70 100 60 M 100 60 A 4 4 0 1 1 100 64" },
        { label: "-or", path: "Q 105 70 95 75 Q 105 85 115 75" }
    ]
  },
  {
    id: 'agreement',
    word: 'Agreement',
    // G (hump) + R (dish) + E (circle) + M (line)
    path: 'M 20 60 Q 50 40 80 60 Q 90 70 100 60 A 4 4 0 1 1 100 64 L 140 64',
    segments: [
        { label: "Agree", path: "M 20 60 Q 50 40 80 60 Q 90 70 100 60 A 4 4 0 1 1 100 64" },
        { label: "Ment", path: "M 100 64 L 140 64" }
    ]
  },
  {
    id: 'alibi',
    word: 'Alibi',
    // A (circle) + L (dish) + B (down) + I (broken circle)
    path: 'M 20 60 A 5 5 0 1 1 20 62 Q 60 90 100 60 Q 70 80 80 110 M 80 110 A 5 5 0 1 0 85 105',
    segments: [
        { label: "Al-", path: "M 20 60 A 5 5 0 1 1 20 62 Q 60 90 100 60" },
        { label: "-ibi", path: "Q 70 80 80 110 M 80 110 A 5 5 0 1 0 85 105" }
    ]
  },
  {
    id: 'allegation',
    word: 'Allegation',
    // A (circle) + L (dish) + G (hump) + A (circle) + SH (down)
    path: 'M 20 60 A 5 5 0 1 1 20 62 Q 50 90 80 60 Q 100 40 120 60 A 5 5 0 1 1 120 62 L 115 85',
    segments: [
        { label: "Alleg-", path: "M 20 60 A 5 5 0 1 1 20 62 Q 50 90 80 60 Q 100 40 120 60" },
        { label: "-ation", path: "A 5 5 0 1 1 120 62 L 115 85" }
    ]
  },
  {
    id: 'appeal',
    word: 'Appeal',
    // A (circle) + P (down) + E (circle) + L (dish)
    path: 'M 40 40 A 5 5 0 1 1 40 42 Q 25 55 35 70 A 4 4 0 1 1 35 74 Q 65 95 95 74',
    segments: [
        { label: "Ap-", path: "M 40 40 A 5 5 0 1 1 40 42 Q 25 55 35 70" },
        { label: "-peal", path: "A 4 4 0 1 1 35 74 Q 65 95 95 74" }
    ]
  },
  {
    id: 'matter_law',
    word: 'As a matter of law',
    // S (curve) + M (line) + L (dish)
    path: 'M 20 40 Q 30 45 20 50 L 70 50 Q 90 80 120 50',
    segments: [
        { label: "As-Matter", path: "M 20 40 Q 30 45 20 50 L 70 50" },
        { label: "-Of-Law", path: "M 70 50 Q 90 80 120 50" }
    ]
  }
];
