import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { ASL_ALPHABET, ASL_BY_LETTER, NEUTRAL_POSE } from '../data/aslAlphabet';
import { MasteryStatus } from '../hooks/useLearningProgress';
import { interpolatePose, renderSignHand } from '../utils/handRenderer';
import { HandVideoPlayer } from './HandVideoPlayer';
import { PageHeaderBanner } from './PageHeaderBanner';
import { SignThumbnailCanvas } from './SignThumbnailCanvas';

interface QuizAssessmentProps {
  getLetterStatus: (letter: string) => MasteryStatus;
  onPromoteLetter: (letter: string, target: MasteryStatus) => void;
  onRecordAttempt: (mode: 'recognition' | 'spelling', score: number, total: number) => void;
  mirroredHand: boolean;
}

type QuizMode = 'recognition' | 'spelling';
type FocusSet = 'all' | 'unmastered' | 'confusable';

interface RecognitionQuestion {
  targetLetter: string;
  options: string[];
}

const CONFUSABLE_LETTERS = ['A', 'S', 'T', 'M', 'N', 'E', 'U', 'V', 'R', 'K', 'D', 'F', 'G', 'H', 'P', 'Q'];
const SPELLING_WORDS = ['SIGN', 'HELLO', 'LEARN', 'HAND', 'READ', 'OPEN', 'CARE', 'LOVE', 'WORD', 'SAFE', 'GOOD', 'TIME'];

function buildRecognitionQuestions(
  focus: FocusSet,
  getStatus: (l: string) => MasteryStatus,
  count = 8
): RecognitionQuestion[] {
  let pool = ASL_ALPHABET.map((s) => s.letter);
  if (focus === 'unmastered') {
    const unmastered = pool.filter((l) => getStatus(l) !== 'mastered');
    if (unmastered.length >= 4) pool = unmastered;
  } else if (focus === 'confusable') {
    pool = CONFUSABLE_LETTERS;
  }

  const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, Math.min(count, pool.length));
  const allLetters = ASL_ALPHABET.map((s) => s.letter);

  return shuffled.map((target) => {
    const distractors = allLetters
      .filter((l) => l !== target)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
    const options = [target, ...distractors].sort(() => Math.random() - 0.5);
    return { targetLetter: target, options };
  });
}

