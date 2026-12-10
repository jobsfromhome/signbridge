import { useCallback, useEffect, useState } from 'react';
import { ASL_ALPHABET } from '../data/aslAlphabet';

export type MasteryStatus = 'not_started' | 'practiced' | 'mastered';

export interface QuizAttemptRecord {
  id: string;
  dateIso: string;
  mode: 'recognition' | 'spelling';
  score: number;
  total: number;
}

export interface ProgressState {
  letters: Record<string, MasteryStatus>;
  quizHistory: QuizAttemptRecord[];
  mirroredHand: boolean;
}

const STORAGE_KEY = 'signbridge_progress_v1';

const DEFAULT_STATE: ProgressState = {
  letters: {},
  quizHistory: [],
  mirroredHand: false,
};

function loadProgress(): ProgressState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    return {
      letters: parsed.letters ?? {},
      quizHistory: Array.isArray(parsed.quizHistory) ? parsed.quizHistory : [],
      mirroredHand: Boolean(parsed.mirroredHand),
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function useLearningProgress() {
  const [state, setState] = useState<ProgressState>(() => loadProgress());

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [state]);

  const getLetterStatus = useCallback(
    (letter: string): MasteryStatus => state.letters[letter] ?? 'not_started',
    [state.letters]
  );

  const setLetterStatus = useCallback((letter: string, status: MasteryStatus) => {
    setState((prev) => ({
      ...prev,
      letters: {
        ...prev.letters,
        [letter]: status,
      },
    }));
  }, []);

  const promoteLetterIfNeeded = useCallback((letter: string, target: MasteryStatus) => {
    const rank: Record<MasteryStatus, number> = {
      not_started: 0,
      practiced: 1,
      mastered: 2,
    };
    setState((prev) => {
      const current = prev.letters[letter] ?? 'not_started';
      if (rank[target] <= rank[current]) return prev;
      return {
        ...prev,
        letters: {
          ...prev.letters,
          [letter]: target,
        },
      };
    });
  }, []);

  const recordQuizAttempt = useCallback(
    (mode: 'recognition' | 'spelling', score: number, total: number) => {
      const entry: QuizAttemptRecord = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        dateIso: new Date().toISOString(),
        mode,
        score,
        total,
      };
      setState((prev) => ({
        ...prev,
        quizHistory: [entry, ...prev.quizHistory].slice(0, 20),
      }));
    },
    []
  );

  const toggleMirroredHand = useCallback(() => {
    setState((prev) => ({ ...prev, mirroredHand: !prev.mirroredHand }));
  }, []);

  const resetProgress = useCallback(() => {
    setState(DEFAULT_STATE);
  }, []);

  const masteredCount = ASL_ALPHABET.filter(
    (item) => state.letters[item.letter] === 'mastered'
  ).length;
  const practicedCount = ASL_ALPHABET.filter(
    (item) => state.letters[item.letter] === 'practiced'
  ).length;
  const notStartedCount = ASL_ALPHABET.length - masteredCount - practicedCount;
  const completionPercent = Math.round(
    ((masteredCount + practicedCount * 0.5) / ASL_ALPHABET.length) * 100
  );

  return {
    state,
    getLetterStatus,
    setLetterStatus,
    promoteLetterIfNeeded,
    recordQuizAttempt,
    toggleMirroredHand,
    resetProgress,
    stats: {
      total: ASL_ALPHABET.length,
      masteredCount,
      practicedCount,
      notStartedCount,
      completionPercent,
    },
  };
}
