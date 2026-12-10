import React, { useState, useRef, useEffect } from 'react';
import { User, Country } from '../types';
import { ConciergeContext } from '../components/ConciergeDesk';
import { CorridorFlag, getCorridorTheme, isFrench } from '../corridorTheme';

interface SettingsProps {
  user: User;
  onUpdateCountry: (c: Country) => void;
  onUpdateSecurity: (updates: Partial<User['security']>) => void;
  onUpdatePreferences?: (updates: Partial<User['preferences']>) => void;
  onOpenConcierge?: (ctx?: ConciergeContext) => void;
  onNotify?: (msg: string, tone?: 'success' | 'info' | 'warning') => void;
}

const AVATAR_SWATCHES = [
  'from-emerald-700 to-teal-900',
  'from-amber-600 to-orange-800',
  'from-blue-700 to-indigo-900',
  'from-rose-700 to-fuchsia-900',
];

const Settings: React.FC<SettingsProps> = ({
  user,
  onUpdateCountry,
  onUpdateSecurity,
  onUpdatePreferences,
  onOpenConcierge,
  onNotify,
}) => {
  const theme = getCorridorTheme(user.country);
  const fr = isFrench(user.country);

  const [activeSubTab, setActiveSubTab] = useState<'profile' | 'security' | 'preferences'>('profile');
  const [showCountryDrop, setShowCountryDrop] = useState(false);
  const [avatarIdx, setAvatarIdx] = useState(0);
  const dropRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropRef.current && !dropRef.current.contains(event.target as Node)) {
        setShowCountryDrop(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const countries: { name: Country; labelEn: string; labelFr: string; symbol: string; code: string }[] = [
    { name: 'Nigeria', labelEn: 'Nigeria', labelFr: 'Nigeria', symbol: '₦', code: 'NGN' },
    { name: 'Ghana', labelEn: 'Ghana', labelFr: 'Ghana', symbol: 'GH₵', code: 'GHS' },
    { name: 'Senegal', labelEn: 'Senegal', labelFr: 'Sénégal', symbol: 'CFA', code: 'XOF' },
  ];

  const currentCountry = countries.find(c => c.name === user.country) || countries[0];
  const initials = user.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(w => w[0].toUpperCase())
    .join('');

  return (
    <div className="space-y-8 pb-12">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-5">
        <div>
          <p className={`text-xs font-semibold ${theme.primaryText}`}>
            {fr ? 'Contrôle du Compte & Sécurité' : 'Account Control & Security'}
          </p>
          <h1 className="font-display text-3xl md:text-4xl font-bold text-slate-900 mt-1">
            {fr ? 'Paramètres' : 'Settings'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {fr
              ? 'Gérez votre corridor régional, la sécurité du coffre et vos préférences.'
              : 'Manage your regional corridor, vault security, and preferences.'}
          </p>
        </div>

        <div className="flex bg-white p-1.5 rounded-2xl border border-[#EAE4D8] shadow-sm self-start md:self-auto">
          {(
            [
              { id: 'profile', label: fr ? 'Profil' : 'Profile' },
              { id: 'security', label: fr ? 'Sécurité' : 'Security' },
              { id: 'preferences', label: fr ? 'Préférences' : 'Preferences' },
            ] as const
          ).map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id)}
              className={`px-5 py-2 rounded-xl font-bold text-xs transition-all ${
                activeSubTab === tab.id ? theme.activePill : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </header>

      <div className="relative overflow-hidden bg-white rounded-3xl border border-[#EAE4D8] shadow-sm p-7 md:p-10">
        <div className="absolute top-0 left-0 right-0 h-1.5" style={{ background: theme.topStripeGradient }} />
        {activeSubTab === 'profile' && (
          <div className="space-y-8">
            <div className="flex flex-col sm:flex-row items-center gap-6 pb-8 border-b border-[#F0ECE2]">
              <div className="relative">
                <div
                  className={`w-24 h-24 rounded-3xl bg-gradient-to-br ${AVATAR_SWATCHES[avatarIdx]} text-amber-200 font-display text-3xl font-bold flex items-center justify-center shadow-lg ring-4 ring-[#FAF8F4]`}
                >
                  {initials || 'ZP'}
                </div>
                <button
                  onClick={() => setAvatarIdx((avatarIdx + 1) % AVATAR_SWATCHES.length)}
                  title={fr ? 'Changer la couleur du monogramme' : 'Change Monogram Color'}
                  className="absolute -bottom-2 -right-2 w-8 h-8 bg-white border border-[#E5DFD3] text-slate-700 hover:text-emerald-700 rounded-xl flex items-center justify-center shadow-sm transition-colors"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                    <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
                  </svg>
                </button>
              </div>

              <div className="text-center sm:text-left space-y-1 flex-1">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-slate-900">{user.name}</h2>
                <p className="text-sm text-slate-500">
                  {user.email || (fr ? 'Membre Zynctra Vérifié' : 'Verified Zynctra Member')}
                </p>
                <p className={`text-xs font-semibold ${theme.primaryText} pt-1`}>
                  {fr
                    ? `Identité Vérifiée · Corridor ${currentCountry.labelFr} · Score Crédit ${user.creditScore}`
                    : `Verified Identity · ${currentCountry.labelEn} Corridor · Credit Score ${user.creditScore}`}
                </p>
              </div>

              {onOpenConcierge && (
                <button
                  onClick={() =>
                    onOpenConcierge({
                      topic: fr ? 'Assistance Compte & Plafonds' : 'Account & Profile Assistance',
                    })
                  }
                  className={`px-5 py-2.5 ${theme.softBg} ${theme.softHover} ${theme.primaryText} border ${theme.softBorder} rounded-xl font-bold text-xs transition-all`}
                >
                  {fr ? 'Augmenter Mes Plafonds' : 'Request Limit Upgrade'}
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2 relative" ref={dropRef}>
                <label className="text-xs font-semibold text-slate-600">
                  {fr ? 'Corridor Régional' : 'Regional Corridor'}
                </label>
                <button
                  onClick={() => setShowCountryDrop(!showCountryDrop)}
                  className="w-full bg-[#FAF8F4] border border-[#E5DFD3] hover:border-slate-400 rounded-2xl px-5 py-4 font-bold text-slate-900 flex items-center justify-between transition-all"
                >
                  <div className="flex items-center gap-3">
                    <CorridorFlag country={currentCountry.name} className="w-7 h-5 rounded-[4px] shadow-xs ring-1 ring-black/10" />
                    <div className="text-left">
                      <p className="text-sm leading-none">
                        {fr ? currentCountry.labelFr : currentCountry.labelEn}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        {fr ? `Corridor Principal ${currentCountry.code}` : `${currentCountry.code} Primary Corridor`}
                      </p>
                    </div>
                  </div>
                  <svg
                    className={`w-4 h-4 text-slate-400 transition-transform ${showCountryDrop ? 'rotate-180' : ''}`}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                  >
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </button>

                {showCountryDrop && (
                  <div className="absolute top-[100%] left-0 right-0 mt-2 bg-white rounded-2xl shadow-xl border border-[#EAE4D8] p-2 z-40">
                    {countries.map(c => (
                      <button
                        key={c.name}
                        onClick={() => {
                          onUpdateCountry(c.name);
                          setShowCountryDrop(false);
                        }}
                        className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all ${
                          user.country === c.name ? theme.switcherActive : 'text-slate-700 hover:bg-[#FAF8F4]'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <CorridorFlag country={c.name} className="w-6 h-4 rounded-[3px] ring-1 ring-black/10" />
                          <span className="font-bold text-sm">{fr ? c.labelFr : c.labelEn}</span>
                        </div>
                        <span className="font-mono-num text-xs opacity-80">{c.code}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-600">
                  {fr ? 'Devise Native du Coffre' : 'Native Vault Currency'}
                </label>
                <div className="w-full bg-[#FAF8F4] border border-[#E5DFD3] rounded-2xl px-5 py-4 flex items-center gap-3">
                  <div className={`w-10 h-10 bg-white border border-[#EAE4D8] rounded-xl flex items-center justify-center font-bold ${theme.primaryText}`}>
                    {currentCountry.symbol}
                  </div>
                  <div>
                    <p className="font-mono-num font-bold text-sm text-slate-900">{currentCountry.code}</p>
                    <p className="text-xs text-slate-500">
                      {fr
                        ? 'Synchronisée avec votre corridor sélectionné'
                        : 'Synchronized with your selected corridor'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeSubTab === 'security' && (
          <div className="space-y-6">
            <div>
              <h3 className="font-display text-2xl font-bold text-slate-900">
                {fr ? 'Contrôles de Sécurité du Coffre' : 'Vault Security Controls'}
              </h3>
              <p className="text-sm text-slate-500 mt-1">
                {fr
                  ? 'Configurez vos couches de protection pour les transferts, factures et soldes.'
                  : 'Configure protection layers for transfers, bills, and balances.'}
              </p>
            </div>
            <div className="space-y-3.5">
              <ToggleRow
                label={fr ? 'Verrouillage Biométrique' : 'Biometric Vault Lock'}
                desc={
                  fr
                    ? 'Exiger une vérification biométrique avant de déverrouiller votre coffre.'
                    : 'Require biometric verification before unlocking your vault.'
                }
                active={user.security.biometricsEnabled}
                activeClass={theme.primaryBg}
                onToggle={() => {
                  onUpdateSecurity({ biometricsEnabled: !user.security.biometricsEnabled });
                  onNotify?.(
                    fr ? 'Préférence biométrique mise à jour.' : 'Biometric preference updated.',
                    'success'
                  );
                }}
              />
              <ToggleRow
                label={fr ? 'Authentification à Deux Facteurs (2FA)' : 'Two-Factor Authentication (2FA)'}
                desc={
                  fr
                    ? 'Ajouter une étape de validation supplémentaire pour les paiements de montant élevé.'
                    : 'Add an extra verification step for outgoing high-value settlements.'
                }
                active={user.security.twoFactorEnabled}
                activeClass={theme.primaryBg}
                onToggle={() => {
                  onUpdateSecurity({ twoFactorEnabled: !user.security.twoFactorEnabled });
                  onNotify?.(
                    fr ? 'Sécurité 2FA mise à jour.' : 'Two-factor security preference updated.',
                    'success'
                  );
                }}
              />
              <ToggleRow
                label={fr ? 'Mode Solde Discret' : 'Stealth Balance Mode'}
                desc={
                  fr
                    ? 'Masquer le solde de votre coffre sur le tableau de bord en public.'
                    : 'Mask your vault balance on the dashboard when browsing in public.'
                }
                active={user.security.hideBalances}
                activeClass={theme.primaryBg}
                onToggle={() => {
                  onUpdateSecurity({ hideBalances: !user.security.hideBalances });
                  onNotify?.(
                    fr ? 'Visibilité du solde mise à jour.' : 'Balance visibility preference updated.',
                    'info'
                  );
                }}
              />
            </div>
          </div>
        )}

        {activeSubTab === 'preferences' && (
          <div className="space-y-6">
            <div>
              <h3 className="font-display text-2xl font-bold text-slate-900">
                {fr ? 'Conciergerie & Préférences d’Alertes' : 'Concierge & Alert Preferences'}
              </h3>
              <p className="text-sm text-slate-500 mt-1">
                {fr
                  ? 'Choisissez comment Zynctra Pro vous envoie vos confirmations et analyses de marché.'
                  : 'Choose how Zynctra Pro communicates updates and market insights.'}
              </p>
            </div>
            <div className="space-y-3.5">
              <ToggleRow
                label={fr ? 'Reçus de Transaction Instantanés' : 'Instant Transaction Receipts'}
                desc={
                  fr
                    ? 'Recevoir une alerte de confirmation dès qu’un fonds entre ou sort de votre coffre.'
                    : 'Receive immediate confirmation alerts whenever funds enter or leave your vault.'
                }
                active={user.preferences?.notifications ?? true}
                activeClass={theme.primaryBg}
                onToggle={() => {
                  onUpdatePreferences?.({ notifications: !(user.preferences?.notifications ?? true) });
                  onNotify?.(
                    fr ? 'Préférence d’alertes enregistrée.' : 'Transaction notification preference saved.',
                    'success'
                  );
                }}
              />
              <ToggleRow
                label={fr ? 'Veille Devises & Marchés' : 'FX & Market Intelligence'}
                desc={
                  fr
                    ? 'Analyses quotidiennes des taux NGN / GHS / XOF et invitations Deal Forge.'
                    : 'Daily regional NGN / GHS / XOF exchange insights and Deal Forge invites.'
                }
                active={user.preferences?.marketing ?? false}
                activeClass={theme.primaryBg}
                onToggle={() => {
                  onUpdatePreferences?.({ marketing: !(user.preferences?.marketing ?? false) });
                  onNotify?.(
                    fr ? 'Préférence veille marchés enregistrée.' : 'Market intelligence preference saved.',
                    'success'
                  );
                }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const ToggleRow = ({
  label,
  desc,
  active,
  activeClass,
  onToggle,
}: {
  label: string;
  desc: string;
  active: boolean;
  activeClass: string;
  onToggle: () => void;
}) => (
  <div className="flex items-center justify-between gap-4 p-5 bg-[#FAF8F4] rounded-2xl border border-[#EAE4D8]">
    <div>
      <p className="font-bold text-slate-900 text-sm">{label}</p>
      <p className="text-xs text-slate-500 mt-0.5">{desc}</p>
    </div>
    <button
      onClick={onToggle}
      role="switch"
      aria-checked={active}
      className={`w-13 h-7 rounded-full transition-colors relative shrink-0 ${active ? activeClass : 'bg-slate-300'}`}
    >
      <span
        className={`absolute top-0.5 w-6 h-6 bg-white rounded-full shadow-sm transition-all ${
          active ? 'left-[26px]' : 'left-0.5'
        }`}
      />
    </button>
  </div>
);

export default Settings;
