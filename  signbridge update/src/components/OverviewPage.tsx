import React from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Bot,
  FlipHorizontal2,
  Hand,
  Sparkles,
  Target,
  Type,
} from 'lucide-react';
import { ASL_ALPHABET, SignCategory } from '../data/aslAlphabet';
import { MasteryStatus } from '../hooks/useLearningProgress';
import { PageRoute } from './PageHeaderBanner';
import { SignThumbnailCanvas } from './SignThumbnailCanvas';
import studioHeroPhoto from '../assets/images/studio_hero_signing_1797270033944.jpg';
import photoLetterA from '../assets/images/sign_example_a_1796923475357.jpg';
import photoLetterB from '../assets/images/sign_closeup_b_1797270033582.jpg';
import photoLetterC from '../assets/images/sign_closeup_c_1797270033105.jpg';
import photoLetterL from '../assets/images/sign_closeup_l_1797270032938.jpg';
import ilyPhoto from '../assets/images/sign_example_ily_1796923475237.jpg';

interface OverviewPageProps {
  stats: {
    total: number;
    masteredCount: number;
    practicedCount: number;
    notStartedCount: number;
    completionPercent: number;
  };
  mirroredHand: boolean;
  onToggleMirror: () => void;
  getLetterStatus: (letter: string) => MasteryStatus;
  onNavigate: (page: PageRoute) => void;
  onOpenLetterInStudio: (letter: string, category?: SignCategory) => void;
  onOpenTutor: () => void;
}

const HANDSHAPE_FAMILIES: Array<{
  category: SignCategory;
  title: string;
  letters: string;
  description: string;
  cardBg: string;
  accentBar: string;
  iconBg: string;
}> = [
  {
    category: 'Fist & Closed',
    title: 'Closed Fist Signs',
    letters: 'A · E · M · N · S · T',
    description: 'Master subtle thumb placements across compact closed-hand letters.',
    cardBg: 'bg-gradient-to-br from-indigo-50 via-white to-violet-50 border-indigo-200/80',
    accentBar: 'text-indigo-700',
    iconBg: 'bg-indigo-600 text-white',
  },
  {
    category: 'Open & Extended',
    title: 'Extended Finger Signs',
    letters: 'B · D · G · H · I · K · L · P · R · U · V · W · Y',
    description: 'Build speed and clean finger separation across upright and angled postures.',
    cardBg: 'bg-gradient-to-br from-sky-50 via-white to-blue-50 border-sky-200/80',
    accentBar: 'text-sky-700',
    iconBg: 'bg-sky-600 text-white',
  },
  {
    category: 'Pinch & Curved',
    title: 'Curved & Pinch Signs',
    letters: 'C · F · O · Q · X',
    description: 'Practice rounded profile curves, loops, and crisp hooked fingers.',
    cardBg: 'bg-gradient-to-br from-emerald-50 via-white to-teal-50 border-emerald-200/80',
    accentBar: 'text-emerald-700',
    iconBg: 'bg-emerald-600 text-white',
  },
  {
    category: 'Motion Sign',
    title: 'Dynamic Motion Signs',
    letters: 'J · Z',
    description: 'Follow glowing path trajectories in real time for moving ASL letters.',
    cardBg: 'bg-gradient-to-br from-amber-50 via-white to-orange-50 border-amber-200/80',
    accentBar: 'text-amber-700',
    iconBg: 'bg-amber-600 text-white',
  },
];

