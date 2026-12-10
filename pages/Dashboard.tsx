import React, { useState } from 'react';
import { User, Transaction } from '../types';
import ServiceModal from '../components/ServiceModal';
import DepositModal from '../components/DepositModal';
import WithdrawModal from '../components/WithdrawModal';
import ReceiveModal from '../components/ReceiveModal';
import ScanPayModal from '../components/ScanPayModal';
import DigitalWalletModal from '../components/DigitalWalletModal';
import { ConciergeContext } from '../components/ConciergeDesk';
import { ICONS } from '../constants';
import { t } from '../localization';
import { CorridorFlag, getCorridorTheme, pickLang } from '../corridorTheme';

interface DashboardProps {
  user: User;
  transactions: Transaction[];
  onNewTransaction: (amount: number, name: string, cat?: string, isRecurring?: boolean, schedule?: any) => void;
  onDeposit: (amount: number, method: string) => void;
  onWithdraw: (amount: number, destination: string) => void;
  onExplorePlanning: () => void;
  onNearbyClick: () => void;
  onTabChange: (tab: string) => void;
  onUpdateSecurity: (updates: Partial<User['security']>) => void;
  onUpdateUser: (updates: Partial<User>) => void;
  onOpenConcierge?: (ctx?: ConciergeContext) => void;
}

