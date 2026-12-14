/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import signbridgeLogo from './assets/images/signbridge-logo.png.png';
import { useCallback, useEffect, useState } from 'react';
import { Bot } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { AlphabetStudio, StudioMediaTab } from './components/AlphabetStudio';
import { OverviewPage } from './components/OverviewPage';
import { PageRoute } from './components/PageHeaderBanner';
import { ProgressOverview } from './components/ProgressOverview';
import { QuizAssessment } from './components/QuizAssessment';
import { SignTutorBot } from './components/SignTutorBot';
import { WordSpeller } from './components/WordSpeller';
import { ASL_ALPHABET, SignCategory } from './data/aslAlphabet';
import { useLearningProgress } from './hooks/useLearningProgress';

const PAGE_CANVAS_THEMES: Record<PageRoute, string> = {
  overview: 'bg-[#F1F5FD]',
  learn: 'bg-[#EDF4FF]',
  speller: 'bg-[#F3F0FF]',
  quiz: 'bg-[#ECFDF6]',
  progress: 'bg-[#FDF8EE]',
};

const NAV_ITEMS: Array<{ id: PageRoute; label: string }> = [
  { id: 'overview', label: 'Overview' },
  { id: 'learn', label: 'Learn A–Z' },
  { id: 'speller', label: 'Word Speller' },
  { id: 'quiz', label: 'Practice Quiz' },
  { id: 'progress', label: 'My Progress' },
];

