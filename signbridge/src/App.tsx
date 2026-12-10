/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { ArrowRight, FlipHorizontal2 } from 'lucide-react';
import { AlphabetStudio } from './components/AlphabetStudio';
import { ProgressOverview } from './components/ProgressOverview';
import { QuizAssessment } from './components/QuizAssessment';
import { WordSpeller } from './components/WordSpeller';
import { ASL_ALPHABET } from './data/aslAlphabet';
import { useLearningProgress } from './hooks/useLearningProgress';
import heroPhoto from './assets/images/hero_asl_communication_1796923475707.jpg';
import ilyPhoto from './assets/images/sign_example_ily_1796923475237.jpg';
import studyDeskPhoto from './assets/images/practice_study_desk_1796923476466.jpg';

export function App() {
  const {
    state,
    getLetterStatus,
    setLetterStatus,
    promoteLetterIfNeeded,
    recordQuizAttempt,
    toggleMirroredHand,
    resetProgress,
    stats,
  } = useLearningProgress();

  const nextRecommended =
    ASL_ALPHABET.find((s) => getLetterStatus(s.letter) === 'not_started')?.letter ?? 'A';

  const [selectedLetter, setSelectedLetter] = useState<string>(nextRecommended);
  const [spellerWord, setSpellerWord] = useState<string>('BRIDGE');

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handlePracticeWord = (word: string) => {
    setSpellerWord(word);
    scrollToSection('word-speller');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      {/* Top Navigation Bar: Strict 3-Zone Contract */}
      <header className="border-b border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="#top"
            className="font-display text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            SignBridge
          </a>

          {/* Zone 2: Concise single-line text links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
          >
            <a
              href="#learn-alphabet"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('learn-alphabet');
              }}
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Learn A–Z
            </a>
            <a
              href="#word-speller"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('word-speller');
              }}
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Word Speller
            </a>
            <a
              href="#practice-quiz"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('practice-quiz');
              }}
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Practice Quiz
            </a>
            <a
              href="#my-progress"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('my-progress');
              }}
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              My Progress
            </a>
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => scrollToSection('practice-quiz')}
              className="px-4 py-2 text-xs font-medium rounded-lg bg-[#1D4ED8] text-white hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0"
            >
              Start Assessment
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 space-y-16">
          {/* Hero Section (Balanced 2-Column Split + Full-Width 4-Column Metric Row Below) */}
          <section className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center space-y-6 py-2">
                <div className="space-y-4">
                  <p className="text-xs font-medium text-[#1D4ED8]">
                    American Sign Language · Fingerspelling Curriculum
                  </p>
                  <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-900 leading-[1.12] [text-wrap:balance]">
                    Master the A to Z sign alphabet with clarity and rhythm.
                  </h1>
                  <p className="text-base text-slate-600 leading-relaxed max-w-xl">
                    Explore every letter from A to Z using step-by-step anatomical images,
                    interactive motion demonstration videos, and self-paced progress checks—all
                    running directly in your browser.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedLetter(nextRecommended);
                      scrollToSection('learn-alphabet');
                    }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg bg-[#1D4ED8] text-white hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>
                      {stats.masteredCount > 0
                        ? `Continue with Letter ${nextRecommended}`
                        : 'Start Learning A–Z'}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={toggleMirroredHand}
                    aria-pressed={state.mirroredHand}
                    className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                      state.mirroredHand
                        ? 'bg-blue-50 border-[#1D4ED8]/40 text-[#1D4ED8]'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <FlipHorizontal2 className="w-4 h-4" />
                    <span>{state.mirroredHand ? 'Left-Handed View' : 'Right-Handed View'}</span>
                  </button>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="relative h-full min-h-[280px] sm:min-h-[340px] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                  <img
                    src={heroPhoto}
                    alt="Two learners practicing sign language fingerspelling together in a sunlit studio"
                    referrerPolicy="no-referrer"
                    className="w-full h-full lg:h-full object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/35 to-transparent p-5">
                    <p className="text-xs font-medium text-white/95">
                      Visual reference guides paired with real-time motion paths for static and
                      dynamic letters.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Full-Width 4-Column Curriculum Summary Strip */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white border border-slate-200 rounded-xl px-5 py-4">
                <p className="text-xs text-slate-500">Complete Curriculum</p>
                <p className="mt-1 text-xl font-display font-bold tabular-nums text-slate-900">
                  26 Signs (A–Z)
                </p>
                <p className="mt-0.5 text-xs text-slate-500">24 static · 2 dynamic motion</p>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl px-5 py-4">
                <p className="text-xs text-slate-500">Visual & Video Modes</p>
                <p className="mt-1 text-xl font-display font-bold text-slate-900">
                  Dual-Media Stage
                </p>
                <p className="mt-0.5 text-xs text-slate-500">0.5x to 1.5x speed & mirror</p>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl px-5 py-4">
                <p className="text-xs text-slate-500">Your Mastery</p>
                <p className="mt-1 text-xl font-display font-bold tabular-nums text-slate-900">
                  {stats.masteredCount} / {stats.total} Mastered
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  {stats.completionPercent}% overall completion
                </p>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl px-5 py-4">
                <p className="text-xs text-slate-500">Offline & Static Host</p>
                <p className="mt-1 text-xl font-display font-bold text-slate-900">
                  Browser Saved
                </p>
                <p className="mt-0.5 text-xs text-slate-500">Built for GitHub Pages</p>
              </div>
            </div>
          </section>

          {/* Main A-Z Interactive Studio */}
          <AlphabetStudio
            selectedLetter={selectedLetter}
            onSelectLetter={setSelectedLetter}
            getLetterStatus={getLetterStatus}
            onSetLetterStatus={setLetterStatus}
            mirroredHand={state.mirroredHand}
            onPracticeWord={handlePracticeWord}
          />

          {/* Study Context Band (Integrating Visual Photography Assets) */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-slate-200 pt-14">
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col sm:flex-row">
              <div className="sm:w-48 aspect-[4/3] sm:aspect-auto shrink-0 bg-slate-100">
                <img
                  src={ilyPhoto}
                  alt="ASL I Love You compound handshape combining letters I, L, and Y"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-5 flex flex-col justify-center space-y-2">
                <p className="text-xs text-slate-500">Beyond A–Z · Compound Handshape</p>
                <h3 className="text-base font-semibold text-slate-900">
                  How Letters Combine Into Signs
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Once you master individual letters like I, L, and Y, you can blend them smoothly
                  into everyday expressions such as the classic I-Love-You sign.
                </p>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col sm:flex-row">
              <div className="sm:w-48 aspect-[4/3] sm:aspect-auto shrink-0 bg-slate-100">
                <img
                  src={studyDeskPhoto}
                  alt="Learner practicing sign language alphabet flashcards beside a laptop"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-5 flex flex-col justify-center space-y-2">
                <p className="text-xs text-slate-500">Daily Practice Routine</p>
                <h3 className="text-base font-semibold text-slate-900">
                  Short Sessions Build Muscle Memory
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Practice five letters a day at 0.5x video speed, then verify your recall in the
                  Similar Handshapes quiz to lock in subtle thumb differences.
                </p>
              </div>
            </div>
          </section>

          {/* Fingerspelling Word Player */}
          <WordSpeller
            word={spellerWord}
            onWordChange={setSpellerWord}
            mirroredHand={state.mirroredHand}
          />

          {/* Quiz Assessment & Progress Check */}
          <QuizAssessment
            getLetterStatus={getLetterStatus}
            onPromoteLetter={promoteLetterIfNeeded}
            onRecordAttempt={recordQuizAttempt}
            mirroredHand={state.mirroredHand}
          />

          {/* Progress Tracker & Mastery Summary */}
          <ProgressOverview
            stats={stats}
            getLetterStatus={getLetterStatus}
            onSelectLetter={setSelectedLetter}
            quizHistory={state.quizHistory}
            onResetProgress={resetProgress}
          />
        </div>
      </main>

      {/* Clean Quiet Footer */}
      <footer className="border-t border-slate-200 bg-white mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span className="font-display font-semibold text-slate-900">SignBridge</span>
            <span aria-hidden="true">·</span>
            <span>Interactive A–Z Sign Language Learning Platform</span>
          </div>
          <div className="flex items-center gap-5">
            <a href="#learn-alphabet" className="hover:text-slate-900 transition-colors">
              Alphabet Studio
            </a>
            <a href="#word-speller" className="hover:text-slate-900 transition-colors">
              Word Speller
            </a>
            <a href="#practice-quiz" className="hover:text-slate-900 transition-colors">
              Progress Quiz
            </a>
            <a href="#my-progress" className="hover:text-slate-900 transition-colors">
              Tracker
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
