import React from 'react';
import { Country } from '../types';
import { getCorridorTheme, pickLang } from '../corridorTheme';

const Logo: React.FC<{ size?: 'sm' | 'md' | 'lg'; light?: boolean; country?: Country }> = ({
  size = 'md',
  light = false,
  country = 'Nigeria' as Country,
}) => {
  const theme = getCorridorTheme(country);

  const containerSizes = {
    sm: 'gap-2.5',
    md: 'gap-3.5',
    lg: 'gap-4',
  };

  const markSizes = {
    sm: 'w-9 h-9 rounded-xl',
    md: 'w-12 h-12 rounded-2xl',
    lg: 'w-16 h-16 rounded-2xl',
  };

  const textSizes = {
    sm: 'text-xl',
    md: 'text-2xl md:text-3xl',
    lg: 'text-4xl',
  };

  const subTextSizes = {
    sm: 'text-[10px]',
    md: 'text-[11px]',
    lg: 'text-xs',
  };

  return (
    <div className={`flex items-center ${containerSizes[size]} group cursor-pointer select-none`}>
      <div
        className={`${markSizes[size]} bg-gradient-to-br ${theme.logoMarkGradient} flex items-center justify-center shadow-md group-hover:-translate-y-0.5 transition-all duration-300 relative overflow-hidden ring-1 ${theme.logoRing} shrink-0`}
      >
        <div
          className="absolute inset-x-0 bottom-0 h-1"
          style={{ background: theme.topStripeGradient }}
          aria-hidden="true"
        />
        <svg
          width="56%"
          height="56%"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="relative z-10"
        >
          <path
            d="M4.5 5H19.5L4.5 19H19.5"
            stroke="#FFFFFF"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="19.5" cy="5" r="2.1" fill={theme.logoDotColor} />
        </svg>
      </div>

      <div className="flex flex-col">
        <span
          className={`${textSizes[size]} font-display font-bold tracking-tight leading-none flex items-baseline whitespace-nowrap ${
            light ? 'text-white' : 'text-slate-900'
          }`}
        >
          Zynctra
          <span
            className={`${
              light ? 'text-amber-300' : theme.logoProText
            } ml-1 font-sans font-extrabold text-[0.75em]`}
          >
            Pro
          </span>
        </span>
        <div className="flex items-center gap-2 mt-1">
          <span
            className={`${subTextSizes[size]} font-medium tracking-wide whitespace-nowrap ${
              light ? 'text-white/75' : 'text-slate-500'
            }`}
          >
            {pickLang(country, 'Pan-African Private Grid', 'Réseau Privé Panafricain')}
          </span>
          <span className="flex items-center gap-0.5 rounded-full overflow-hidden ring-1 ring-black/10" aria-hidden="true">
            <span className="w-2 h-1.5" style={{ backgroundColor: theme.flagColors[0] }} />
            <span className="w-2 h-1.5" style={{ backgroundColor: theme.flagColors[1] }} />
            <span className="w-2 h-1.5" style={{ backgroundColor: theme.flagColors[2] }} />
          </span>
        </div>
      </div>
    </div>
  );
};

export default Logo;
