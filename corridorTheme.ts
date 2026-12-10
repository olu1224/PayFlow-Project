import React from 'react';
import { Country } from './types';

export interface CorridorTheme {
  country: Country;
  code: string;
  currency: string;
  symbol: string;
  flag: string;
  deskName: { en: string; fr: string };
  corridorName: { en: string; fr: string };
  topStripeGradient: string;
  ambientGlow: string;
  heroGradient: string;
  heroBorder: string;
  heroShadow: string;
  heroGlowPrimary: string;
  heroGlowSecondary: string;
  heroLabelText: string;
  heroMetaText: string;
  heroCta: string;
  primaryBg: string;
  primaryHover: string;
  primaryText: string;
  softBg: string;
  softBorder: string;
  softHover: string;
  ringFocus: string;
  activePill: string;
  activeMorePill: string;
  conciergeBtn: string;
  conciergeIconStroke: string;
  floatingAiBtn: string;
  logoMarkGradient: string;
  logoRing: string;
  logoDotColor: string;
  logoProText: string;
  qrAccent: string;
  progressGradient: string;
  switcherActive: string;
  switcherSubtext: string;
  flagColors: [string, string, string];
  starColor?: string;
}

export const CORRIDOR_THEMES: Record<Country, CorridorTheme> = {
  Nigeria: {
    country: 'Nigeria',
    code: 'NG',
    currency: 'NGN',
    symbol: '₦',
    flag: '🇳🇬',
    deskName: { en: 'Lagos Desk', fr: 'Bureau de Lagos' },
    corridorName: { en: 'Nigeria', fr: 'Nigeria' },
    topStripeGradient: 'linear-gradient(90deg, #008751 0%, #008751 33.33%, #FFFFFF 33.33%, #FFFFFF 66.66%, #008751 66.66%, #008751 100%)',
    ambientGlow: 'from-[#008751]/14 via-white/70 to-transparent',
    heroGradient: 'from-[#004D2E] via-[#007043] to-[#022B1B]',
    heroBorder: 'border-[#00A865]/40',
    heroShadow: 'shadow-[0_24px_60px_-20px_rgba(0,112,67,0.55)]',
    heroGlowPrimary: 'bg-white/15',
    heroGlowSecondary: 'bg-[#00C476]/20',
    heroLabelText: 'text-emerald-200',
    heroMetaText: 'text-emerald-100/85',
    heroCta: 'bg-white hover:bg-emerald-50 text-[#005935] shadow-lg shadow-black/20',
    primaryBg: 'bg-[#008751]',
    primaryHover: 'hover:bg-[#006B40]',
    primaryText: 'text-[#007A48]',
    softBg: 'bg-[#ECFDF5]',
    softBorder: 'border-[#A7F3D0]',
    softHover: 'hover:bg-[#D1FAE5]',
    ringFocus: 'focus:border-[#008751]',
    activePill: 'bg-[#008751] text-white shadow-md shadow-[#008751]/25',
    activeMorePill: 'bg-[#006B40] text-white shadow-md shadow-[#006B40]/25',
    conciergeBtn: 'bg-gradient-to-r from-[#007A48] to-[#005935] text-white hover:from-[#00663C] hover:to-[#00462A]',
    conciergeIconStroke: '#FFFFFF',
    floatingAiBtn: 'bg-gradient-to-r from-[#005935] via-[#008751] to-[#006B40] shadow-[0_18px_40px_-10px_rgba(0,135,81,0.55)]',
    logoMarkGradient: 'from-[#008751] via-[#006B40] to-[#00472A]',
    logoRing: 'ring-white/50',
    logoDotColor: '#FFFFFF',
    logoProText: 'text-[#008751]',
    qrAccent: '#008751',
    progressGradient: 'from-[#008751] via-[#10B981] to-[#047857]',
    switcherActive: 'bg-[#008751] text-white shadow-sm',
    switcherSubtext: 'text-emerald-100',
    flagColors: ['#008751', '#FFFFFF', '#008751'],
  },
  Ghana: {
    country: 'Ghana',
    code: 'GH',
    currency: 'GHS',
    symbol: 'GH₵',
    flag: '🇬🇭',
    deskName: { en: 'Accra Desk', fr: 'Bureau d’Accra' },
    corridorName: { en: 'Ghana', fr: 'Ghana' },
    topStripeGradient: 'linear-gradient(90deg, #CE1126 0%, #CE1126 33.33%, #FCD116 33.33%, #FCD116 66.66%, #006B3F 66.66%, #006B3F 100%)',
    ambientGlow: 'from-[#CE1126]/12 via-[#FCD116]/14 to-transparent',
    heroGradient: 'from-[#5A0812] via-[#1A1614] to-[#053B24]',
    heroBorder: 'border-[#FCD116]/40',
    heroShadow: 'shadow-[0_24px_60px_-20px_rgba(153,16,32,0.45)]',
    heroGlowPrimary: 'bg-[#FCD116]/20',
    heroGlowSecondary: 'bg-[#006B3F]/25',
    heroLabelText: 'text-[#FCD116]',
    heroMetaText: 'text-amber-100/85',
    heroCta: 'bg-[#FCD116] hover:bg-[#FDE047] text-slate-950 shadow-lg shadow-black/25',
    primaryBg: 'bg-[#B91C1C]',
    primaryHover: 'hover:bg-[#991B1B]',
    primaryText: 'text-[#B91C1C]',
    softBg: 'bg-[#FEF9E7]',
    softBorder: 'border-[#FCD116]/70',
    softHover: 'hover:bg-[#FEF3C7]',
    ringFocus: 'focus:border-[#CE1126]',
    activePill: 'bg-[#CE1126] text-white shadow-md shadow-[#CE1126]/25',
    activeMorePill: 'bg-[#006B3F] text-[#FCD116] shadow-md shadow-[#006B3F]/25',
    conciergeBtn: 'bg-gradient-to-r from-[#B91C1C] via-[#991B1B] to-[#006B3F] text-white hover:from-[#991B1B] hover:to-[#005230]',
    conciergeIconStroke: '#FCD116',
    floatingAiBtn: 'bg-gradient-to-r from-[#991B1B] via-[#B45309] to-[#006B3F] shadow-[0_18px_40px_-10px_rgba(206,17,38,0.45)]',
    logoMarkGradient: 'from-[#CE1126] via-[#1A1614] to-[#006B3F]',
    logoRing: 'ring-[#FCD116]/60',
    logoDotColor: '#FCD116',
    logoProText: 'text-[#CE1126]',
    qrAccent: '#CE1126',
    progressGradient: 'from-[#CE1126] via-[#FCD116] to-[#006B3F]',
    switcherActive: 'bg-gradient-to-r from-[#B91C1C] to-[#006B3F] text-white shadow-sm',
    switcherSubtext: 'text-amber-200',
    flagColors: ['#CE1126', '#FCD116', '#006B3F'],
    starColor: '#111827',
  },
  Senegal: {
    country: 'Senegal',
    code: 'SN',
    currency: 'XOF',
    symbol: 'CFA',
    flag: '🇸🇳',
    deskName: { en: 'Dakar Desk', fr: 'Bureau de Dakar' },
    corridorName: { en: 'Senegal', fr: 'Sénégal' },
    topStripeGradient: 'linear-gradient(90deg, #00853F 0%, #00853F 33.33%, #FDEF42 33.33%, #FDEF42 66.66%, #E31B23 66.66%, #E31B23 100%)',
    ambientGlow: 'from-[#00853F]/14 via-[#FDEF42]/16 to-transparent',
    heroGradient: 'from-[#004D24] via-[#18291A] to-[#6B0E14]',
    heroBorder: 'border-[#FDEF42]/40',
    heroShadow: 'shadow-[0_24px_60px_-20px_rgba(0,133,63,0.48)]',
    heroGlowPrimary: 'bg-[#FDEF42]/18',
    heroGlowSecondary: 'bg-[#E31B23]/22',
    heroLabelText: 'text-[#FDEF42]',
    heroMetaText: 'text-emerald-100/85',
    heroCta: 'bg-[#FDEF42] hover:bg-[#FEF08A] text-slate-950 shadow-lg shadow-black/25',
    primaryBg: 'bg-[#00853F]',
    primaryHover: 'hover:bg-[#006931]',
    primaryText: 'text-[#00853F]',
    softBg: 'bg-[#F0FDF4]',
    softBorder: 'border-[#FDE047]/80',
    softHover: 'hover:bg-[#DCFCE7]',
    ringFocus: 'focus:border-[#00853F]',
    activePill: 'bg-[#00853F] text-white shadow-md shadow-[#00853F]/25',
    activeMorePill: 'bg-[#C8161D] text-white shadow-md shadow-[#C8161D]/25',
    conciergeBtn: 'bg-gradient-to-r from-[#00853F] via-[#046A34] to-[#C8161D] text-white hover:from-[#006931] hover:to-[#A61117]',
    conciergeIconStroke: '#FDEF42',
    floatingAiBtn: 'bg-gradient-to-r from-[#00853F] via-[#B48A04] to-[#C8161D] shadow-[0_18px_40px_-10px_rgba(0,133,63,0.48)]',
    logoMarkGradient: 'from-[#00853F] via-[#1B2B1E] to-[#C8161D]',
    logoRing: 'ring-[#FDEF42]/60',
    logoDotColor: '#FDEF42',
    logoProText: 'text-[#00853F]',
    qrAccent: '#00853F',
    progressGradient: 'from-[#00853F] via-[#EAB308] to-[#E31B23]',
    switcherActive: 'bg-gradient-to-r from-[#00853F] to-[#C8161D] text-white shadow-sm',
    switcherSubtext: 'text-yellow-200',
    flagColors: ['#00853F', '#FDEF42', '#E31B23'],
    starColor: '#00853F',
  },
};

