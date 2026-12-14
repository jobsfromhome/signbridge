import React, { useEffect, useRef, useState } from 'react';
import {
  FlipHorizontal2,
  Layers,
  Pause,
  Play,
  Repeat,
  RotateCcw,
} from 'lucide-react';
import { SignLetter } from '../data/aslAlphabet';
import { renderSignHand } from '../utils/handRenderer';

interface HandVideoPlayerProps {
  sign: SignLetter;
  compact?: boolean;
  initialMirrored?: boolean;
}

const CLIP_DURATION_SEC = 2.6;

export const HandVideoPlayer: React.FC<HandVideoPlayerProps> = ({
  sign,
  compact = false,
  initialMirrored = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(0);
  const [speed, setSpeed] = useState<0.5 | 1 | 1.5>(1);
  const [loop, setLoop] = useState(true);
  const [mirrored, setMirrored] = useState(initialMirrored);
  const [showGuides, setShowGuides] = useState(false);

  const progressRef = useRef(0);
  const lastTimeRef = useRef<number | null>(null);

  // Reset playback cleanly whenever the selected sign changes
  useEffect(() => {
    progressRef.current = 0;
    setProgress(0);
    lastTimeRef.current = null;
    setIsPlaying(true);
  }, [sign.letter]);

  useEffect(() => {
    setMirrored(initialMirrored);
  }, [initialMirrored]);

  // Animation loop
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced && isPlaying) {
      progressRef.current = 1;
      setProgress(1);
      setIsPlaying(false);
      return;
    }

    if (!isPlaying) {
      lastTimeRef.current = null;
      return;
    }

    let frameId = 0;

    const tick = (now: number) => {
      if (lastTimeRef.current === null) {
        lastTimeRef.current = now;
      }
      const dtSec = (now - lastTimeRef.current) / 1000;
      lastTimeRef.current = now;

      let next = progressRef.current + (dtSec * speed) / CLIP_DURATION_SEC;
      if (next >= 1) {
        if (loop) {
          next = next % 1;
        } else {
          next = 1;
          progressRef.current = 1;
          setProgress(1);
          setIsPlaying(false);
          return;
        }
      }

      progressRef.current = next;
      setProgress(next);
      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [isPlaying, speed, loop]);

  // Render current frame to canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const cssW = rect.width || 480;
    const cssH = rect.height || 360;

    if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.save();
    ctx.scale(dpr, dpr);
    renderSignHand(ctx, cssW, cssH, sign.pose, {
      progress,
      mirrored,
      showGuides,
      staticOnly: false,
    });
    ctx.restore();
  }, [sign.pose, progress, mirrored, showGuides]);

  const handleScrub = (val: number) => {
    progressRef.current = val;
    setProgress(val);
  };

  const handleReplay = () => {
    progressRef.current = 0;
    setProgress(0);
    lastTimeRef.current = null;
    setIsPlaying(true);
  };

  const phaseLabel =
    sign.pose.motion === 'static-hold'
      ? progress < 0.14
        ? 'Rest Pose'
        : progress < 0.44
        ? 'Forming Handshape'
        : 'Steady Hold'
      : progress < 0.25
      ? 'Starting Pose'
      : progress < 0.85
      ? 'Motion Trajectory'
      : 'Finish Hold';

  const currentSec = (progress * CLIP_DURATION_SEC).toFixed(1);
  const totalSec = CLIP_DURATION_SEC.toFixed(1);

  return (
    <div className="flex flex-col border border-slate-200 bg-white rounded-xl overflow-hidden shadow-xs">
      {/* Studio Video Stage */}
      <div className={`relative w-full bg-[#0B1220] ${compact ? 'aspect-[4/3]' : 'aspect-[4/3] sm:aspect-[16/10]'}`}>
        <canvas
          ref={canvasRef}
          aria-label={`Animated motion demonstration video for ASL letter ${sign.letter}`}
          className="block w-full h-full cursor-pointer"
          onClick={() => setIsPlaying((p) => !p)}
        />

        {/* Subtle Top-Left Phase Readout */}
        <div className="pointer-events-none absolute top-3.5 left-4 flex items-center gap-2 text-xs font-medium text-slate-200 bg-slate-900/75 backdrop-blur-md px-3 py-1.5 rounded-md border border-white/10">
          <span className="font-mono tabular-nums text-white">{phaseLabel}</span>
          <span aria-hidden="true" className="text-slate-500">·</span>
          <span className="text-slate-300">{mirrored ? 'Left Hand' : 'Right Hand'}</span>
        </div>

        {/* Center Play overlay when paused */}
        {!isPlaying && (
          <button
            type="button"
            onClick={() => {
              if (progress >= 0.99) handleReplay();
              else setIsPlaying(true);
            }}
            aria-label="Play sign demonstration"
            className="absolute inset-0 m-auto flex h-14 w-14 items-center justify-center rounded-full bg-white/95 text-slate-900 shadow-lg hover:bg-[#38BDF8] hover:text-slate-950 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38BDF8]"
          >
            <Play className="h-6 w-6 translate-x-0.5" />
          </button>
        )}
      </div>

      {/* Video Transport Bar */}
      <div className="border-t border-slate-200 bg-white px-4 py-3 space-y-2.5">
        {/* Scrubber Row */}
        <div className="flex items-center gap-3">
          <label htmlFor={`scrubber-${sign.letter}`} className="sr-only">
            Video timeline scrubber for letter {sign.letter}
          </label>
          <input
            id={`scrubber-${sign.letter}`}
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={progress}
            onChange={(e) => {
              setIsPlaying(false);
              handleScrub(parseFloat(e.target.value));
            }}
            className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#1D4ED8]"
          />
          <span className="font-mono tabular-nums text-xs text-slate-500 whitespace-nowrap shrink-0">
            {currentSec}s / {totalSec}s
          </span>
        </div>

        {/* Controls Row */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                if (!isPlaying && progress >= 0.99) handleReplay();
                else setIsPlaying((p) => !p);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-slate-900 text-white hover:bg-[#1D4ED8] transition-colors whitespace-nowrap shrink-0"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isPlaying ? 'Pause' : 'Play'}</span>
            </button>

            <button
              type="button"
              onClick={handleReplay}
              title="Replay from rest pose"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Replay</span>
            </button>

            <button
              type="button"
              onClick={() => setLoop((l) => !l)}
              aria-pressed={loop}
              title="Toggle loop playback"
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                loop
                  ? 'border-[#1D4ED8]/30 bg-[#1D4ED8]/8 text-[#1D4ED8]'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Repeat className="w-3.5 h-3.5" />
              <span>Loop</span>
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            {/* Speed Segmented Buttons */}
            <div className="flex items-center p-0.5 bg-slate-100 rounded-md" role="group" aria-label="Playback speed">
              {([0.5, 1, 1.5] as const).map((rate) => (
                <button
                  key={rate}
                  type="button"
                  onClick={() => setSpeed(rate)}
                  className={`px-2 py-1 text-xs font-mono tabular-nums rounded transition-colors whitespace-nowrap shrink-0 ${
                    speed === rate
                      ? 'bg-white text-slate-900 shadow-xs font-medium'
                      : 'text-slate-600 hover:text-slate-900'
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
              title="Mirror left/right hand"
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                mirrored
                  ? 'border-[#1D4ED8]/30 bg-[#1D4ED8]/8 text-[#1D4ED8]'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <FlipHorizontal2 className="w-3.5 h-3.5" />
              <span>Mirror</span>
            </button>

            <button
              type="button"
              onClick={() => setShowGuides((g) => !g)}
              aria-pressed={showGuides}
              title="Show anatomical joint lines"
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                showGuides
                  ? 'border-[#1D4ED8]/30 bg-[#1D4ED8]/8 text-[#1D4ED8]'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Guides</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