const Dashboard: React.FC<DashboardProps> = ({
  user,
  transactions,
  onNewTransaction,
  onDeposit,
  onWithdraw,
  onExplorePlanning,
  onNearbyClick,
  onTabChange,
  onUpdateSecurity,
  onUpdateUser,
  onOpenConcierge,
}) => {
  const [selectedService, setSelectedService] = useState<string | null>(null);
  const [isGridExpanded, setIsGridExpanded] = useState(false);
  const [isDepositOpen, setIsDepositOpen] = useState(false);
  const [isWithdrawOpen, setIsWithdrawOpen] = useState(false);
  const [isReceiveOpen, setIsReceiveOpen] = useState(false);
  const [isScanOpen, setIsScanOpen] = useState(false);
  const [isWalletOpen, setIsWalletOpen] = useState(false);
  const [showTesterGuide, setShowTesterGuide] = useState(true);

  const theme = getCorridorTheme(user.country);
  const fr = (en: string, frText: string) => pickLang(user.country, en, frText);
  const corridorLabel = user.country === 'Senegal' ? theme.corridorName.fr : theme.corridorName.en;

  const currencySymbol = user.currency === 'NGN' ? '₦' : user.currency === 'GHS' ? 'GH₵' : 'CFA';
  const formatBalance = (val: number) => (user.security.hideBalances ? '••••••' : val.toLocaleString());

  const firstName = user.name.split(' ')[0];
  const recentTxs = transactions.slice(0, 4);

  const gridItems = [
    { id: 'Electricity', label: fr('Electricity', 'Électricité'), icon: ICONS.Electricity, tile: 'bg-amber-50 text-amber-700 border-amber-200/70 hover:border-amber-400' },
    { id: 'Internet', label: fr('Internet', 'Internet'), icon: ICONS.Data, tile: 'bg-sky-50 text-sky-700 border-sky-200/70 hover:border-sky-400' },
    { id: 'TV', label: fr('TV & Cable', 'TV & Câble'), icon: ICONS.TV, tile: 'bg-violet-50 text-violet-700 border-violet-200/70 hover:border-violet-400' },
    { id: 'Airtime', label: fr('Airtime', 'Crédit Mobile'), icon: ICONS.Airtime, tile: 'bg-rose-50 text-rose-700 border-rose-200/70 hover:border-rose-400' },
    { id: 'GiftCard', label: fr('Gift Cards', 'Cartes Cadeaux'), icon: ICONS.GiftCard, tile: 'bg-pink-50 text-pink-700 border-pink-200/70 hover:border-pink-400' },
    { id: 'GiftUser', label: fr('Gift User', 'Offrir'), icon: ICONS.GiftUser, tile: 'bg-indigo-50 text-indigo-700 border-indigo-200/70 hover:border-indigo-400' },
    { id: 'Flight', label: fr('Book Flight', 'Billets d’Avion'), icon: ICONS.Flight, tile: 'bg-cyan-50 text-cyan-700 border-cyan-200/70 hover:border-cyan-400' },
    { id: 'Food', label: fr('Order Food', 'Repas'), icon: ICONS.Food, tile: 'bg-orange-50 text-orange-700 border-orange-200/70 hover:border-orange-400' },
    { id: 'Water', label: fr('Water Bill', 'Facture d’Eau'), icon: ICONS.Domestic, tile: 'bg-teal-50 text-teal-700 border-teal-200/70 hover:border-teal-400' },
    { id: 'Gov Services', label: fr('Government', 'Services Publics'), icon: ICONS.Gov, tile: 'bg-emerald-50 text-emerald-700 border-emerald-200/70 hover:border-emerald-400' },
    { id: 'Transport', label: fr('Transport', 'Transport'), icon: ICONS.Transport, tile: 'bg-stone-100 text-stone-700 border-stone-200 hover:border-stone-400' },
    { id: 'Betting', label: fr('Betting', 'Paris & Jeux'), icon: ICONS.Betting, tile: 'bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200/70 hover:border-fuchsia-400' },
    { id: 'Insurance', label: fr('Insurance', 'Assurance'), icon: ICONS.Insurance, tile: 'bg-lime-50 text-lime-800 border-lime-200/70 hover:border-lime-500' },
    { id: 'Education', label: fr('Education', 'Éducation'), icon: ICONS.Loan, tile: 'bg-purple-50 text-purple-700 border-purple-200/70 hover:border-purple-400' },
    { id: 'International', label: fr('Global Pay', 'International'), icon: ICONS.International, tile: 'bg-slate-900 text-amber-300 border-slate-800 hover:border-amber-400' },
  ];

  return (
    <div className="space-y-8 md:space-y-10 pb-8">
      {/* Greeting & Concierge Bar */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className={`text-xs font-semibold inline-flex items-center gap-2 ${theme.primaryText}`}>
            <CorridorFlag country={user.country} className="w-5 h-3.5 rounded-[3px] shadow-xs ring-1 ring-black/10" />
            <span>
              {corridorLabel} {fr('Private Banking', 'Banque Privée')} · {fr(`${user.currency} Vault`, `Coffre ${user.currency}`)}
            </span>
          </p>
          <h1 className="font-display text-3xl md:text-4xl font-bold text-slate-900 mt-1">
            {fr(`Welcome back, ${firstName}`, `Bon retour, ${firstName}`)}
          </h1>
        </div>
        {onOpenConcierge && (
          <button
            type="button"
            onClick={() => onOpenConcierge({ topic: fr('General Account Concierge', 'Conciergerie Générale du Compte') })}
            className="self-start md:self-auto flex items-center gap-3 bg-white border border-[#EAE4D8] hover:border-slate-400 px-4 py-2.5 rounded-2xl shadow-sm transition-all group"
          >
            <span className={`w-8 h-8 rounded-xl ${theme.softBg} ${theme.primaryText} flex items-center justify-center transition-colors`}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                <path d="M3 18v-6a9 9 0 0 1 18 0v6" />
                <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z" />
              </svg>
            </span>
            <div className="text-left">
              <p className="text-xs font-bold text-slate-900">
                {fr('Need help with a transfer or bill?', 'Besoin d’aide pour un virement ou une facture ?')}
              </p>
              <p className={`text-[11px] font-medium ${theme.primaryText}`}>
                {fr(`Speak with your ${corridorLabel} concierge →`, `Parler à votre conseiller ${corridorLabel} →`)}
              </p>
            </div>
          </button>
        )}
      </div>

      {/* BETA TESTER'S LAUNCHPAD (PRESERVED & REFINED) */}
      {showTesterGuide && (
        <section className="bg-white border border-[#EAE4D8] p-5 md:p-7 rounded-3xl relative shadow-sm overflow-hidden">
          <div className="absolute inset-x-0 top-0 h-1" style={{ background: theme.topStripeGradient }} aria-hidden="true" />
          <button
            type="button"
            onClick={() => setShowTesterGuide(false)}
            aria-label={fr('Dismiss Launchpad', 'Masquer le guide')}
            className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
          <div className="flex flex-col xl:flex-row xl:items-center gap-5 pr-8">
            <div className="flex items-center gap-4 flex-1">
              <div className={`w-12 h-12 bg-gradient-to-br ${theme.logoMarkGradient} text-white rounded-2xl flex items-center justify-center shrink-0 shadow-md`}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={theme.conciergeIconStroke} strokeWidth="2.4">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                </svg>
              </div>
              <div>
                <h3 className="font-display text-xl font-bold text-slate-900">
                  {fr("Beta Tester's Launchpad", 'Guide de Découverte Rapide')}
                </h3>
                <p className="text-xs md:text-sm text-slate-600 mt-0.5">
                  {fr(
                    'Try our signature flows across payments, AI credit, USD wealth protection, and crypto:',
                    'Testez nos parcours phares : factures, crédit IA, protection USD et crypto :'
                  )}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedService('Electricity')}
                className="px-3.5 py-2 bg-[#FAF8F4] hover:bg-amber-50 rounded-xl font-semibold text-xs text-amber-900 border border-amber-200 transition-all shadow-xs"
              >
                {fr('1. Power Bill', '1. Facture Senelec')}
              </button>
              <button
                type="button"
                onClick={() => setIsScanOpen(true)}
                className="px-3.5 py-2 bg-[#FAF8F4] hover:bg-violet-50 rounded-xl font-semibold text-xs text-violet-900 border border-violet-200 transition-all shadow-xs"
              >
                {fr('2. Scan Demo', '2. Scanner QR')}
              </button>
              <button
                type="button"
                onClick={() => onTabChange('loans')}
                className="px-3.5 py-2 bg-[#FAF8F4] hover:bg-blue-50 rounded-xl font-semibold text-xs text-blue-900 border border-blue-200 transition-all shadow-xs"
              >
                {fr('3. AI Credit', '3. Crédit IA')}
              </button>
              <button
                type="button"
                onClick={() => onTabChange('money-hub')}
                className="px-3.5 py-2 bg-[#FAF8F4] hover:bg-emerald-50 rounded-xl font-semibold text-xs text-emerald-900 border border-emerald-200 transition-all shadow-xs"
              >
                {fr('4. USD Hedge', '4. Bouclier USD')}
              </button>
              <button
                type="button"
                onClick={() => onTabChange('crypto')}
                className="px-3.5 py-2 bg-[#FAF8F4] hover:bg-rose-50 rounded-xl font-semibold text-xs text-rose-900 border border-rose-200 transition-all shadow-xs"
              >
                {fr('5. Crypto Hub', '5. Hub Crypto')}
              </button>
            </div>
          </div>
        </section>
      )}

      {/* 1. FLAG-COLORED REGIONAL PRIVATE VAULT CARD */}
      <section className={`bg-gradient-to-br ${theme.heroGradient} rounded-3xl p-7 md:p-11 text-white relative overflow-hidden ${theme.heroShadow} border ${theme.heroBorder} transition-all duration-500`}>
        <div className="absolute inset-x-0 top-0 h-1.5" style={{ background: theme.topStripeGradient }} aria-hidden="true" />
        <div className={`absolute -top-24 -right-20 w-80 h-80 rounded-full ${theme.heroGlowPrimary} blur-3xl pointer-events-none`} />
        <div className={`absolute -bottom-24 -left-16 w-72 h-72 rounded-full ${theme.heroGlowSecondary} blur-3xl pointer-events-none`} />

        <div className="relative z-10 flex flex-col lg:flex-row justify-between lg:items-end gap-8">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <CorridorFlag country={user.country} className="w-6 h-4 rounded-[3px] shadow-sm ring-1 ring-white/30" />
              <span className={`text-xs font-semibold tracking-wide ${theme.heroLabelText}`}>
                {t('vault_balance', user.country)} · {user.currency}
              </span>
              <button
                type="button"
                onClick={() => onUpdateSecurity({ hideBalances: !user.security.hideBalances })}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white/90 transition-colors"
                title={user.security.hideBalances ? fr('Show Balance', 'Afficher le solde') : fr('Hide Balance', 'Masquer le solde')}
                aria-label={user.security.hideBalances ? fr('Show Balance', 'Afficher le solde') : fr('Hide Balance', 'Masquer le solde')}
              >
                {user.security.hideBalances ? (
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                    <path d="M9.88 9.88L3 3m6.12 6.12a3 3 0 1 0 4.24 4.24m4.76-4.76A8.7 8.7 0 0 0 21 12a9 9 0 0 1-13.09 8.09M16.62 16.62A8.87 8.87 0 0 1 3 12a9 9 0 0 1 3.47-7.07" />
                  </svg>
                ) : (
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                    <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>

            <div className="flex items-baseline gap-2.5 leading-none">
              <span className={`text-2xl md:text-3xl font-bold ${theme.heroLabelText} ${user.security.hideBalances ? 'invisible' : ''}`}>
                {currencySymbol}
              </span>
              <h2 className="font-mono-num text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-white">
                {formatBalance(user.balance)}
              </h2>
            </div>

            <div className={`flex flex-wrap items-center gap-x-5 gap-y-1.5 pt-2 text-xs ${theme.heroMetaText}`}>
              <span>
                {fr('Credit Score:', 'Score de crédit :')}{' '}
                <strong className="text-white font-mono-num">{user.creditScore}</strong>
              </span>
              <span>·</span>
              <span>
                {fr('Transactions:', 'Transactions :')}{' '}
                <strong className="text-white font-mono-num">{transactions.length}</strong>
              </span>
              <span>·</span>
              <span>{fr('Instant Local & Regional Settlement', 'Règlement Local et Régional Instantané')}</span>
            </div>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap gap-3 w-full lg:w-auto">
            <button
              type="button"
              onClick={() => setIsDepositOpen(true)}
              className={`flex-1 sm:flex-none px-7 py-3.5 rounded-2xl font-bold text-sm transition-all active:scale-[0.98] ${theme.heroCta}`}
            >
              + {t('add_cash', user.country)}
            </button>
            <button
              type="button"
              onClick={() => setIsWithdrawOpen(true)}
              className="flex-1 sm:flex-none px-7 py-3.5 bg-white/10 hover:bg-white/15 border border-white/25 text-white rounded-2xl font-semibold text-sm transition-all active:scale-[0.98]"
            >
              {t('withdraw', user.country)}
            </button>
          </div>
        </div>
      </section>

      {/* 2. COLORFUL JEWEL-TONE COMMAND BAR (SEND, REQUEST, SCAN, TAP-TO-PAY) */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => setSelectedService('Transfer')}
          className="bg-white p-5 md:p-6 rounded-2xl border border-[#EAE4D8] hover:border-blue-400 hover:shadow-md transition-all active:scale-[0.98] group text-left flex items-center gap-4"
        >
          <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-indigo-700 text-white rounded-2xl flex items-center justify-center shadow-md shadow-blue-600/20 group-hover:scale-105 transition-transform shrink-0">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6">
              <path d="m18 8-4-4-4 4" />
              <path d="M14 4v12a4 4 0 0 1-4 4H4" />
            </svg>
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-blue-700">{t('send', user.country)}</p>
            <p className="font-bold text-slate-900 text-base truncate">{t('money', user.country)}</p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setIsReceiveOpen(true)}
          className="bg-white p-5 md:p-6 rounded-2xl border border-[#EAE4D8] hover:border-emerald-400 hover:shadow-md transition-all active:scale-[0.98] group text-left flex items-center gap-4"
        >
          <div className="w-12 h-12 bg-gradient-to-br from-emerald-600 to-teal-700 text-white rounded-2xl flex items-center justify-center shadow-md shadow-emerald-600/20 group-hover:scale-105 transition-transform shrink-0">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6">
              <path d="M12 5v14" />
              <path d="m19 12-7 7-7-7" />
            </svg>
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-emerald-700">{t('request', user.country)}</p>
            <p className="font-bold text-slate-900 text-base truncate">{t('funds', user.country)}</p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setIsScanOpen(true)}
          className="bg-white p-5 md:p-6 rounded-2xl border border-[#EAE4D8] hover:border-rose-400 hover:shadow-md transition-all active:scale-[0.98] group text-left flex items-center gap-4"
        >
          <div className="w-12 h-12 bg-gradient-to-br from-rose-600 to-pink-700 text-white rounded-2xl flex items-center justify-center shadow-md shadow-rose-600/20 group-hover:scale-105 transition-transform shrink-0">
            <div className="scale-90">{ICONS.Scan}</div>
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-rose-700">{t('scan', user.country)}</p>
            <p className="font-bold text-slate-900 text-base truncate">{t('store_qr', user.country)}</p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setIsWalletOpen(true)}
          className="bg-white p-5 md:p-6 rounded-2xl border border-[#EAE4D8] hover:border-amber-400 hover:shadow-md transition-all active:scale-[0.98] group text-left flex items-center gap-4"
        >
          <div className="w-12 h-12 bg-gradient-to-br from-amber-500 to-orange-600 text-white rounded-2xl flex items-center justify-center shadow-md shadow-amber-500/20 group-hover:scale-105 transition-transform shrink-0">
            <div className="scale-90">{ICONS.Tap}</div>
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-amber-700">{t('wallet', user.country)}</p>
            <p className="font-bold text-slate-900 text-base truncate">{t('tap_to_pay', user.country)}</p>
          </div>
        </button>
      </section>

      {/* 3. DAILY SERVICES GRID (ALL 15 SERVICES PRESERVED WITH VIBRANT TILES) */}
      <section className="bg-white rounded-3xl border border-[#EAE4D8] p-6 md:p-8 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900">{t('daily_services', user.country)}</h2>
            <p className="text-xs text-slate-500 mt-1">
              {t('mpn_subtitle', user.country)} ·{' '}
              {fr(
                'Instant receipt & concierge coverage on every bill',
                'Reçu instantané et protection conciergerie sur chaque facture'
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsGridExpanded(!isGridExpanded)}
            className={`text-xs font-bold px-4 py-2 rounded-xl transition-colors self-start sm:self-auto ${theme.softBg} ${theme.primaryText} ${theme.softHover}`}
          >
            {isGridExpanded
              ? fr('Show Fewer Services', 'Afficher moins de services')
              : fr(`Explore All ${gridItems.length} Services`, `Voir les ${gridItems.length} services`)}
          </button>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3.5">
          {(isGridExpanded ? gridItems : gridItems.slice(0, 12)).map(item => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedService(item.id)}
              className={`p-4 md:p-5 rounded-2xl border transition-all active:scale-[0.97] group flex flex-col items-center gap-3 ${item.tile}`}
            >
              <div className="w-11 h-11 rounded-xl bg-white/80 flex items-center justify-center shadow-xs group-hover:scale-110 transition-transform text-current">
                <div className="scale-90">{item.icon}</div>
              </div>
              <span className="text-xs font-bold text-center leading-tight">{item.label}</span>
            </button>
          ))}
        </div>
      </section>

      {/* 4. RECENT ACTIVITY & QUICK HUB SHORTCUTS */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-3xl border border-[#EAE4D8] p-6 md:p-7 shadow-sm space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-xl font-bold text-slate-900">
                {t('recent_activity', user.country)}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {fr('Click any payment if you need receipt help', 'Cliquez sur Aide pour toute question sur un reçu')}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onTabChange('history')}
              className="text-xs font-bold text-violet-700 hover:text-violet-900"
            >
              {fr('Full Ledger →', 'Journal Complet →')}
            </button>
          </div>

          {recentTxs.length > 0 ? (
            <div className="divide-y divide-[#F2EDE3]">
              {recentTxs.map(tx => (
                <div key={tx.id} className="py-3.5 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="font-bold text-sm text-slate-900 truncate">{tx.name}</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {tx.category} · {tx.date}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span
                      className={`font-mono-num font-bold text-sm ${
                        tx.type === 'credit' ? 'text-emerald-700' : 'text-slate-900'
                      }`}
                    >
                      {tx.type === 'credit' ? '+' : '-'}
                      {currencySymbol}
                      {tx.amount.toLocaleString()}
                    </span>
                    {onOpenConcierge && (
                      <button
                        type="button"
                        onClick={() => onOpenConcierge({ transaction: tx })}
                        className={`text-[11px] font-semibold px-2.5 py-1 rounded-lg transition-colors ${theme.softBg} ${theme.primaryText} ${theme.softHover}`}
                      >
                        {fr('Help', 'Aide')}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-8 text-center bg-[#FAF8F4] rounded-2xl border border-dashed border-[#E2DACB] space-y-2">
              <p className="font-semibold text-sm text-slate-700">
                {fr('No transactions yet', 'Aucune transaction pour le moment')}
              </p>
              <p className="text-xs text-slate-500 max-w-xs mx-auto">
                {fr(
                  'Pay a bill, add funds, or trade crypto—every item will appear here with full timestamp and concierge support.',
                  'Payez une facture, déposez des fonds ou achetez des cryptos — chaque opération apparaîtra ici avec date, reçu et support conciergerie.'
                )}
              </p>
            </div>
          )}
        </div>

        {/* Dedicated Specialized Hubs Card */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-[#EAE4D8] p-6 md:p-7 shadow-sm space-y-4">
          <div>
            <h3 className="font-display text-xl font-bold text-slate-900">
              {fr('Your Specialized Hubs', 'Vos Hubs Spécialisés')}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {fr(
                'Jump straight to business, maps, wealth & automation',
                'Accès direct aux outils pro, agences, épargne et automatisation'
              )}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={onExplorePlanning}
              className="p-4 rounded-2xl bg-teal-50/80 border border-teal-200/70 hover:border-teal-400 text-left transition-all"
            >
              <p className="text-xs font-bold text-teal-900">{fr('Money Hub', 'Coffre Épargne')}</p>
              <p className="text-[11px] text-teal-700 mt-1">{fr('Safety net & USD hedge', 'Réserve et bouclier USD')}</p>
            </button>
            <button
              type="button"
              onClick={() => onTabChange('b2b')}
              className="p-4 rounded-2xl bg-cyan-50/80 border border-cyan-200/70 hover:border-cyan-400 text-left transition-all"
            >
              <p className="text-xs font-bold text-cyan-900">{fr('B2B Portal', 'Portail B2B')}</p>
              <p className="text-[11px] text-cyan-700 mt-1">{fr('Invoices & bulk payouts', 'Factures et virements groupés')}</p>
            </button>
            <button
              type="button"
              onClick={onNearbyClick}
              className="p-4 rounded-2xl bg-emerald-50/80 border border-emerald-200/70 hover:border-emerald-400 text-left transition-all"
            >
              <p className="text-xs font-bold text-emerald-900">{fr('Nearby Hub', 'Hub Proximité')}</p>
              <p className="text-[11px] text-emerald-700 mt-1">{fr('Verified banks & agents', 'Banques et agents vérifiés')}</p>
            </button>
            <button
              type="button"
              onClick={() => onTabChange('ai-gen')}
              className="p-4 rounded-2xl bg-rose-50/80 border border-rose-200/70 hover:border-rose-400 text-left transition-all"
            >
              <p className="text-xs font-bold text-rose-900">{fr('Smart Helpers', 'Assistants IA')}</p>
              <p className="text-[11px] text-rose-700 mt-1">{fr('24/7 AI bill routines', 'Routines IA 24/7')}</p>
            </button>
          </div>
        </div>
      </section>

      {/* MODALS */}
      {selectedService && (
        <ServiceModal
          isOpen={true}
          onClose={() => setSelectedService(null)}
          serviceName={selectedService}
          country={user.country}
          currency={user.currency}
          onComplete={(amt, name) => {
            onNewTransaction(-amt, name, selectedService);
            setSelectedService(null);
          }}
        />
      )}

      {isDepositOpen && <DepositModal isOpen={true} onClose={() => setIsDepositOpen(false)} user={user} onDeposit={onDeposit} />}
      {isWithdrawOpen && (
        <WithdrawModal
          isOpen={true}
          onClose={() => setIsWithdrawOpen(false)}
          balance={user.balance}
          currency={user.currency}
          country={user.country}
          onWithdraw={onWithdraw}
        />
      )}
      {isReceiveOpen && <ReceiveModal isOpen={true} onClose={() => setIsReceiveOpen(false)} user={user} />}
      {isScanOpen && (
        <ScanPayModal
          isOpen={true}
          onClose={() => setIsScanOpen(false)}
          country={user.country}
          onComplete={(amt, merch) => onNewTransaction(-amt, merch, fr('Point of Sale', 'Point de Vente'))}
        />
      )}
      {isWalletOpen && (
        <DigitalWalletModal
          isOpen={true}
          onClose={() => setIsWalletOpen(false)}
          user={user}
          onAddCard={c =>
            onUpdateUser({ storedCards: [...(user.storedCards || []), { ...c, id: Date.now().toString() }] })
          }
        />
      )}
    </div>
  );
};

export default Dashboard;