export const OverviewPage: React.FC<OverviewPageProps> = ({
  stats,
  mirroredHand,
  onToggleMirror,
  getLetterStatus,
  onNavigate,
  onOpenLetterInStudio,
  onOpenTutor,
}) => {
  const nextRecommended =
    ASL_ALPHABET.find((s) => getLetterStatus(s.letter) === 'not_started')?.letter ?? 'A';

  const previewLetters = ['A', 'B', 'C', 'F', 'L', 'V', 'Y', 'Z'];

  return (
    <div className="space-y-12">
      {/* Rich Full-Color Dark Obsidian Hero */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0B1220] via-[#162447] to-[#1D4ED8] text-white p-6 sm:p-10 shadow-md">
        {/* Decorative Studio Vector Arcs */}
        <svg
          aria-hidden="true"
          viewBox="0 0 800 400"
          className="pointer-events-none absolute -right-10 -top-10 w-[560px] h-auto opacity-20"
        >
          <circle cx="520" cy="180" r="190" fill="none" stroke="#38BDF8" strokeWidth="2" />
          <circle cx="520" cy="180" r="135" fill="none" stroke="#818CF8" strokeWidth="2" strokeDasharray="8 8" />
          <circle cx="520" cy="180" r="78" fill="#38BDF8" fillOpacity="0.2" />
        </svg>

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <div className="space-y-4">
              <p className="text-xs font-medium text-sky-300">
                SignBridge · Interactive A–Z Fingerspelling Platform
              </p>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-display font-bold tracking-tight text-white leading-[1.1] [text-wrap:balance]">
                Master every sign from A to Z with vibrant motion and clarity.
              </h1>
              <p className="text-base text-slate-200 leading-relaxed max-w-xl">
                Jump between dedicated studios: study 26 illuminated handshapes with video playback,
                spell custom words, test yourself in the assessment arena, or ask the SignBridge
                Tutor whenever you get stuck.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onOpenLetterInStudio(nextRecommended)}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-[#38BDF8] text-slate-950 hover:bg-sky-300 transition-colors whitespace-nowrap shrink-0"
              >
                <span>
                  {stats.masteredCount > 0
                    ? `Continue with Letter ${nextRecommended}`
                    : 'Open A–Z Sign Studio'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onOpenTutor}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg bg-white/12 border border-white/20 text-white hover:bg-white/20 transition-colors whitespace-nowrap shrink-0"
              >
                <Bot className="w-4 h-4 text-sky-300" />
                <span>Ask Sign Tutor</span>
              </button>

              <button
                type="button"
                onClick={onToggleMirror}
                aria-pressed={mirroredHand}
                className="inline-flex items-center gap-2 px-3.5 py-2.5 text-xs font-medium rounded-lg bg-slate-900/60 border border-white/15 text-slate-200 hover:bg-slate-900 transition-colors whitespace-nowrap shrink-0"
              >
                <FlipHorizontal2 className="w-3.5 h-3.5 text-sky-300" />
                <span>{mirroredHand ? 'Left-Handed' : 'Right-Handed'}</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[260px] sm:min-h-[340px] rounded-xl overflow-hidden border border-white/15 bg-slate-950">
              <img
                src={studioHeroPhoto}
                alt="Sign language instructor demonstrating clear fingerspelling in a modern studio"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-5">
                <p className="text-xs font-medium text-white">
                  26 interactive signs · Dual-hand mirror support · Live webcam practice · Static
                  GitHub Pages ready
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Colorful Destination Cards (Multi-Page Hub) */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div className="space-y-1">
            <h2 className="text-2xl font-display font-bold tracking-tight text-slate-900">
              Explore Learning Destinations
            </h2>
            <p className="text-sm text-slate-600">
              Each workspace has its own dedicated page, color theme, and interactive tools.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            type="button"
            onClick={() => onNavigate('learn')}
            className="group text-left rounded-xl p-5 bg-gradient-to-br from-[#1D4ED8] to-[#0284C7] text-white shadow-sm hover:-translate-y-0.5 transition-transform duration-150"
          >
            <div className="w-10 h-10 rounded-lg bg-white/15 flex items-center justify-center mb-4">
              <BookOpen className="w-5 h-5 text-white" />
            </div>
            <h3 className="text-base font-display font-bold">A–Z Sign Studio</h3>
            <p className="mt-1 text-xs text-sky-100 leading-relaxed">
              Motion videos, joint diagrams, side-by-side comparison pairs, and live camera mirror.
            </p>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-white">
              <span>Enter Studio</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('speller')}
            className="group text-left rounded-xl p-5 bg-gradient-to-br from-[#4338CA] to-[#7C3AED] text-white shadow-sm hover:-translate-y-0.5 transition-transform duration-150"
          >
            <div className="w-10 h-10 rounded-lg bg-white/15 flex items-center justify-center mb-4">
              <Type className="w-5 h-5 text-white" />
            </div>
            <h3 className="text-base font-display font-bold">Word Speller</h3>
            <p className="mt-1 text-xs text-violet-100 leading-relaxed">
              Type any name or word to watch fluid letter-to-letter fingerspelling transitions.
            </p>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-white">
              <span>Spell Words</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('quiz')}
            className="group text-left rounded-xl p-5 bg-gradient-to-br from-[#047857] to-[#0D9488] text-white shadow-sm hover:-translate-y-0.5 transition-transform duration-150"
          >
            <div className="w-10 h-10 rounded-lg bg-white/15 flex items-center justify-center mb-4">
              <Target className="w-5 h-5 text-white" />
            </div>
            <h3 className="text-base font-display font-bold">Practice Quiz</h3>
            <p className="mt-1 text-xs text-emerald-100 leading-relaxed">
              Test letter recognition and word reading speed with instant mastery grading.
            </p>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-white">
              <span>Start Quiz</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('progress')}
            className="group text-left rounded-xl p-5 bg-gradient-to-br from-[#1E293B] to-[#B45309] text-white shadow-sm hover:-translate-y-0.5 transition-transform duration-150"
          >
            <div className="w-10 h-10 rounded-lg bg-white/15 flex items-center justify-center mb-4">
              <Award className="w-5 h-5 text-white" />
            </div>
            <h3 className="text-base font-display font-bold">My Progress</h3>
            <p className="mt-1 text-xs text-amber-100 leading-relaxed">
              {stats.masteredCount} / {stats.total} letters mastered ({stats.completionPercent}%
              overall completion).
            </p>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-white">
              <span>View Tracker</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </span>
          </button>
        </div>
      </section>

      {/* Handshape Families Grid */}
      <section className="space-y-5">
        <div className="space-y-1">
          <h2 className="text-2xl font-display font-bold tracking-tight text-slate-900">
            Learn by Handshape Family
          </h2>
          <p className="text-sm text-slate-600">
            Grouping signs by finger mechanics makes similar letters much easier to remember.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {HANDSHAPE_FAMILIES.map((fam) => {
            const firstLetter = fam.letters.split(' ')[0];
            return (
              <button
                key={fam.category}
                type="button"
                onClick={() => onOpenLetterInStudio(firstLetter, fam.category)}
                className={`text-left border rounded-xl p-5 transition-transform duration-150 hover:-translate-y-0.5 ${fam.cardBg}`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`w-8 h-8 rounded-lg flex items-center justify-center ${fam.iconBg}`}
                      >
                        <Hand className="w-4 h-4" />
                      </span>
                      <span className={`text-xs font-semibold ${fam.accentBar}`}>
                        {fam.category}
                      </span>
                    </div>
                    <h3 className="text-lg font-display font-bold text-slate-900">{fam.title}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{fam.description}</p>
                    <p className="font-mono text-xs font-medium text-slate-700 pt-1">
                      {fam.letters}
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 shrink-0 mt-1" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Featured Interactive Handshapes + Macro Studio Gallery */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div className="space-y-1">
            <h2 className="text-2xl font-display font-bold tracking-tight text-slate-900">
              Featured Visual Handshapes & Photography
            </h2>
            <p className="text-sm text-slate-600">
              Click any sign card to launch its interactive motion demonstration in the studio.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('learn')}
            className="text-xs font-semibold text-[#1D4ED8] hover:underline self-start sm:self-auto"
          >
            Browse all 26 letters →
          </button>
        </div>

        {/* 8 Interactive Dark-Studio Letter Thumbnails */}
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-3">
          {previewLetters.map((char) => {
            const sign = ASL_ALPHABET.find((s) => s.letter === char)!;
            return (
              <button
                key={char}
                type="button"
                onClick={() => onOpenLetterInStudio(char)}
                className="group bg-white border border-slate-200 rounded-xl overflow-hidden hover:border-[#1D4ED8] transition-transform duration-150 hover:-translate-y-0.5 text-center"
              >
                <div className="aspect-square bg-[#0B1220]">
                  <SignThumbnailCanvas
                    pose={sign.pose}
                    letter={sign.letter}
                    mirrored={mirroredHand}
                  />
                </div>
                <div className="py-1.5 border-t border-slate-100 font-display font-bold text-sm text-slate-900 group-hover:text-[#1D4ED8]">
                  {char}
                </div>
              </button>
            );
          })}
        </div>

        {/* Macro Studio Photography Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 pt-2">
          {[
            { letter: 'A', title: 'Letter A · Side Thumb', img: photoLetterA },
            { letter: 'B', title: 'Letter B · Flat Palm', img: photoLetterB },
            { letter: 'C', title: 'Letter C · Open Arch', img: photoLetterC },
            { letter: 'L', title: 'Letter L · Right Angle', img: photoLetterL },
            { letter: 'Y', title: 'I-Love-You Compound', img: ilyPhoto },
          ].map((item) => (
            <button
              key={item.title}
              type="button"
              onClick={() => onOpenLetterInStudio(item.letter)}
              className="group text-left bg-slate-900 border border-slate-800 rounded-xl overflow-hidden hover:ring-2 hover:ring-[#38BDF8] transition-all"
            >
              <div className="relative aspect-[4/3] overflow-hidden">
                <img
                  src={item.img}
                  alt={item.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent p-3">
                  <p className="text-xs font-display font-semibold text-white">{item.title}</p>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* SignBridge Tutor Callout Banner */}
      <section className="rounded-2xl bg-gradient-to-r from-[#1E1B4B] via-[#312E81] to-[#1D4ED8] text-white p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-start gap-4 max-w-2xl">
          <div className="w-11 h-11 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5 text-sky-300" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-display font-bold">
              Stuck on two similar letters like M vs N or A vs S?
            </h3>
            <p className="text-sm text-indigo-100 leading-relaxed">
              Open the SignBridge Tutor anytime to ask questions, preview side-by-side diagrams, or
              get personalized practice tips.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenTutor}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-white text-slate-900 hover:bg-sky-100 transition-colors whitespace-nowrap shrink-0"
        >
          <Bot className="w-4 h-4 text-[#1D4ED8]" />
          <span>Chat with Sign Tutor</span>
        </button>
      </section>
    </div>
  );
};
