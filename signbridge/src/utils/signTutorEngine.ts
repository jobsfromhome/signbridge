import { ASL_ALPHABET, ASL_BY_LETTER, SignLetter } from '../data/aslAlphabet';
import { MasteryStatus } from '../hooks/useLearningProgress';

export interface TutorAction {
  type: 'open-letter' | 'compare-letters' | 'spell-word' | 'start-quiz' | 'toggle-mirror';
  label: string;
  letter?: string;
  compareWith?: string;
  word?: string;
}

export interface TutorReply {
  text: string;
  lettersToPreview?: SignLetter[];
  actions?: TutorAction[];
}

export interface TutorContext {
  currentLetter: string;
  mirroredHand: boolean;
  getLetterStatus: (letter: string) => MasteryStatus;
  stats: {
    total: number;
    masteredCount: number;
    practicedCount: number;
    notStartedCount: number;
    completionPercent: number;
  };
}

const CONFUSABLE_EXPLANATIONS: Record<string, string> = {
  'A-S':
    'In A, your thumb rests upright along the outside edge of your index finger. In S, your thumb wraps horizontally across the front of your curled fingers.',
  'A-T':
    'In A, the thumb sits beside the fist. In T, the thumb tucks inward underneath the index finger and peeks cleanly between the index and middle fingers.',
  'M-N':
    'Memory trick: "M" has three vertical humps, so three fingers (index, middle, ring) drape over the tucked thumb. "N" has two humps, so only two fingers (index, middle) drape over the thumb.',
  'M-T':
    'T tucks 1 finger (index) over the thumb, N tucks 2 fingers, and M tucks 3 fingers over the thumb.',
  'N-T':
    'T tucks 1 finger (index) over the thumb, while N tucks 2 fingers (index and middle) over the thumb.',
  'U-V':
    'Both raise the index and middle fingers: U keeps them pressed tightly together side-by-side, while V spreads them apart into a clear V gap.',
  'U-R':
    'U keeps index and middle straight and parallel together, whereas R crosses the middle finger neatly behind and over the index finger.',
  'K-P':
    'K and P share the exact same handshape (index up, middle angled forward, thumb wedged between them)—K points upright while P hinges the wrist straight downward.',
  'G-Q':
    'G and Q use the same two-finger pinch shape—G points horizontally sideways, while Q drops the wrist to point straight down at the floor.',
  'D-F':
    'In D, only the index finger points up while the other three touch the thumb. In F, index and thumb pinch a circle while the other three fingers stand straight up.',
  'C-O':
    'Both curve all fingers in a 3/4 side view: C leaves an open gap between thumb and fingertips, while O closes the fingertips onto the thumb tip.',
  'I-J':
    'I holds the pinky straight up steadily. J begins in the I handshape and sweeps downward into a curved J-hook.',
};

function findComparisonExplanation(a: string, b: string): string {
  const pair1 = `${a}-${b}`;
  const pair2 = `${b}-${a}`;
  if (CONFUSABLE_EXPLANATIONS[pair1]) return CONFUSABLE_EXPLANATIONS[pair1];
  if (CONFUSABLE_EXPLANATIONS[pair2]) return CONFUSABLE_EXPLANATIONS[pair2];

  const signA = ASL_BY_LETTER[a];
  const signB = ASL_BY_LETTER[b];
  return `Letter ${a} (${signA.palmDirection}): ${signA.summary} By contrast, Letter ${b} (${signB.palmDirection}): ${signB.summary}`;
}

