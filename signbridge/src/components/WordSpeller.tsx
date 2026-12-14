import React, { useEffect, useMemo, useRef, useState } from 'react';
import { FlipHorizontal2, Pause, Play, RotateCcw } from 'lucide-react';
import { ASL_BY_LETTER, NEUTRAL_POSE } from '../data/aslAlphabet';
import { interpolatePose, renderSignHand } from '../utils/handRenderer';

import { PageHeaderBanner } from './PageHeaderBanner';

interface WordSpellerProps {
  word: string;
  onWordChange: (next: string) => void;
  mirroredHand: boolean;
}

const PRESET_WORDS = ['HELLO', 'BRIDGE', 'SIGN', 'LEARN', 'THANK', 'FRIEND'];

export const WordSpeller: React.FC<WordSpellerProps> = ({
  word,
  onWordChange,
  mirroredHand,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [inputValue, setInputValue] = useState(word);
  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState<0.5 | 1 | 1.5>(1);
  const [mirrored, setMirrored] = useState(mirroredHand);
  const [activeIndex, setActiveIndex] = useState(0);
  const [letterProgress, setLetterProgress] = useState(0);

  const letters = useMemo(() => {
    const cleaned = word
      .toUpperCase()
      .replace(/[^A-Z]/g, '')
      .slice(0, 14);
    return cleaned.length > 0 ? cleaned.split('') : ['S', 'I', 'G', 'N'];
  }, [word]);

  useEffect(() => {
    setInputValue(word);
    setActiveIndex(0);
    setLetterProgress(0);
    setIsPlaying(true);
  }, [word]);

  useEffect(() => {
    setMirrored(mirroredHand);
  }, [mirroredHand]);

  const idxRef = useRef(0);
  const progRef = useRef(0);
  const lastTimeRef = useRef<number | null>(null);

  useEffect(() => {
    idxRef.current = activeIndex;
    progRef.current = letterProgress;
  }, [activeIndex, letterProgress]);

  useEffect(() => {
    if (!isPlaying) {
      lastTimeRef.current = null;
      return;
    }

    const secPerLetter = 1.25 / speed;
    let raf = 0;

    const tick = (now: number) => {
      if (lastTimeRef.current === null) lastTimeRef.current = now;
      const dt = (now - lastTimeRef.current) / 1000;
      lastTimeRef.current = now;

      let nextProg = progRef.current + dt / secPerLetter;
      let nextIdx = idxRef.current;

      if (nextProg >= 1) {
        nextProg -= 1;
        nextIdx = (nextIdx + 1) % letters.length;
      }

      progRef.current = nextProg;
      idxRef.current = nextIdx;
      setLetterProgress(nextProg);
      setActiveIndex(nextIdx);

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isPlaying, speed, letters.length]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const cssW = rect.width || 480;
    const cssH = rect.height || 320;
    if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const currentChar = letters[activeIndex] ?? 'A';
    const prevChar = activeIndex > 0 ? letters[activeIndex - 1] : null;
    const currentSign = ASL_BY_LETTER[currentChar];
    const prevPose = prevChar ? ASL_BY_LETTER[prevChar]?.pose ?? NEUTRAL_POSE : NEUTRAL_POSE;

    let pose = currentSign.pose;
    if (currentSign.pose.motion === 'static-hold') {
      const morphT = Math.min(1, letterProgress / 0.36);
      pose = interpolatePose(prevPose, currentSign.pose, morphT);
    }

    ctx.save();
    ctx.scale(dpr, dpr);
    renderSignHand(ctx, cssW, cssH, pose, {
      progress: currentSign.pose.motion === 'static-hold' ? 1 : letterProgress,
      mirrored,
      staticOnly: currentSign.pose.motion === 'static-hold',
    });
    ctx.restore();
  }, [letters, activeIndex, letterProgress, mirrored]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = inputValue.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 14);
    if (cleaned.length > 0) {
      onWordChange(cleaned);
    }
  };

  return (
    <section id="word-speller" className="space-y-8">
      <PageHeaderBanner
        variant="speller"
        metricLabel="Fingerspelling Theater"
        metricValue={`Active Word: ${letters.join('')}`}
        title="Spell any word with smooth letter-to-letter transitions."
        subtitle="Enter a name or word up to 14 letters and inspect every handshape transition at your own pace."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Video Sequence Player */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col shadow-xs">
          <div className="relative flex-1 min-h-[320px] bg-[#0B1220]">
            <canvas
              ref={canvasRef}
              aria-label={`Animated fingerspelling sequence for ${letters.join('')}`}
              className="block w-full h-full cursor-pointer"
              onClick={() => setIsPlaying((p) => !p)}
            />
            <div className="pointer-events-none absolute top-3.5 left-4 bg-slate-900/80 backdrop-blur-md px-3 py-1.5 rounded-md border border-white/10 text-xs font-medium text-slate-200 flex items-center gap-2">
              <span>Signing Letter</span>
              <span className="font-mono font-bold text-sm text-[#38BDF8]">
                {letters[activeIndex]}
              </span>
              <span aria-hidden="true" className="text-slate-500">·</span>
              <span className="font-mono tabular-nums text-slate-300">
                {activeIndex + 1} / {letters.length}
              </span>
            </div>
          </div>

          {/* Letter Sequence Strip */}
          <div className="border-t border-slate-200 px-4 py-3 flex flex-wrap items-center justify-between gap-3 bg-white">
            <div className="flex flex-wrap items-center gap-1.5">
              {letters.map((char, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={`${char}-${idx}`}
                    type="button"
                    onClick={() => {
                      setIsPlaying(false);
                      setActiveIndex(idx);
                      setLetterProgress(0.8);
                    }}
                    className={`w-9 h-9 rounded-md font-mono font-semibold text-sm border transition-colors ${
                      isActive
                        ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    {char}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-slate-900 text-white hover:bg-[#1D4ED8] transition-colors whitespace-nowrap shrink-0"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isPlaying ? 'Pause' : 'Play'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveIndex(0);
                  setLetterProgress(0);
                  setIsPlaying(true);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restart</span>
              </button>

              <div className="flex items-center p-0.5 bg-slate-100 rounded-md">
                {([0.5, 1, 1.5] as const).map((rate) => (
                  <button
                    key={rate}
                    type="button"
                    onClick={() => setSpeed(rate)}
                    className={`px-2 py-1 text-xs font-mono tabular-nums rounded transition-colors ${
                      speed === rate ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                    }`}
                  >
                    {rate}x
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setMirrored((m) => !m)}
                aria-pressed={mirrored}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors ${
                  mirrored
                    ? 'border-[#1D4ED8]/30 bg-[#1D4ED8]/8 text-[#1D4ED8]'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <FlipHorizontal2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Custom Word Builder Panel */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between space-y-6">
          <div className="space-y-5">
            <div className="space-y-1">
              <h3 className="text-lg font-semibold text-slate-900">Spell Any Word</h3>
              <p className="text-sm text-slate-600">
                Enter up to 14 letters (A–Z). Watch how natural fingerspelling flows from one
                handshape into the next.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="flex gap-2">
              <label htmlFor="custom-word-input" className="sr-only">
                Word to fingerspell
              </label>
              <input
                id="custom-word-input"
                type="text"
                maxLength={14}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value.toUpperCase())}
                placeholder="Type a word (e.g. HELLO)"
                className="flex-1 min-w-0 px-3.5 py-2.5 text-sm font-mono uppercase tracking-wider rounded-lg border border-slate-200 bg-slate-50 text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/25 focus:border-[#1D4ED8]"
              />
              <button
                type="submit"
                className="px-4 py-2.5 text-sm font-medium rounded-lg bg-[#1D4ED8] text-white hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0"
              >
                Play Word
              </button>
            </form>

            <div className="space-y-2.5 pt-2">
              <p className="text-xs font-medium text-slate-700">Quick Starter Words</p>
              <div className="flex flex-wrap gap-2">
                {PRESET_WORDS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => onWordChange(preset)}
                    className={`px-3 py-1.5 text-xs font-mono font-medium rounded-md border transition-colors ${
                      letters.join('') === preset
                        ? 'bg-slate-900 border-slate-900 text-white'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4 text-xs text-slate-500 leading-relaxed">
            Tip: Click any letter box beneath the video player to pause and inspect that specific
            transition frame, or adjust speed to 0.5x for slow-motion study.
          </div>
        </div>
      </div>
    </section>
  );
};