const SpellingChallengeVideo: React.FC<{ word: string; mirrored: boolean }> = ({
  word,
  mirrored,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [speed, setSpeed] = useState<0.5 | 1>(1);
  const [replaySeed, setReplaySeed] = useState(0);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [finished, setFinished] = useState(false);

  const letters = useMemo(() => word.split(''), [word]);

  useEffect(() => {
    setCurrentIdx(0);
    setFinished(false);

    let raf = 0;
    let startTime: number | null = null;
    const secPerLetter = 1.15 / speed;
    const totalSec = secPerLetter * letters.length;

    const tick = (now: number) => {
      if (startTime === null) startTime = now;
      const elapsed = (now - startTime) / 1000;

      if (elapsed >= totalSec) {
        setCurrentIdx(letters.length - 1);
        setFinished(true);
        drawFrame(letters.length - 1, 1);
        return;
      }

      const exactIdx = elapsed / secPerLetter;
      const idx = Math.min(letters.length - 1, Math.floor(exactIdx));
      const prog = exactIdx - idx;
      setCurrentIdx(idx);
      drawFrame(idx, prog);
      raf = requestAnimationFrame(tick);
    };

    const drawFrame = (idx: number, prog: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      const cssW = rect.width || 420;
      const cssH = rect.height || 300;
      if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
        canvas.width = Math.round(cssW * dpr);
        canvas.height = Math.round(cssH * dpr);
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const curChar = letters[idx];
      const prevChar = idx > 0 ? letters[idx - 1] : null;
      const curSign = ASL_BY_LETTER[curChar];
      const prevPose = prevChar ? ASL_BY_LETTER[prevChar]?.pose ?? NEUTRAL_POSE : NEUTRAL_POSE;
      const pose =
        curSign.pose.motion === 'static-hold'
          ? interpolatePose(prevPose, curSign.pose, Math.min(1, prog / 0.35))
          : curSign.pose;

      ctx.save();
      ctx.scale(dpr, dpr);
      renderSignHand(ctx, cssW, cssH, pose, {
        progress: curSign.pose.motion === 'static-hold' ? 1 : prog,
        mirrored,
        staticOnly: curSign.pose.motion === 'static-hold',
      });
      ctx.restore();
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [letters, speed, replaySeed, mirrored]);

  return (
    <div className="border border-slate-200 bg-white rounded-xl overflow-hidden shadow-xs">
      <div className="relative aspect-[4/3] bg-[#0B1220]">
        <canvas
          ref={canvasRef}
          aria-label="Fingerspelling challenge video"
          className="block w-full h-full"
        />
        <div className="absolute top-3 left-3 bg-slate-900/80 backdrop-blur-md px-2.5 py-1 rounded-md border border-white/10 text-xs font-mono tabular-nums text-slate-200">
          Letter {currentIdx + 1} of {letters.length} {finished ? '· Complete' : ''}
        </div>
      </div>

      <div className="border-t border-slate-200 px-4 py-3 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setReplaySeed((s) => s + 1)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-slate-900 text-white hover:bg-[#1D4ED8] transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Replay Word</span>
        </button>

        <div className="flex items-center gap-1 p-0.5 bg-slate-100 rounded-md">
          {([0.5, 1] as const).map((rate) => (
            <button
              key={rate}
              type="button"
              onClick={() => {
                setSpeed(rate);
                setReplaySeed((s) => s + 1);
              }}
              className={`px-2.5 py-1 text-xs font-mono tabular-nums rounded transition-colors ${
                speed === rate ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              {rate}x Speed
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export const QuizAssessment: React.FC<QuizAssessmentProps> = ({
  getLetterStatus,
  onPromoteLetter,
  onRecordAttempt,
  mirroredHand,
}) => {
  const [quizMode, setQuizMode] = useState<QuizMode>('recognition');
  const [focusSet, setFocusSet] = useState<FocusSet>('all');

  // Recognition State
  const [questions, setQuestions] = useState<RecognitionQuestion[]>(() =>
    buildRecognitionQuestions('all', getLetterStatus)
  );
  const [qIndex, setQIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [quizComplete, setQuizComplete] = useState(false);
  const [promptView, setPromptView] = useState<'video' | 'image'>('video');

  // Spelling Challenge State
  const [wordIndex, setWordIndex] = useState(0);
  const [wordList] = useState(() => [...SPELLING_WORDS].sort(() => Math.random() - 0.5).slice(0, 5));
  const [typedGuess, setTypedGuess] = useState('');
  const [spellingResult, setSpellingResult] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [spellingScore, setSpellingScore] = useState(0);
  const [spellingDone, setSpellingDone] = useState(false);

  const startNewRecognitionQuiz = (nextFocus: FocusSet = focusSet) => {
    setFocusSet(nextFocus);
    setQuestions(buildRecognitionQuestions(nextFocus, getLetterStatus));
    setQIndex(0);
    setSelectedOption(null);
    setCorrectCount(0);
    setQuizComplete(false);
  };

  const currentQ = questions[qIndex];
  const currentTargetSign = currentQ ? ASL_BY_LETTER[currentQ.targetLetter] : ASL_ALPHABET[0];

  const handleSelectAnswer = (option: string) => {
    if (selectedOption !== null || !currentQ) return;
    setSelectedOption(option);
    const isCorrect = option === currentQ.targetLetter;
    if (isCorrect) {
      setCorrectCount((c) => c + 1);
      onPromoteLetter(currentQ.targetLetter, 'mastered');
    } else {
      onPromoteLetter(currentQ.targetLetter, 'practiced');
    }
  };

  const handleNextQuestion = () => {
    if (qIndex + 1 >= questions.length) {
      setQuizComplete(true);
      onRecordAttempt('recognition', correctCount, questions.length);
    } else {
      setQIndex((i) => i + 1);
      setSelectedOption(null);
    }
  };

  const currentSpellingWord = wordList[wordIndex] ?? 'SIGN';

  const handleCheckSpelling = (e: React.FormEvent) => {
    e.preventDefault();
    if (spellingResult !== 'idle') return;
    const clean = typedGuess.trim().toUpperCase();
    if (!clean) return;

    if (clean === currentSpellingWord) {
      setSpellingResult('correct');
      setSpellingScore((s) => s + 1);
      currentSpellingWord.split('').forEach((l) => onPromoteLetter(l, 'practiced'));
    } else {
      setSpellingResult('wrong');
    }
  };

  const handleNextSpellingWord = () => {
    if (wordIndex + 1 >= wordList.length) {
      setSpellingDone(true);
      onRecordAttempt('spelling', spellingScore, wordList.length);
    } else {
      setWordIndex((i) => i + 1);
      setTypedGuess('');
      setSpellingResult('idle');
    }
  };

  const handleRestartSpelling = () => {
    setWordIndex(0);
    setTypedGuess('');
    setSpellingResult('idle');
    setSpellingScore(0);
    setSpellingDone(false);
  };

  return (
    <section id="practice-quiz" className="space-y-8">
      <PageHeaderBanner
        variant="quiz"
        metricLabel="Assessment Arena"
        metricValue={
          quizMode === 'recognition'
            ? `Score: ${correctCount} / ${questions.length}`
            : `Score: ${spellingScore} / ${wordList.length}`
        }
        title="Check your sign recognition and reading speed."
        subtitle="Test yourself across all 26 signs or focus on tricky look-alike pairs. Correct answers automatically level up your mastery."
        rightSlot={
          <div className="inline-flex items-center p-1 bg-white/15 backdrop-blur-md border border-white/20 rounded-lg">
            <button
              type="button"
              onClick={() => setQuizMode('recognition')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                quizMode === 'recognition'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-white/85 hover:text-white hover:bg-white/10'
              }`}
            >
              Letter Recognition
            </button>
            <button
              type="button"
              onClick={() => setQuizMode('spelling')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                quizMode === 'spelling'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-white/85 hover:text-white hover:bg-white/10'
              }`}
            >
              Word Reading Challenge
            </button>
          </div>
        }
      />

      {quizMode === 'recognition' ? (
        <div className="space-y-6">
          {/* Focus Filter Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200 rounded-xl px-5 py-3.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-slate-600">Focus Pool:</span>
              {(
                [
                  { id: 'all', label: 'All A–Z' },
                  { id: 'unmastered', label: 'Unmastered Only' },
                  { id: 'confusable', label: 'Similar Handshapes (A/S/M/N/U/V)' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => startNewRecognitionQuiz(item.id)}
                  className={`px-3 py-1 text-xs font-medium rounded-md border transition-colors ${
                    focusSet === item.id
                      ? 'bg-slate-900 border-slate-900 text-white'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-4 text-xs text-slate-600 font-mono tabular-nums">
              <span>
                Question {Math.min(qIndex + 1, questions.length)} / {questions.length}
              </span>
              <span>Score: {correctCount}</span>
            </div>
          </div>

          {quizComplete ? (
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center max-w-xl mx-auto space-y-5">
              <div className="mx-auto w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-2xl font-bold text-slate-900">Assessment Complete</h3>
                <p className="text-sm text-slate-600">
                  You identified{' '}
                  <span className="font-mono font-semibold text-slate-900">
                    {correctCount} of {questions.length}
                  </span>{' '}
                  signs accurately (
                  <span className="font-mono font-semibold text-slate-900">
                    {Math.round((correctCount / questions.length) * 100)}%
                  </span>
                  ). Your A–Z progress has been updated.
                </p>
              </div>
              <button
                type="button"
                onClick={() => startNewRecognitionQuiz(focusSet)}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg bg-[#1D4ED8] text-white hover:bg-[#1E40AF] transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Start New Round</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left Prompt Stage */}
              <div className="lg:col-span-6 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-600">
                    Identify the signed letter shown below
                  </span>
                  <div className="inline-flex p-0.5 bg-slate-100 rounded-md">
                    <button
                      type="button"
                      onClick={() => setPromptView('video')}
                      className={`px-2.5 py-1 text-xs font-medium rounded ${
                        promptView === 'video' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                      }`}
                    >
                      Motion Video
                    </button>
                    <button
                      type="button"
                      onClick={() => setPromptView('image')}
                      className={`px-2.5 py-1 text-xs font-medium rounded ${
                        promptView === 'image' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                      }`}
                    >
                      Static Image
                    </button>
                  </div>
                </div>

                {promptView === 'video' ? (
                  <HandVideoPlayer
                    sign={currentTargetSign}
                    compact={true}
                    initialMirrored={mirroredHand}
                  />
                ) : (
                  <div className="aspect-[4/3] border border-slate-200 bg-[#0B1220] rounded-xl overflow-hidden shadow-xs">
                    <SignThumbnailCanvas
                      pose={currentTargetSign.pose}
                      letter={currentTargetSign.letter}
                      mirrored={mirroredHand}
                    />
                  </div>
                )}
              </div>

              {/* Right Answer Deck */}
              <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-6">
                <div className="space-y-1">
                  <p className="text-xs text-slate-500">
                    {currentTargetSign.category} · {currentTargetSign.motionType}
                  </p>
                  <h3 className="text-xl font-semibold text-slate-900">
                    Which letter is being signed?
                  </h3>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {currentQ?.options.map((option) => {
                    const isPicked = selectedOption === option;
                    const isRight = option === currentQ.targetLetter;
                    const showOutcome = selectedOption !== null;

                    let cardStyle =
                      'bg-white border-slate-200 text-slate-900 hover:border-[#1D4ED8] hover:bg-blue-50/40';
                    if (showOutcome) {
                      if (isRight) {
                        cardStyle = 'bg-emerald-50 border-emerald-500 text-emerald-900';
                      } else if (isPicked && !isRight) {
                        cardStyle = 'bg-rose-50 border-rose-400 text-rose-900';
                      } else {
                        cardStyle = 'bg-slate-50 border-slate-200 text-slate-400';
                      }
                    }

                    return (
                      <button
                        key={option}
                        type="button"
                        disabled={showOutcome}
                        onClick={() => handleSelectAnswer(option)}
                        className={`h-20 rounded-xl border text-2xl font-display font-bold transition-all flex items-center justify-center gap-2 ${cardStyle}`}
                      >
                        <span>{option}</span>
                        {showOutcome && isRight && (
                          <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                        )}
                        {showOutcome && isPicked && !isRight && (
                          <XCircle className="w-5 h-5 text-rose-600" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {selectedOption !== null && (
                  <div className="border-t border-slate-100 pt-5 space-y-4">
                    <div className="space-y-1">
                      <p className="text-sm font-semibold text-slate-900">
                        {selectedOption === currentQ.targetLetter
                          ? `Correct — Letter ${currentQ.targetLetter} marked Mastered`
                          : `That sign is Letter ${currentQ.targetLetter}`}
                      </p>
                      <p className="text-sm text-slate-600 leading-relaxed">
                        {currentTargetSign.summary} {currentTargetSign.tip}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleNextQuestion}
                      className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-[#1D4ED8] text-white hover:bg-[#1E40AF] transition-colors"
                    >
                      <span>
                        {qIndex + 1 >= questions.length ? 'Finish Assessment' : 'Next Sign'}
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Mode 2: Fingerspelling Word Challenge */
        <div>
          {spellingDone ? (
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center max-w-xl mx-auto space-y-5">
              <div className="mx-auto w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-2xl font-bold text-slate-900">Word Challenge Complete</h3>
                <p className="text-sm text-slate-600">
                  You read{' '}
                  <span className="font-mono font-semibold text-slate-900">
                    {spellingScore} of {wordList.length}
                  </span>{' '}
                  fingerspelled words accurately.
                </p>
              </div>
              <button
                type="button"
                onClick={handleRestartSpelling}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg bg-[#1D4ED8] text-white hover:bg-[#1E40AF] transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Play Again</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-6">
                <SpellingChallengeVideo word={currentSpellingWord} mirrored={mirroredHand} />
              </div>

              <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
                <div className="flex items-center justify-between text-xs text-slate-500 font-mono tabular-nums">
                  <span>
                    Word {wordIndex + 1} / {wordList.length}
                  </span>
                  <span>
                    {currentSpellingWord.length} letters · Score: {spellingScore}
                  </span>
                </div>

                <div className="space-y-1">
                  <h3 className="text-xl font-semibold text-slate-900">
                    What word was fingerspelled?
                  </h3>
                  <p className="text-sm text-slate-600">
                    Watch the sequence and type the letters you see. Use Replay or 0.5x Speed at any
                    time.
                  </p>
                </div>

                <form onSubmit={handleCheckSpelling} className="space-y-3">
                  <label htmlFor="spelling-guess-input" className="sr-only">
                    Type the fingerspelled word
                  </label>
                  <input
                    id="spelling-guess-input"
                    type="text"
                    disabled={spellingResult !== 'idle'}
                    value={typedGuess}
                    onChange={(e) => setTypedGuess(e.target.value.toUpperCase())}
                    placeholder="Type your answer..."
                    className="w-full px-4 py-3 text-lg font-mono uppercase tracking-widest rounded-lg border border-slate-200 bg-slate-50 text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/25 focus:border-[#1D4ED8]"
                  />

                  {spellingResult === 'idle' && (
                    <button
                      type="submit"
                      className="px-5 py-2.5 text-sm font-medium rounded-lg bg-[#1D4ED8] text-white hover:bg-[#1E40AF] transition-colors"
                    >
                      Check Answer
                    </button>
                  )}
                </form>

                {spellingResult !== 'idle' && (
                  <div className="border-t border-slate-100 pt-4 space-y-4">
                    <div className="flex items-start gap-2.5">
                      {spellingResult === 'correct' ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                      )}
                      <div>
                        <p className="text-sm font-semibold text-slate-900">
                          {spellingResult === 'correct'
                            ? `Spot on! "${currentSpellingWord}"`
                            : `The word was "${currentSpellingWord}"`}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Letters: {currentSpellingWord.split('').join(' · ')}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleNextSpellingWord}
                      className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-slate-900 text-white hover:bg-[#1D4ED8] transition-colors"
                    >
                      <span>
                        {wordIndex + 1 >= wordList.length ? 'See Final Score' : 'Next Word'}
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