export const getCorridorTheme = (country: Country): CorridorTheme => {
  return CORRIDOR_THEMES[country] || CORRIDOR_THEMES.Nigeria;
};

export const isFrench = (country: Country): boolean => country === 'Senegal';

export const pickLang = (country: Country, en: string, fr: string): string => {
  return country === 'Senegal' ? fr : en;
};

export const CorridorFlag: React.FC<{ country: Country; className?: string }> = ({
  country,
  className = 'w-6 h-4 rounded-[4px] shrink-0 shadow-xs ring-1 ring-black/10',
}) => {
  if (country === 'Nigeria') {
    return React.createElement(
      'svg',
      { viewBox: '0 0 36 24', className, 'aria-label': 'Nigeria Flag' },
      React.createElement('rect', { width: '12', height: '24', x: '0', fill: '#008751' }),
      React.createElement('rect', { width: '12', height: '24', x: '12', fill: '#FFFFFF' }),
      React.createElement('rect', { width: '12', height: '24', x: '24', fill: '#008751' })
    );
  }
  if (country === 'Ghana') {
    return React.createElement(
      'svg',
      { viewBox: '0 0 36 24', className, 'aria-label': 'Ghana Flag' },
      React.createElement('rect', { width: '36', height: '8', y: '0', fill: '#CE1126' }),
      React.createElement('rect', { width: '36', height: '8', y: '8', fill: '#FCD116' }),
      React.createElement('rect', { width: '36', height: '8', y: '16', fill: '#006B3F' }),
      React.createElement('polygon', {
        points: '18,8.5 19.1,11.4 22.1,11.4 19.7,13.2 20.6,16.1 18,14.3 15.4,16.1 16.3,13.2 13.9,11.4 16.9,11.4',
        fill: '#111827',
      })
    );
  }
  return React.createElement(
    'svg',
    { viewBox: '0 0 36 24', className, 'aria-label': 'Drapeau du Sénégal' },
    React.createElement('rect', { width: '12', height: '24', x: '0', fill: '#00853F' }),
    React.createElement('rect', { width: '12', height: '24', x: '12', fill: '#FDEF42' }),
    React.createElement('rect', { width: '12', height: '24', x: '24', fill: '#E31B23' }),
    React.createElement('polygon', {
      points: '18,7.4 19.2,10.7 22.7,10.7 19.9,12.8 20.9,16.1 18,14.1 15.1,16.1 16.1,12.8 13.3,10.7 16.8,10.7',
      fill: '#00853F',
    })
  );
};