function parseHashRoute(): PageRoute {
  const hash = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  if (hash === 'learn' || hash === 'speller' || hash === 'quiz' || hash === 'progress') {
    return hash;
  }
  return 'overview';
}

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

  const [currentPage, setCurrentPage] = useState<PageRoute>(() => parseHashRoute());
  const [selectedLetter, setSelectedLetter] = useState<string>(nextRecommended);
  const [compareLetter, setCompareLetter] = useState<string>('S');
  const [studioTab, setStudioTab] = useState<StudioMediaTab>('video');
  const [categoryFilter, setCategoryFilter] = useState<'All' | SignCategory>('All');
  const [spellerWord, setSpellerWord] = useState<string>('BRIDGE');
  const [tutorOpen, setTutorOpen] = useState<boolean>(false);
  const [tutorPromptRequest, setTutorPromptRequest] = useState<{
    id: number;
    query: string;
  } | null>(null);

  useEffect(() => {
    const onHashChange = () => {
      setCurrentPage(parseHashRoute());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateTo = useCallback((page: PageRoute) => {
    setCurrentPage(page);
    const targetHash = page === 'overview' ? '#/' : `#/${page}`;
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenLetterInStudio = (letter: string, category?: SignCategory) => {
    setSelectedLetter(letter);
    setCategoryFilter(category ?? 'All');
    setStudioTab('video');
    navigateTo('learn');
  };

  const handlePracticeWord = (word: string) => {
    setSpellerWord(word);
    navigateTo('speller');
  };

  const handleCompareLetters = (primary: string, secondary: string) => {
    setSelectedLetter(primary);
    setCompareLetter(secondary);
    setCategoryFilter('All');
    setStudioTab('compare');
    navigateTo('learn');
  };

  const handleAskTutorAboutLetter = (letter: string) => {
    setTutorPromptRequest({
      id: Date.now(),
      query: `How do I sign letter ${letter}?`,
    });
    setTutorOpen(true);
  };

  return (
    <div
      className={`min-h-screen flex flex-col text-[#0F172A] transition-colors duration-200 ${PAGE_CANVAS_THEMES[currentPage]}`}
    >
      {/* Top Navigation Bar: Strict 3-Zone Contract */}
      <header className="border-b border-slate-200/90 bg-white/95 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
         <button
  type="button"
  onClick={() => navigateTo('overview')}
  className="shrink-0 flex items-center hover:opacity-90 transition-opacity"
  aria-label="SignBridge home"
>
  <img
    src={signbridgeLogo}
    alt="SignBridge"
    className="h-11 w-auto max-w-[190px] object-contain"
  />
</button>

          {/* Zone 2: Concise single-line nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTo(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                    isActive
                      ? 'text-[#1D4ED8] border-[#1D4ED8] font-semibold'
                      : 'text-slate-600 border-transparent hover:text-slate-900 hover:border-slate-300'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setTutorOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg bg-[#1D4ED8] text-white hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0"
            >
              <Bot className="w-3.5 h-3.5" />
              <span>Ask Sign Tutor</span>
            </button>
          </div>
        </div>

        {/* Compact Mobile Page Switcher */}
        <nav
          aria-label="Mobile page navigation"
          className="md:hidden border-t border-slate-100 px-3 py-2 flex items-center gap-1.5 overflow-x-auto bg-white"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo(item.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
                  isActive
                    ? 'bg-[#1D4ED8] text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Active Dedicated Page View */}
      <main className="flex-1">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentPage}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            >
              {currentPage === 'overview' && (
                <OverviewPage
                  stats={stats}
                  mirroredHand={state.mirroredHand}
                  onToggleMirror={toggleMirroredHand}
                  getLetterStatus={getLetterStatus}
                  onNavigate={navigateTo}
                  onOpenLetterInStudio={handleOpenLetterInStudio}
                  onOpenTutor={() => setTutorOpen(true)}
                />
              )}

              {currentPage === 'learn' && (
                <AlphabetStudio
                  selectedLetter={selectedLetter}
                  onSelectLetter={setSelectedLetter}
                  compareLetter={compareLetter}
                  onSelectCompareLetter={setCompareLetter}
                  activeTab={studioTab}
                  onChangeTab={setStudioTab}
                  categoryFilter={categoryFilter}
                  onChangeCategoryFilter={setCategoryFilter}
                  getLetterStatus={getLetterStatus}
                  onSetLetterStatus={setLetterStatus}
                  mirroredHand={state.mirroredHand}
                  onPracticeWord={handlePracticeWord}
                  onAskTutorAboutLetter={handleAskTutorAboutLetter}
                />
              )}

              {currentPage === 'speller' && (
                <WordSpeller
                  word={spellerWord}
                  onWordChange={setSpellerWord}
                  mirroredHand={state.mirroredHand}
                />
              )}

              {currentPage === 'quiz' && (
                <QuizAssessment
                  getLetterStatus={getLetterStatus}
                  onPromoteLetter={promoteLetterIfNeeded}
                  onRecordAttempt={recordQuizAttempt}
                  mirroredHand={state.mirroredHand}
                />
              )}

              {currentPage === 'progress' && (
                <ProgressOverview
                  stats={stats}
                  getLetterStatus={getLetterStatus}
                  onSelectLetter={(l) => handleOpenLetterInStudio(l)}
                  quizHistory={state.quizHistory}
                  onResetProgress={resetProgress}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* Clean Quiet Footer */}
      <footer className="border-t border-slate-200/80 bg-white/90 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span className="font-display font-semibold text-slate-900">SignBridge</span>
            <span aria-hidden="true">·</span>
            <span>Interactive A–Z Sign Language Learning Platform</span>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo(item.id)}
                className={`hover:text-slate-900 transition-colors ${
                  currentPage === item.id ? 'font-semibold text-[#1D4ED8]' : ''
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </footer>

      {/* Interactive SignBridge AI Tutor Chatbot Drawer */}
      <SignTutorBot
        isOpen={tutorOpen}
        onClose={() => setTutorOpen(false)}
        onOpen={() => setTutorOpen(true)}
        currentLetter={selectedLetter}
        mirroredHand={state.mirroredHand}
        getLetterStatus={getLetterStatus}
        stats={stats}
        onSelectLetter={(l) => handleOpenLetterInStudio(l)}
        onCompareLetters={handleCompareLetters}
        onPracticeWord={handlePracticeWord}
        onJumpToQuiz={() => navigateTo('quiz')}
        onToggleMirror={toggleMirroredHand}
        externalPromptRequest={tutorPromptRequest}
      />
    </div>
  );
}

export default App;
