import React, { useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Eye,
  PlayCircle,
  Video,
} from 'lucide-react';
import { ASL_ALPHABET, SignCategory, SignLetter } from '../data/aslAlphabet';
import { MasteryStatus } from '../hooks/useLearningProgress';
import { CameraMirrorPanel } from './CameraMirrorPanel';
import { HandVideoPlayer } from './HandVideoPlayer';
import { SignThumbnailCanvas } from './SignThumbnailCanvas';
import photoLetterA from '../assets/images/sign_example_a_1796923475357.jpg';
import photoOpenHand from '../assets/images/guide_hand_anatomy_1796923474763.jpg';

interface AlphabetStudioProps {
  selectedLetter: string;
  onSelectLetter: (letter: string) => void;
  getLetterStatus: (letter: string) => MasteryStatus;
  onSetLetterStatus: (letter: string, status: MasteryStatus) => void;
  mirroredHand: boolean;
  onPracticeWord: (word: string) => void;
}

type MediaTab = 'video' | 'image' | 'mirror';
type FilterMode = 'All' | SignCategory;

const CATEGORIES: FilterMode[] = [
  'All',
  'Fist & Closed',
  'Open & Extended',
  'Pinch & Curved',
  'Motion Sign',
];

export const AlphabetStudio: React.FC<AlphabetStudioProps> = ({
  selectedLetter,
  onSelectLetter,
  getLetterStatus,
  onSetLetterStatus,
  mirroredHand,
  onPracticeWord,
}) => {
  const [mediaTab, setMediaTab] = useState<MediaTab>('video');
  const [categoryFilter, setCategoryFilter] = useState<FilterMode>('All');
  const [showPhotoComparison, setShowPhotoComparison] = useState(true);

  const currentIndex = useMemo(
    () => Math.max(0, ASL_ALPHABET.findIndex((s) => s.letter === selectedLetter)),
    [selectedLetter]
  );

  const activeSign: SignLetter = ASL_ALPHABET[currentIndex] ?? ASL_ALPHABET[0];
  const currentStatus = getLetterStatus(activeSign.letter);

  const filteredAlphabet = useMemo(() => {
    if (categoryFilter === 'All') return ASL_ALPHABET;
    return ASL_ALPHABET.filter((item) => item.category === categoryFilter);
  }, [categoryFilter]);

  const handlePrev = () => {
    const prevIdx = (currentIndex - 1 + ASL_ALPHABET.length) % ASL_ALPHABET.length;
    onSelectLetter(ASL_ALPHABET[prevIdx].letter);
  };

  const handleNext = () => {
    const nextIdx = (currentIndex + 1) % ASL_ALPHABET.length;
    onSelectLetter(ASL_ALPHABET[nextIdx].letter);
  };

  // Real studio photograph match for showcase reference letters
  const realStudioPhoto =
    activeSign.letter === 'A'
      ? { src: photoLetterA, caption: 'Studio photo reference for Letter A' }
      : activeSign.letter === 'B'
      ? { src: photoOpenHand, caption: 'Open palm reference posture' }
      : null;

  return (
    <section id="learn-alphabet" className="space-y-10">
      {/* Section Header + Category Filter Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="space-y-1.5">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            A–Z Interactive Sign Studio
          </h2>
          <p className="text-sm sm:text-base text-slate-600 max-w-2xl">
            Study each letter with animated motion video, static anatomical diagrams, and
            self-paced mastery tracking.
          </p>
        </div>

        {/* Category Filter Tabs */}
        <div
          className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg self-start lg:self-auto"
          role="tablist"
          aria-label="Filter alphabet by handshape group"
        >
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={categoryFilter === cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                categoryFilter === cat
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Quick A-Z Letter Jump Bar */}
      <div className="grid grid-cols-7 sm:grid-cols-13 gap-1.5" aria-label="Alphabet quick selector">
        {ASL_ALPHABET.map((item) => {
          const status = getLetterStatus(item.letter);
          const isSelected = item.letter === activeSign.letter;
          const isDimmed = categoryFilter !== 'All' && item.category !== categoryFilter;

          return (
            <button
              key={item.letter}
              type="button"
              onClick={() => onSelectLetter(item.letter)}
              aria-current={isSelected ? 'true' : undefined}
              title={`Letter ${item.letter} — ${
                status === 'mastered'
                  ? 'Mastered'
                  : status === 'practiced'
                  ? 'Practiced'
                  : 'Not started'
              }`}
              className={`relative h-11 rounded-lg border text-sm font-display font-semibold transition-all flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] ${
                isSelected
                  ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white shadow-xs'
                  : status === 'mastered'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900 hover:border-emerald-300'
                  : status === 'practiced'
                  ? 'bg-blue-50/70 border-blue-200 text-blue-900 hover:border-blue-300'
                  : 'bg-white border-slate-200 text-slate-800 hover:border-slate-300 hover:bg-slate-50'
              } ${isDimmed && !isSelected ? 'opacity-35' : 'opacity-100'}`}
            >
              <span>{item.letter}</span>
              {status === 'mastered' && !isSelected && (
                <Check
                  className="w-3 h-3 text-emerald-700 absolute top-1 right-1"
                  aria-hidden="true"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Two-Zone Studio Workbench */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Zone (7 cols): Video Motion / Image Reference / Live Mirror */}
        <div className="lg:col-span-7 space-y-4">
          {/* Media Mode Switcher + Prev/Next */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              className="inline-flex items-center p-1 bg-slate-100 rounded-lg"
              role="tablist"
              aria-label="Sign learning media mode"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mediaTab === 'video'}
                onClick={() => setMediaTab('video')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  mediaTab === 'video'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Video className="w-3.5 h-3.5" />
                <span>Motion Video</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mediaTab === 'image'}
                onClick={() => setMediaTab('image')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  mediaTab === 'image'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Reference Image</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mediaTab === 'mirror'}
                onClick={() => setMediaTab('mirror')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  mediaTab === 'mirror'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <PlayCircle className="w-3.5 h-3.5" />
                <span>Practice Mirror</span>
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handlePrev}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Previous</span>
              </button>
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
              >
                <span>Next</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Active Stage */}
          {mediaTab === 'video' && (
            <HandVideoPlayer sign={activeSign} initialMirrored={mirroredHand} />
          )}

          {mediaTab === 'image' && (
            <div className="border border-slate-200 bg-white rounded-xl overflow-hidden">
              <div
                className={`grid grid-cols-1 ${
                  realStudioPhoto && showPhotoComparison ? 'sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-slate-200' : ''
                }`}
              >
                <div className="relative aspect-[4/3] bg-[#EFF4FA]">
                  <SignThumbnailCanvas
                    pose={activeSign.pose}
                    letter={activeSign.letter}
                    mirrored={mirroredHand}
                    showGuides={true}
                  />
                  <div className="absolute top-3 left-3 bg-white/90 px-2.5 py-1 rounded-md border border-slate-200 text-xs font-medium text-slate-700">
                    Anatomical Joint Diagram
                  </div>
                </div>

                {realStudioPhoto && showPhotoComparison && (
                  <div className="relative aspect-[4/3] bg-slate-100">
                    <img
                      src={realStudioPhoto.src}
                      alt={realStudioPhoto.caption}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-3 left-3 bg-white/90 px-2.5 py-1 rounded-md border border-slate-200 text-xs font-medium text-slate-700">
                      Studio Photography
                    </div>
                  </div>
                )}
              </div>

              <div className="border-t border-slate-200 px-4 py-3 flex items-center justify-between text-xs text-slate-600">
                <span>
                  Static reference image for Letter {activeSign.letter} · {activeSign.palmDirection}
                </span>
                {realStudioPhoto && (
                  <button
                    type="button"
                    onClick={() => setShowPhotoComparison((v) => !v)}
                    className="font-medium text-[#1D4ED8] hover:underline whitespace-nowrap shrink-0"
                  >
                    {showPhotoComparison ? 'Hide Photo' : 'Show Photo'}
                  </button>
                )}
              </div>
            </div>
          )}

          {mediaTab === 'mirror' && (
            <CameraMirrorPanel sign={activeSign} mirrored={mirroredHand} />
          )}
        </div>

        {/* Right Zone (5 cols): Lesson Guide & Progress Controls */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-6">
          {/* Letter Title & Unboxed Quiet Metadata */}
          <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-5">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span>{activeSign.category}</span>
                <span aria-hidden="true">·</span>
                <span>{activeSign.difficulty}</span>
                <span aria-hidden="true">·</span>
                <span>{activeSign.motionType}</span>
              </div>
              <h3 className="text-3xl font-bold tracking-tight text-slate-900">
                Letter {activeSign.letter}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">{activeSign.summary}</p>
            </div>

            <div className="w-20 h-20 rounded-lg border border-slate-200 bg-[#EFF4FA] shrink-0 overflow-hidden">
              <SignThumbnailCanvas
                pose={activeSign.pose}
                letter={activeSign.letter}
                mirrored={mirroredHand}
              />
            </div>
          </div>

          {/* Palm Direction & Step-by-Step Formation */}
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span className="font-medium text-slate-800">Hand Placement Steps</span>
              <span>{activeSign.palmDirection}</span>
            </div>
            <ol className="space-y-2.5 text-sm text-slate-700">
              {activeSign.steps.map((step, index) => (
                <li key={index} className="flex items-start gap-3">
                  <span className="font-mono tabular-nums text-xs font-semibold text-slate-500 pt-0.5 shrink-0">
                    0{index + 1}.
                  </span>
                  <span className="leading-relaxed">{step}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* Key Distinction Tip */}
          <div className="border-t border-slate-100 pt-4 space-y-1">
            <p className="text-xs font-semibold text-slate-900">Key Distinction Tip</p>
            <p className="text-sm text-slate-600 leading-relaxed">{activeSign.tip}</p>
          </div>

          {/* Practice Words */}
          <div className="border-t border-slate-100 pt-4 space-y-2">
            <p className="text-xs font-semibold text-slate-900">
              Watch Letter {activeSign.letter} in Words
            </p>
            <div className="flex flex-wrap gap-2">
              {activeSign.practiceWords.map((word) => (
                <button
                  key={word}
                  type="button"
                  onClick={() => onPracticeWord(word)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono font-medium rounded-md border border-slate-200 bg-slate-50 text-slate-800 hover:border-[#1D4ED8]/40 hover:text-[#1D4ED8] transition-colors"
                >
                  <PlayCircle className="w-3.5 h-3.5" />
                  <span>{word}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Progress Checking Controls */}
          <div className="border-t border-slate-200 pt-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-700">Your Progress Status</span>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-800">
                {currentStatus === 'mastered' ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span className="text-emerald-700">Mastered</span>
                  </>
                ) : currentStatus === 'practiced' ? (
                  <>
                    <Check className="w-4 h-4 text-[#1D4ED8]" />
                    <span className="text-[#1D4ED8]">Practiced</span>
                  </>
                ) : (
                  <>
                    <Circle className="w-3.5 h-3.5 text-slate-400" />
                    <span className="text-slate-500">Not Started</span>
                  </>
                )}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() =>
                  onSetLetterStatus(
                    activeSign.letter,
                    currentStatus === 'practiced' ? 'not_started' : 'practiced'
                  )
                }
                className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                  currentStatus === 'practiced'
                    ? 'bg-blue-50 border-[#1D4ED8]/40 text-[#1D4ED8]'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                {currentStatus === 'practiced' ? 'Practiced ✓' : 'Mark as Practiced'}
              </button>

              <button
                type="button"
                onClick={() =>
                  onSetLetterStatus(
                    activeSign.letter,
                    currentStatus === 'mastered' ? 'practiced' : 'mastered'
                  )
                }
                className={`px-3 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                  currentStatus === 'mastered'
                    ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                    : 'bg-slate-900 text-white hover:bg-[#1D4ED8]'
                }`}
              >
                {currentStatus === 'mastered' ? 'Mastered ✓' : 'Mark as Mastered'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Complete 26-Letter Visual Reference Sheet */}
      <div className="space-y-4 pt-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-lg font-semibold text-slate-900">
            Visual Reference Directory ({filteredAlphabet.length} signs)
          </h3>
          <p className="text-xs text-slate-500">
            Select any card to load its full motion video and step breakdown.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-7 gap-3">
          {filteredAlphabet.map((item) => {
            const status = getLetterStatus(item.letter);
            const isSelected = item.letter === activeSign.letter;

            return (
              <button
                key={item.letter}
                type="button"
                onClick={() => {
                  onSelectLetter(item.letter);
                  document
                    .getElementById('learn-alphabet')
                    ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                className={`group text-left bg-white border rounded-xl overflow-hidden transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] ${
                  isSelected
                    ? 'border-[#1D4ED8] ring-2 ring-[#1D4ED8]/20'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="aspect-square bg-[#EFF4FA] overflow-hidden">
                  <SignThumbnailCanvas
                    pose={item.pose}
                    letter={item.letter}
                    mirrored={mirroredHand}
                  />
                </div>
                <div className="p-2.5 flex items-center justify-between border-t border-slate-100">
                  <div className="min-w-0">
                    <span className="font-display font-bold text-base text-slate-900 block leading-none">
                      {item.letter}
                    </span>
                    <span className="text-[11px] text-slate-500 block mt-1 truncate">
                      {item.motionType === 'Dynamic Motion' ? 'Motion' : 'Static'}
                    </span>
                  </div>
                  <span className="shrink-0" title={status}>
                    {status === 'mastered' ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" aria-label="Mastered" />
                    ) : status === 'practiced' ? (
                      <Check className="w-4 h-4 text-[#1D4ED8]" aria-label="Practiced" />
                    ) : (
                      <Circle className="w-3.5 h-3.5 text-slate-300" aria-label="Not started" />
                    )}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
