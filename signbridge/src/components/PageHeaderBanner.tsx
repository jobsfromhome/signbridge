import React from 'react';

export type PageRoute = 'overview' | 'learn' | 'speller' | 'quiz' | 'progress';

interface PageHeaderBannerProps {
  variant: Exclude<PageRoute, 'overview'>;
  title: string;
  subtitle: string;
  metricLabel: string;
  metricValue: string;
  rightSlot?: React.ReactNode;
}

const BANNER_THEMES: Record<
  Exclude<PageRoute, 'overview'>,
  {
    bg: string;
    accentText: string;
    badgeBg: string;
    glowA: string;
    glowB: string;
  }
> = {
  learn: {
    bg: 'bg-gradient-to-br from-[#0F2557] via-[#1D4ED8] to-[#0284C7]',
    accentText: 'text-sky-200',
    badgeBg: 'bg-white/15 border-white/20 text-white',
    glowA: '#38BDF8',
    glowB: '#60A5FA',
  },
  speller: {
    bg: 'bg-gradient-to-br from-[#1E1B4B] via-[#4338CA] to-[#7C3AED]',
    accentText: 'text-violet-200',
    badgeBg: 'bg-white/15 border-white/20 text-white',
    glowA: '#A78BFA',
    glowB: '#F472B6',
  },
  quiz: {
    bg: 'bg-gradient-to-br from-[#064E3B] via-[#047857] to-[#0D9488]',
    accentText: 'text-emerald-200',
    badgeBg: 'bg-white/15 border-white/20 text-white',
    glowA: '#34D399',
    glowB: '#2DD4BF',
  },
  progress: {
    bg: 'bg-gradient-to-br from-[#1E293B] via-[#0F172A] to-[#92400E]',
    accentText: 'text-amber-200',
    badgeBg: 'bg-white/15 border-white/20 text-white',
    glowA: '#FBBF24',
    glowB: '#FB923C',
  },
};

export const PageHeaderBanner: React.FC<PageHeaderBannerProps> = ({
  variant,
  title,
  subtitle,
  metricLabel,
  metricValue,
  rightSlot,
}) => {
  const theme = BANNER_THEMES[variant];

  return (
    <div
      className={`relative overflow-hidden rounded-2xl ${theme.bg} text-white p-6 sm:p-8 shadow-sm`}
    >
      {/* Decorative Custom Geometric Vector Graphics per Page */}
      <svg
        aria-hidden="true"
        viewBox="0 0 600 220"
        className="pointer-events-none absolute right-0 top-0 h-full w-auto opacity-30"
      >
        <defs>
          <linearGradient id={`grad-${variant}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={theme.glowA} stopOpacity="0.9" />
            <stop offset="100%" stopColor={theme.glowB} stopOpacity="0.1" />
          </linearGradient>
        </defs>

        {variant === 'learn' && (
          <g fill="none" stroke={`url(#grad-${variant})`} strokeWidth="2.5">
            <circle cx="460" cy="110" r="88" />
            <circle cx="460" cy="110" r="56" strokeDasharray="6 6" />
            <path d="M320 180 Q 420 20 560 95" strokeWidth="3" />
            <path d="M350 200 Q 450 55 585 130" />
            <circle cx="460" cy="110" r="14" fill={theme.glowA} fillOpacity="0.45" />
          </g>
        )}

        {variant === 'speller' && (
          <g fill="none" stroke={`url(#grad-${variant})`} strokeWidth="2.5">
            <path d="M290 150 C 350 40, 420 190, 480 75 C 520 15, 560 120, 595 65" strokeWidth="3" />
            <path d="M310 180 C 370 70, 440 210, 500 95 C 540 35, 570 140, 600 90" />
            <rect x="420" y="34" width="44" height="44" rx="10" />
            <rect x="480" y="64" width="44" height="44" rx="10" />
            <rect x="536" y="38" width="44" height="44" rx="10" />
          </g>
        )}

        {variant === 'quiz' && (
          <g fill="none" stroke={`url(#grad-${variant})`} strokeWidth="2.5">
            <polygon points="470,22 555,70 555,160 470,208 385,160 385,70" />
            <polygon points="470,52 528,85 528,145 470,178 412,145 412,85" />
            <path d="M446 115 L 464 133 L 502 93" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        )}

        {variant === 'progress' && (
          <g fill="none" stroke={`url(#grad-${variant})`} strokeWidth="2.5">
            <rect x="380" y="130" width="24" height="65" rx="6" fill={theme.glowA} fillOpacity="0.25" />
            <rect x="420" y="96" width="24" height="99" rx="6" fill={theme.glowA} fillOpacity="0.35" />
            <rect x="460" y="68" width="24" height="127" rx="6" fill={theme.glowA} fillOpacity="0.45" />
            <rect x="500" y="36" width="24" height="159" rx="6" fill={theme.glowA} fillOpacity="0.65" />
            <path d="M375 110 L 432 76 L 472 52 L 525 22" strokeWidth="3" />
          </g>
        )}
      </svg>

      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className={`flex items-center gap-2 text-xs font-medium ${theme.accentText}`}>
            <span>{metricLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums text-white">{metricValue}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-display font-bold tracking-tight text-white [text-wrap:balance]">
            {title}
          </h1>
          <p className="text-sm sm:text-base text-white/85 leading-relaxed">{subtitle}</p>
        </div>

        {rightSlot && <div className="shrink-0">{rightSlot}</div>}
      </div>
    </div>
  );
};
