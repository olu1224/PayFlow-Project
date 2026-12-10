import React, { useState, useRef, useEffect } from 'react';
import { User, Country } from '../types';
import Logo from './Logo';
import QrMatrix from './QrMatrix';
import { CORRIDOR_THEMES, CorridorFlag, getCorridorTheme, pickLang } from '../corridorTheme';

interface TopBarProps {
  user: User;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenNotifications: () => void;
  onOpenSettings: () => void;
  onUpdateCountry: (c: Country) => void;
  onOpenConcierge?: () => void;
  onNotify?: (msg: string, tone?: 'success' | 'info' | 'warning') => void;
}

const TopBar: React.FC<TopBarProps> = ({
  user,
  activeTab,
  setActiveTab,
  onOpenSettings,
  onUpdateCountry,
  onOpenConcierge,
  onNotify,
}) => {
  const [showCountryPicker, setShowCountryPicker] = useState(false);
  const [showMoreHubs, setShowMoreHubs] = useState(false);
  const [showIDModal, setShowIDModal] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [isSharing, setIsSharing] = useState(false);

  const countryRef = useRef<HTMLDivElement>(null);
  const moreRef = useRef<HTMLDivElement>(null);

  const theme = getCorridorTheme(user.country);
  const fr = (en: string, frText: string) => pickLang(user.country, en, frText);

  useEffect(() => {
    const handleOutside = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node;
      if (countryRef.current && !countryRef.current.contains(target)) {
        setShowCountryPicker(false);
      }
      if (moreRef.current && !moreRef.current.contains(target)) {
        setShowMoreHubs(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowCountryPicker(false);
        setShowMoreHubs(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const countries: Country[] = ['Nigeria', 'Ghana', 'Senegal'];

  const topSections = [
    {
      id: 'dashboard',
      label: fr('Home', 'Accueil'),
      activeBg: theme.activePill,
      inactiveIcon: theme.primaryText,
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
          <rect width="7" height="7" x="3" y="3" rx="1.5" />
          <rect width="7" height="7" x="14" y="3" rx="1.5" />
          <rect width="7" height="7" x="14" y="14" rx="1.5" />
          <rect width="7" height="7" x="3" y="14" rx="1.5" />
        </svg>
      ),
    },
    {
      id: 'money-hub',
      label: fr('Money Hub', 'Coffre Épargne'),
      activeBg: user.country === 'Ghana' ? 'bg-[#006B3F] text-white shadow-md' : user.country === 'Senegal' ? 'bg-[#00853F] text-[#FDEF42] shadow-md' : 'bg-[#006B40] text-white shadow-md',
      inactiveIcon: 'text-emerald-700',
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
          <path d="M3 3v18h18" />
          <path d="m19 9-5 5-4-4-3 3" />
        </svg>
      ),
    },
    {
      id: 'loans',
      label: fr('Loans', 'Prêts'),
      activeBg: 'bg-blue-700 text-white shadow-md shadow-blue-900/15',
      inactiveIcon: 'text-blue-700',
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
          <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
        </svg>
      ),
    },
    {
      id: 'crypto',
      label: fr('Crypto', 'Crypto'),
      activeBg: user.country === 'Ghana' || user.country === 'Senegal' ? 'bg-[#D99B00] text-slate-950 shadow-md' : 'bg-amber-600 text-white shadow-md shadow-amber-900/15',
      inactiveIcon: 'text-amber-600',
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v10" />
          <path d="M9 10h4.5a1.5 1.5 0 0 1 0 3H9h5a1.5 1.5 0 0 1 0 3H9" />
        </svg>
      ),
    },
    {
      id: 'deal-forge',
      label: fr('Deal Forge', 'Forge Deals'),
      activeBg: user.country === 'Senegal' ? 'bg-[#E31B23] text-white shadow-md' : user.country === 'Ghana' ? 'bg-[#CE1126] text-white shadow-md' : 'bg-rose-700 text-white shadow-md shadow-rose-900/15',
      inactiveIcon: 'text-rose-600',
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
          <path d="m12 12 8-4-8-4-8 4 8 4Z" />
          <path d="m20 12-8 4-8-4" />
          <path d="m20 16-8 4-8-4" />
        </svg>
      ),
    },
    {
      id: 'membership',
      label: fr('Elite Plan', 'Offre Élite'),
      activeBg: 'bg-slate-900 text-[#FCD116] shadow-md shadow-slate-900/20',
      inactiveIcon: 'text-amber-700',
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      ),
    },
    {
      id: 'history',
      label: fr('History', 'Historique'),
      activeBg: 'bg-violet-700 text-white shadow-md shadow-violet-900/15',
      inactiveIcon: 'text-violet-700',
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
          <circle cx="12" cy="12" r="9" />
          <polyline points="12 7 12 12 15.5 14" />
        </svg>
      ),
    },
  ];

  const extraHubs = [
    {
      id: 'b2b',
      label: fr('B2B Portal', 'Portail B2B'),
      desc: fr('Invoices & bulk payouts', 'Factures et paiements groupés'),
      color: 'text-cyan-700 bg-cyan-50',
    },
    {
      id: 'nearby',
      label: fr('Nearby Hub', 'Hub Proximité'),
      desc: fr('Verified banks & agents', 'Banques et agents vérifiés'),
      color: 'text-emerald-700 bg-emerald-50',
    },
    {
      id: 'ai-gen',
      label: fr('Smart Helpers', 'Assistants IA'),
      desc: fr('24/7 automated AI routines', 'Routines IA automatisées 24/7'),
      color: 'text-rose-700 bg-rose-50',
    },
    {
      id: 'settings',
      label: fr('Settings', 'Paramètres'),
      desc: fr('Profile, region & security', 'Profil, corridor et sécurité'),
      color: 'text-indigo-700 bg-indigo-50',
    },
  ];

  const isExtraActive = ['b2b', 'nearby', 'ai-gen'].includes(activeTab);
  const idPayload = `${window.location.origin}${window.location.pathname}#/settle?node=${user.name.replace(/\s+/g, '+')}&country=${user.country}`;

  const handleShareNode = async () => {
    const shareData = {
      title: fr('Zynctra Pro Node', 'Identifiant Zynctra Pro'),
      text: fr(
        `Connect with ${user.name} on Zynctra Pro (${user.country})`,
        `Connectez-vous avec ${user.name} sur Zynctra Pro (${theme.corridorName.fr})`
      ),
      url: idPayload,
    };
    if (navigator.share) {
      try {
        setIsSharing(true);
        await navigator.share(shareData);
      } catch (err) {
        console.error('Share cancelled', err);
      } finally {
        setIsSharing(false);
      }
    } else {
      navigator.clipboard?.writeText(idPayload);
      setCopiedLink(true);
      onNotify?.(
        fr('Your Zynctra ID link has been copied.', 'Votre lien Zynctra ID a été copié.'),
        'success'
      );
      setTimeout(() => setCopiedLink(false), 2400);
    }
  };

  const isHome = activeTab === 'dashboard';

  return (
    <header className="bg-[#FAF8F4]/95 backdrop-blur-xl border-b border-[#EAE4D8] z-[100] sticky top-0">
      {/* NATIONAL FLAG RIBBON FOR ACTIVE CORRIDOR */}
      <div
        className="h-1.5 w-full transition-all duration-300"
        style={{ background: theme.topStripeGradient }}
        aria-hidden="true"
      />

      {/* TIER 1: BRAND & CLIENT CONCIERGE CONTROLS */}
      <div className="max-w-[1440px] mx-auto h-18 md:h-20 flex items-center justify-between px-4 md:px-10 py-3">
        <div className="flex items-center gap-3 md:gap-5">
          {!isHome && (
            <button
              type="button"
              onClick={() => setActiveTab('dashboard')}
              className="w-9 h-9 bg-white border border-[#E6DFD2] rounded-xl flex items-center justify-center text-slate-800 hover:border-slate-400 active:scale-95 transition-all shadow-sm"
              aria-label={fr('Back to Home', 'Retour à l’accueil')}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8">
                <path d="m15 18-6-6 6-6" />
              </svg>
            </button>
          )}
          <div
            onClick={() => setActiveTab('dashboard')}
            className="cursor-pointer active:scale-[0.98] transition-transform"
          >
            <Logo size="sm" country={user.country} />
          </div>
        </div>

        <div className="flex items-center gap-2 md:gap-3">
          {/* 24/7 Concierge Care Button */}
          {onOpenConcierge && (
            <button
              type="button"
              onClick={onOpenConcierge}
              className={`flex items-center gap-2 px-3.5 md:px-4 py-2.5 rounded-xl transition-all shadow-sm active:scale-95 whitespace-nowrap ${theme.conciergeBtn}`}
              title={fr('Open 24/7 White-Glove Concierge Desk', 'Ouvrir la conciergerie privée 24/7')}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={theme.conciergeIconStroke} strokeWidth="2.3">
                <path d="M3 18v-6a9 9 0 0 1 18 0v6" />
                <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z" />
              </svg>
              <span className="text-xs font-semibold hidden sm:inline">{fr('24/7 Care', 'Service 24/7')}</span>
            </button>
          )}

          {/* QR ID Button */}
          <button
            type="button"
            onClick={() => setShowIDModal(true)}
            className="w-10 h-10 bg-white border border-[#E6DFD2] text-slate-800 rounded-xl flex items-center justify-center hover:border-slate-400 transition-all shadow-sm active:scale-95"
            title={fr('Show My QR ID', 'Afficher mon QR ID')}
            aria-label={fr('Show My QR ID', 'Afficher mon QR ID')}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3">
              <rect width="7" height="7" x="7" y="7" rx="1" />
              <path d="M3 7V5a2 2 0 0 1 2-2h2" />
              <path d="M17 3h2a2 2 0 0 1 2 2v2" />
              <path d="M21 17v2a2 2 0 0 1-2 2h-2" />
              <path d="M7 21H5a2 2 0 0 1-2-2v-2" />
            </svg>
          </button>

          {/* Settings Button */}
          <button
            type="button"
            onClick={onOpenSettings}
            className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all border active:scale-95 shadow-sm ${
              activeTab === 'settings'
                ? 'bg-slate-900 border-slate-900 text-amber-300'
                : 'bg-white border-[#E6DFD2] text-slate-600 hover:border-slate-400 hover:text-slate-900'
            }`}
            title={fr('Settings', 'Paramètres')}
            aria-label={fr('Open Settings', 'Ouvrir les paramètres')}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
            </svg>
          </button>

          {/* Country Switcher */}
          <div className="relative" ref={countryRef}>
            <button
              type="button"
              onClick={() => {
                setShowCountryPicker(prev => !prev);
                setShowMoreHubs(false);
              }}
              aria-expanded={showCountryPicker}
              aria-haspopup="menu"
              className="flex items-center gap-2 px-3 py-2 rounded-xl border border-[#E6DFD2] bg-white hover:border-slate-400 shadow-sm transition-all shrink-0"
            >
              <CorridorFlag country={user.country} />
              <span className="hidden sm:inline text-slate-800 text-xs font-bold">{theme.code}</span>
              <span className="hidden lg:inline text-xs text-slate-400 font-mono-num">{theme.currency}</span>
              <svg
                className={`w-3.5 h-3.5 text-slate-400 transition-transform ${showCountryPicker ? 'rotate-180' : ''}`}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>

            {showCountryPicker && (
              <div
                role="menu"
                className="absolute top-[calc(100%+10px)] right-0 w-72 bg-white rounded-2xl shadow-2xl border border-[#EAE4D8] p-2 z-[140] animate-in slide-in-from-top-2 duration-150"
              >
                <div className="px-3 py-2 border-b border-[#F2EDE3] mb-1.5">
                  <p className="text-xs font-semibold text-slate-500">
                    {fr('Regional Banking Corridor', 'Corridor Bancaire Régional')}
                  </p>
                </div>
                <div className="space-y-1.5">
                  {countries.map(c => {
                    const cTheme = CORRIDOR_THEMES[c];
                    const selected = user.country === c;
                    return (
                      <button
                        key={c}
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          onUpdateCountry(c);
                          setShowCountryPicker(false);
                        }}
                        className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-left transition-all relative overflow-hidden ${
                          selected ? cTheme.switcherActive : 'text-slate-700 hover:bg-[#FAF8F4]'
                        }`}
                      >
                        <span
                          className="absolute inset-x-0 bottom-0 h-0.5 opacity-80"
                          style={{ background: cTheme.topStripeGradient }}
                          aria-hidden="true"
                        />
                        <div className="flex items-center gap-3">
                          <CorridorFlag country={c} className="w-7 h-5 rounded-[4px] shrink-0 shadow-xs ring-1 ring-black/15" />
                          <div>
                            <p className="text-sm font-bold leading-none">
                              {user.country === 'Senegal' ? cTheme.corridorName.fr : cTheme.corridorName.en}
                            </p>
                            <p className={`text-[11px] mt-1 ${selected ? cTheme.switcherSubtext : 'text-slate-400'}`}>
                              {cTheme.currency} · {user.country === 'Senegal' ? cTheme.deskName.fr : cTheme.deskName.en}
                              {c === 'Senegal' ? ' · FR' : ''}
                            </p>
                          </div>
                        </div>
                        {selected && (
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                            <path d="M20 6 9 17l-5-5" />
                          </svg>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* TIER 2: COLORFUL JEWEL-TONE SECTION NAVIGATION (ALL SECTIONS ACCESSIBLE) */}
      <div className="max-w-[1440px] mx-auto px-4 md:px-10 pb-3 flex items-center gap-1.5">
        <nav className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 min-w-0">
          {topSections.map(sec => {
            const isActive = activeTab === sec.id;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => {
                  setActiveTab(sec.id);
                  setShowMoreHubs(false);
                }}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 shrink-0 whitespace-nowrap active:scale-[0.98] ${
                  isActive
                    ? sec.activeBg
                    : 'bg-white/80 text-slate-600 border border-[#EAE4D8] hover:border-slate-300 hover:text-slate-900 hover:bg-white'
                }`}
              >
                <span className={isActive ? 'text-current' : sec.inactiveIcon}>{sec.icon}</span>
                <span>{sec.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Rendered outside overflow-x-auto nav so the dropdown menu is never clipped */}
        <div className="relative shrink-0 py-0.5" ref={moreRef}>
          <button
            type="button"
            onClick={() => {
              setShowMoreHubs(prev => !prev);
              setShowCountryPicker(false);
            }}
            aria-expanded={showMoreHubs}
            aria-haspopup="menu"
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 shrink-0 whitespace-nowrap ${
              isExtraActive
                ? theme.activeMorePill
                : 'bg-white/80 text-slate-600 border border-[#EAE4D8] hover:border-slate-300 hover:text-slate-900 hover:bg-white'
            }`}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
              <circle cx="12" cy="12" r="1.5" />
              <circle cx="19" cy="12" r="1.5" />
              <circle cx="5" cy="12" r="1.5" />
            </svg>
            <span>{fr('More Hubs', 'Plus de Hubs')}</span>
            <svg
              className={`w-3 h-3 transition-transform ${showMoreHubs ? 'rotate-180' : ''}`}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.8"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>

          {showMoreHubs && (
            <div
              role="menu"
              className="absolute top-[calc(100%+8px)] right-0 w-64 bg-white rounded-2xl shadow-2xl border border-[#EAE4D8] p-2 z-[140] animate-in slide-in-from-top-2 duration-150"
            >
              {extraHubs.map(hub => (
                <button
                  key={hub.id}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setActiveTab(hub.id);
                    setShowMoreHubs(false);
                  }}
                  className={`w-full flex items-center gap-3 p-3 rounded-xl text-left transition-all ${
                    activeTab === hub.id ? 'bg-slate-900 text-white' : 'hover:bg-[#FAF8F4]'
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 ${
                      activeTab === hub.id ? 'bg-white/15 text-amber-300' : hub.color
                    }`}
                  >
                    {hub.label.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <p className={`text-xs font-bold ${activeTab === hub.id ? 'text-white' : 'text-slate-900'}`}>
                      {hub.label}
                    </p>
                    <p className={`text-[11px] ${activeTab === hub.id ? 'text-slate-300' : 'text-slate-500'}`}>
                      {hub.desc}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* QR NODE ID MODAL (LOCAL SVG MATRIX — ZERO EXTERNAL DEPENDENCIES) */}
      {showIDModal && (
        <div
          className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-md animate-in fade-in duration-200"
          onClick={() => setShowIDModal(false)}
        >
          <div
            className="bg-white w-full max-w-sm rounded-3xl p-7 shadow-2xl border border-[#EAE4D8] animate-in zoom-in-95 overflow-hidden relative"
            onClick={e => e.stopPropagation()}
          >
            <div className="absolute inset-x-0 top-0 h-1.5" style={{ background: theme.topStripeGradient }} />
            <div className="flex justify-between items-start mb-6 pt-1">
              <div>
                <h3 className="font-display text-2xl font-bold text-slate-900">
                  {fr('Your Zynctra ID', 'Votre ID Zynctra')}
                </h3>
                <p className={`text-xs font-medium mt-0.5 ${theme.primaryText}`}>
                  {fr('Instant scan-to-pay', 'Scan-et-paiement instantané')} · {user.country === 'Senegal' ? theme.corridorName.fr : theme.corridorName.en}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowIDModal(false)}
                className="p-2 text-slate-400 hover:text-slate-900 rounded-xl hover:bg-slate-100 transition-colors"
                aria-label={fr('Close QR Modal', 'Fermer le code QR')}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M18 6 6 18" />
                  <path d="m6 6 12 12" />
                </svg>
              </button>
            </div>

            <div className="bg-[#FAF8F4] p-6 rounded-2xl border border-[#EAE4D8] flex flex-col items-center gap-4">
              <div className="bg-white p-4 rounded-2xl shadow-sm border border-[#EAE4D8]">
                <QrMatrix value={idPayload} size={184} fgColor="#0A1614" accentColor={theme.qrAccent} />
              </div>
              <div className="text-center">
                <p className="font-bold text-slate-900 text-base">{user.name}</p>
                <p className="text-xs text-slate-500 mt-0.5 inline-flex items-center gap-1.5 justify-center">
                  <CorridorFlag country={user.country} className="w-4 h-3 rounded-[2px]" />
                  <span>{user.country === 'Senegal' ? theme.corridorName.fr : theme.corridorName.en}</span>
                  <span>·</span>
                  <span className="font-mono-num">{user.currency}</span>
                </p>
              </div>
            </div>

            <div className="mt-6">
              <button
                type="button"
                onClick={handleShareNode}
                disabled={isSharing}
                className={`w-full ${theme.primaryBg} ${theme.primaryHover} text-white py-3.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all active:scale-[0.99] shadow-md`}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
                  <polyline points="16 6 12 2 8 6" />
                  <line x1="12" y1="2" x2="12" y2="15" />
                </svg>
                {copiedLink
                  ? fr('Link Copied to Clipboard', 'Lien copié dans le presse-papiers')
                  : fr('Share Payment Link', 'Partager le lien de paiement')}
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

export default TopBar;
