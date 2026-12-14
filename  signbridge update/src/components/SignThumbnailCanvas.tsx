import React, { useEffect, useRef } from 'react';
import { HandPose } from '../data/aslAlphabet';
import { renderSignHand } from '../utils/handRenderer';

interface SignThumbnailCanvasProps {
  pose: HandPose;
  letter: string;
  mirrored?: boolean;
  showGuides?: boolean;
  stageTheme?: 'studio-dark' | 'clean-light';
  className?: string;
}

export const SignThumbnailCanvas: React.FC<SignThumbnailCanvasProps> = ({
  pose,
  letter,
  mirrored = false,
  showGuides = false,
  stageTheme = 'studio-dark',
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const cssW = rect.width || 240;
    const cssH = rect.height || 240;

    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.save();
    ctx.scale(dpr, dpr);
    renderSignHand(ctx, cssW, cssH, pose, {
      progress: 1,
      mirrored,
      showGuides,
      staticOnly: true,
      stageTheme,
    });
    ctx.restore();
  }, [pose, mirrored, showGuides, stageTheme]);

  return (
    <canvas
      ref={canvasRef}
      aria-label={`Reference illustration for ASL letter ${letter}`}
      className={`block w-full h-full ${className}`}
    />
  );
};