export function generateTutorReply(rawQuery: string, ctx: TutorContext): TutorReply {
  const query = rawQuery.trim();
  const lower = query.toLowerCase();

  // 1. Check for left-hand / mirror questions
  if (lower.includes('left') || lower.includes('mirror') || lower.includes('handed')) {
    return {
      text: `You can practice ASL fingerspelling smoothly with either your dominant right or left hand—just stay consistent within a word. Right now SignBridge is in ${
        ctx.mirroredHand ? 'Left-Handed' : 'Right-Handed'
      } view. You can switch hands anytime.`,
      actions: [
        {
          type: 'toggle-mirror',
          label: ctx.mirroredHand ? 'Switch to Right-Handed View' : 'Switch to Left-Handed View',
        },
      ],
    };
  }

  // 2. Check for progress / next step coaching
  if (
    lower.includes('progress') ||
    lower.includes('what next') ||
    lower.includes('next letter') ||
    lower.includes('recommend') ||
    lower.includes('where should i start')
  ) {
    const nextUnstarted = ASL_ALPHABET.find(
      (s) => ctx.getLetterStatus(s.letter) === 'not_started'
    );
    const nextPracticed = ASL_ALPHABET.find(
      (s) => ctx.getLetterStatus(s.letter) === 'practiced'
    );
    const target = nextUnstarted ?? nextPracticed ?? ASL_ALPHABET[0];

    return {
      text: `You have mastered ${ctx.stats.masteredCount} of 26 letters (${ctx.stats.completionPercent}% overall, with ${ctx.stats.practicedCount} in practice). Next, focus on Letter ${target.letter} (${target.category}) — ${target.summary}`,
      lettersToPreview: [target],
      actions: [
        { type: 'open-letter', label: `Open Letter ${target.letter}`, letter: target.letter },
        { type: 'start-quiz', label: 'Take Recognition Quiz' },
      ],
    };
  }

  // 3. Check for motion signs J and Z
  if (
    (lower.includes('motion') || lower.includes('move') || lower.includes('j and z')) &&
    !lower.includes('difference')
  ) {
    const signJ = ASL_BY_LETTER['J'];
    const signZ = ASL_BY_LETTER['Z'];
    return {
      text: `Only two letters in the ASL alphabet require hand movement: J (pinky traces a downward J-hook) and Z (index finger traces a sharp three-stroke zig-zag). Watch their glowing blue motion paths at 0.5x speed in the studio.`,
      lettersToPreview: [signJ, signZ],
      actions: [
        { type: 'open-letter', label: 'Watch Letter J', letter: 'J' },
        { type: 'open-letter', label: 'Watch Letter Z', letter: 'Z' },
      ],
    };
  }

  // 4. Check for "spell <word>" or "how to sign word <word>"
  const spellMatch = query.match(/(?:spell|sign word|fingerspell)\s+([a-zA-Z]{2,14})/i);
  if (spellMatch) {
    const word = spellMatch[1].toUpperCase();
    const uniqueLetters = Array.from(new Set(word.split(''))).slice(0, 4);
    return {
      text: `To fingerspell "${word}", transition smoothly through ${word
        .split('')
        .join(' → ')} without bouncing your wrist between letters.`,
      lettersToPreview: uniqueLetters.map((l) => ASL_BY_LETTER[l]).filter(Boolean),
      actions: [{ type: 'spell-word', label: `Play "${word}" in Word Speller`, word }],
    };
  }

  // 5. Extract single isolated letters mentioned in the prompt (e.g. "A vs S", "tell M and N apart", "help with R")
  const mentionedLetters = Array.from(
    new Set(
      (query.toUpperCase().match(/\b[A-Z]\b/g) ?? []).filter((ch) => Boolean(ASL_BY_LETTER[ch]))
    )
  );

  // Also check phrasing like "letter X" or "sign X"
  const letterWordMatch = query.match(/(?:letter|sign)\s+([a-zA-Z])\b/i);
  if (letterWordMatch) {
    const ch = letterWordMatch[1].toUpperCase();
    if (ASL_BY_LETTER[ch] && !mentionedLetters.includes(ch)) {
      mentionedLetters.unshift(ch);
    }
  }

  // Two or more letters -> comparison explanation + side-by-side preview!
  if (mentionedLetters.length >= 2) {
    const [first, second] = mentionedLetters;
    const signA = ASL_BY_LETTER[first];
    const signB = ASL_BY_LETTER[second];
    return {
      text: `${findComparisonExplanation(first, second)} Look closely at the thumb and knuckle positions side-by-side below.`,
      lettersToPreview: [signA, signB],
      actions: [
        {
          type: 'compare-letters',
          label: `Compare ${first} vs ${second} in Studio`,
          letter: first,
          compareWith: second,
        },
      ],
    };
  }

  // Single letter explanation
  if (mentionedLetters.length === 1) {
    const sign = ASL_BY_LETTER[mentionedLetters[0]];
    return {
      text: `Letter ${sign.letter} (${sign.palmDirection}): ${sign.summary} Key tip: ${sign.tip}`,
      lettersToPreview: [sign],
      actions: [
        { type: 'open-letter', label: `Practice Letter ${sign.letter}`, letter: sign.letter },
        {
          type: 'spell-word',
          label: `Watch "${sign.practiceWords[0]}"`,
          word: sign.practiceWords[0],
        },
      ],
    };
  }

  // 6. Confusable / hard letters help
  if (lower.includes('confus') || lower.includes('similar') || lower.includes('hard') || lower.includes('trick')) {
    return {
      text: `The most commonly confused ASL groups are the closed-fist letters (A, S, T, M, N — distinguished strictly by thumb placement) and the two-finger letters (U, V, R, K). Try comparing A vs S or M vs N side-by-side!`,
      lettersToPreview: [ASL_BY_LETTER['A'], ASL_BY_LETTER['S'], ASL_BY_LETTER['M'], ASL_BY_LETTER['N']],
      actions: [
        {
          type: 'compare-letters',
          label: 'Compare A vs S',
          letter: 'A',
          compareWith: 'S',
        },
        {
          type: 'compare-letters',
          label: 'Compare M vs N',
          letter: 'M',
          compareWith: 'N',
        },
      ],
    };
  }

  // 7. Quiz / test help
  if (lower.includes('quiz') || lower.includes('test') || lower.includes('check')) {
    return {
      text: `You can test yourself anytime in two modes: Letter Recognition (spot single static or motion signs) and Word Reading Challenge (read full fingerspelled words). Correct answers automatically mark letters Mastered.`,
      actions: [{ type: 'start-quiz', label: 'Jump to Progress Quiz' }],
    };
  }

  // 8. Default contextual help anchored to the learner's currently selected letter
  const currentSign = ASL_BY_LETTER[ctx.currentLetter] ?? ASL_ALPHABET[0];
  return {
    text: `You're currently viewing Letter ${currentSign.letter} (${currentSign.palmDirection}): ${currentSign.summary} Tip: ${currentSign.tip} You can ask me about any letter A–Z, comparisons like "M vs N", or say "spell HELLO".`,
    lettersToPreview: [currentSign],
    actions: [
      {
        type: 'open-letter',
        label: `Focus on Letter ${currentSign.letter}`,
        letter: currentSign.letter,
      },
      {
        type: 'compare-letters',
        label: 'Compare A vs S',
        letter: 'A',
        compareWith: 'S',
      },
    ],
  };
}
