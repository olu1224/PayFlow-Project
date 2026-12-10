import React, { useState } from 'react';
import { User } from '../types';
import { t } from '../localization';
import { ConciergeContext } from '../components/ConciergeDesk';
import { getCorridorTheme, isFrench } from '../corridorTheme';

interface ForgeDeal {
  id: string;
  titleEn: string;
  titleFr: string;
  target: number;
  current: number;
  rewardEn: string;
  rewardFr: string;
  category: 'utility' | 'crypto' | 'capital';
  expiresInEn: string;
  expiresInFr: string;
  gradient: string;
  accentText: string;
  iconBg: string;
  icon: React.ReactNode;
}

interface DealForgeProps {
  user: User;
  onOpenConcierge?: (ctx?: ConciergeContext) => void;
  onNotify?: (msg: string, tone?: 'success' | 'info' | 'warning') => void;
}

const DealForge: React.FC<DealForgeProps> = ({ user, onOpenConcierge, onNotify }) => {
  const theme = getCorridorTheme(user.country);
  const fr = isFrench(user.country);

  const [activeCategory, setActiveCategory] = useState<'all' | 'utility' | 'crypto' | 'capital'>('all');
  const [joinedDeals, setJoinedDeals] = useState<string[]>([]);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newForge, setNewForge] = useState({
    title: '',
    reward: fr ? '4% Cashback Collectif' : '4% Group Cashback',
    category: 'utility' as 'utility' | 'crypto' | 'capital',
    target: '100',
  });

  const [deals, setDeals] = useState<ForgeDeal[]>([
    {
      id: 'd1',
      titleEn: user.country === 'Ghana' ? 'Accra ECG Light Pool' : 'Lagos Light Pool',
      titleFr: 'Pool Énergie Dakar',
      target: 500,
      current: 412,
      rewardEn: user.country === 'Ghana' ? '5% Cashback on ECG Power' : '5% Cashback on IKEDC',
      rewardFr: '5% Remise Senelec',
      category: 'utility',
      expiresInEn: '02h 14m left',
      expiresInFr: '02h 14m restantes',
      gradient: 'from-amber-500 to-orange-600',
      accentText: 'text-amber-700',
      iconBg: 'bg-amber-50 text-amber-700',
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
          <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
        </svg>
      ),
    },
    {
      id: 'd3',
      titleEn: 'BTC Flash Raid',
      titleFr: 'Raid Flash BTC',
      target: 25,
      current: 18.4,
      rewardEn: '+0.5% Better Sell Rate',
      rewardFr: '+0,5% Meilleur Taux de Vente',
      category: 'crypto',
      expiresInEn: '12m 04s left',
      expiresInFr: '12m 04s restantes',
      gradient: 'from-rose-600 to-fuchsia-600',
      accentText: 'text-rose-700',
      iconBg: 'bg-rose-50 text-rose-700',
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 8v8" />
          <path d="M8 12h8" />
        </svg>
      ),
    },
    {
      id: 'd4',
      titleEn: 'Dakar Merchant Syndicate',
      titleFr: 'Syndicat Marchands Dakar',
      target: 20,
      current: 14,
      rewardEn: '-2% Loan Interest Rate',
      rewardFr: '-2% sur le Taux de Crédit',
      category: 'capital',
      expiresInEn: '1d 04h left',
      expiresInFr: '1j 04h restantes',
      gradient: 'from-emerald-600 to-teal-600',
      accentText: 'text-emerald-700',
      iconBg: 'bg-emerald-50 text-emerald-700',
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
        </svg>
      ),
    },
  ]);

  const handleJoin = (deal: ForgeDeal) => {
    if (joinedDeals.includes(deal.id)) return;
    const title = fr ? deal.titleFr : deal.titleEn;
    const reward = fr ? deal.rewardFr : deal.rewardEn;
    setJoinedDeals(prev => [...prev, deal.id]);
    setDeals(prev =>
      prev.map(d => (d.id === deal.id ? { ...d, current: Math.min(d.target, Number((d.current + 1).toFixed(1))) } : d))
    );
    onNotify?.(
      fr
        ? `Vous avez rejoint « ${title} » ! Récompense (${reward}) verrouillée.`
        : `You joined "${title}"! Reward (${reward}) locked in.`,
      'success'
    );
  };

  const handleCreateForge = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newForge.title.trim()) return;
    const styleByCat = {
      utility: { gradient: 'from-amber-500 to-orange-600', accentText: 'text-amber-700', iconBg: 'bg-amber-50 text-amber-700' },
      crypto: { gradient: 'from-rose-600 to-fuchsia-600', accentText: 'text-rose-700', iconBg: 'bg-rose-50 text-rose-700' },
      capital: { gradient: 'from-emerald-600 to-teal-600', accentText: 'text-emerald-700', iconBg: 'bg-emerald-50 text-emerald-700' },
    }[newForge.category];

    const rewardVal = newForge.reward.trim() || (fr ? '3% Remise Collective' : '3% Group Rebate');
    const created: ForgeDeal = {
      id: 'forge_' + Date.now(),
      titleEn: newForge.title.trim(),
      titleFr: newForge.title.trim(),
      target: Math.max(5, parseInt(newForge.target, 10) || 50),
      current: 1,
      rewardEn: rewardVal,
      rewardFr: rewardVal,
      category: newForge.category,
      expiresInEn: '24h 00m left',
      expiresInFr: '24h 00m restantes',
      ...styleByCat,
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
          <path d="m12 12 8-4-8-4-8 4 8 4Z" />
          <path d="m20 12-8 4-8-4" />
          <path d="m20 16-8 4-8-4" />
        </svg>
      ),
    };
    setDeals(prev => [created, ...prev]);
    setJoinedDeals(prev => [...prev, created.id]);
    setIsCreateModalOpen(false);
    setNewForge({
      title: '',
      reward: fr ? '4% Cashback Collectif' : '4% Group Cashback',
      category: 'utility',
      target: '100',
    });
    onNotify?.(
      fr
        ? `Votre syndicat « ${created.titleFr} » est maintenant actif !`
        : `Your custom syndicate "${created.titleEn}" is now live!`,
      'success'
    );
  };

  const visibleDeals = activeCategory === 'all' ? deals : deals.filter(d => d.category === activeCategory);

  return (
    <div className="space-y-9 pb-12">
      {/* CORRIDOR FLAG-THEMED HERO */}
      <header className={`relative py-10 px-7 md:px-11 overflow-hidden rounded-3xl bg-gradient-to-br ${theme.heroGradient} text-white ${theme.heroShadow} border ${theme.heroBorder}`}>
        <div className="absolute top-0 left-0 right-0 h-1.5" style={{ background: theme.topStripeGradient }} />
        <div className={`absolute -right-20 -top-20 w-80 h-80 rounded-full ${theme.heroGlowPrimary} blur-3xl pointer-events-none`} />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <p className={`text-xs font-semibold ${theme.heroLabelText}`}>
              {t('forge_syndicate', user.country)} · {fr ? 'Pouvoir d’Achat Collectif' : 'Group Buying Power'}
            </p>
            <h1 className="font-display text-4xl md:text-5xl font-bold leading-tight">{t('forge_title', user.country)}</h1>
            <p className={`text-sm md:text-base ${theme.heroMetaText} leading-relaxed`}>
              {fr
                ? 'Regroupez vos factures, ordres crypto et crédits marchands avec des milliers de membres vérifiés pour débloquer des tarifs institutionnels.'
                : 'Pool your bills, crypto orders, and merchant credit with thousands of verified members to unlock institutional rates.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => setIsCreateModalOpen(true)}
              className={`px-6 py-3.5 ${theme.heroCta} rounded-xl font-bold text-xs transition-all`}
            >
              + {fr ? 'Initialiser Ma Forge' : 'Initialize My Forge'}
            </button>
            {onOpenConcierge && (
              <button
                onClick={() =>
                  onOpenConcierge({ topic: fr ? 'Forge des Deals & Syndicats' : 'Deal Forge & Syndicates' })
                }
                className="px-5 py-3.5 bg-white/10 hover:bg-white/15 border border-white/15 text-white rounded-xl font-semibold text-xs transition-all"
              >
                {fr ? 'Support Syndicat' : 'Syndicate Support'}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* CATEGORY FILTER BAR */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'all', label: fr ? 'Tous les Pools Actifs' : 'All Active Pools' },
              { id: 'utility', label: fr ? 'Remises Factures' : 'Utility Rebates' },
              { id: 'crypto', label: fr ? 'Raids Crypto' : 'Crypto Raids' },
              { id: 'capital', label: fr ? 'Capital Marchand' : 'Merchant Capital' },
            ] as const
          ).map(cat => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeCategory === cat.id
                  ? theme.activePill
                  : 'bg-white border border-[#EAE4D8] text-slate-600 hover:text-slate-900'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
        <p className="text-xs text-slate-500">
          {fr
            ? `${joinedDeals.length} syndicat${joinedDeals.length > 1 ? 's' : ''} actif${joinedDeals.length > 1 ? 's' : ''} rejoint${joinedDeals.length > 1 ? 's' : ''}`
            : `${joinedDeals.length} active syndicate${joinedDeals.length === 1 ? '' : 's'} joined`}
        </p>
      </div>

      {/* SYNDICATE DEAL CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {visibleDeals.map(deal => {
          const isJoined = joinedDeals.includes(deal.id);
          const pct = Math.min(100, Math.round((deal.current / Math.max(1, deal.target)) * 100));
          const title = fr ? deal.titleFr : deal.titleEn;
          const reward = fr ? deal.rewardFr : deal.rewardEn;
          const expiresIn = fr ? deal.expiresInFr : deal.expiresInEn;
          return (
            <div
              key={deal.id}
              className="bg-white p-7 rounded-3xl border border-[#EAE4D8] shadow-sm hover:shadow-md transition-all flex flex-col"
            >
              <div className="flex justify-between items-start mb-6">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${deal.iconBg}`}>
                  {deal.icon}
                </div>
                <span className={`font-mono-num text-xs font-semibold ${theme.primaryText}`}>{expiresIn}</span>
              </div>

              <div className="flex-1 space-y-2">
                <h3 className="font-display text-2xl font-bold text-slate-900">{title}</h3>
                <p className={`text-sm font-bold ${deal.accentText}`}>{reward}</p>
              </div>

              <div className="mt-7 space-y-2">
                <div className="flex justify-between text-xs text-slate-500">
                  <span className="font-medium">{t('forge_power', user.country)}</span>
                  <span className="font-mono-num font-bold text-slate-800">
                    {deal.current}/{deal.target} {t('forge_members', user.country)}
                  </span>
                </div>
                <div className="h-2.5 bg-[#F2EDE3] rounded-full overflow-hidden">
                  <div
                    className={`h-full bg-gradient-to-r ${theme.progressGradient} rounded-full transition-all duration-700`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              <button
                onClick={() => handleJoin(deal)}
                className={`w-full mt-6 py-3.5 rounded-xl font-bold text-xs transition-all active:scale-[0.98] ${
                  isJoined
                    ? `${theme.softBg} ${theme.primaryText} border ${theme.softBorder}`
                    : `${theme.primaryBg} ${theme.primaryHover} text-white`
                }`}
              >
                {isJoined
                  ? fr
                    ? 'Rejoint · Récompense Verrouillée'
                    : 'Joined · Reward Locked'
                  : t('forge_join', user.country)}
              </button>
            </div>
          );
        })}
      </div>

      {/* CREATE YOUR OWN FORGE CTA */}
      <section className={`relative overflow-hidden ${theme.softBg} p-8 md:p-12 rounded-3xl border ${theme.softBorder} text-center space-y-5`}>
        <div className="absolute top-0 left-0 right-0 h-1" style={{ background: theme.topStripeGradient }} />
        <h2 className="font-display text-3xl md:text-4xl font-bold text-slate-900">{t('forge_maker', user.country)}</h2>
        <p className="text-slate-600 text-sm md:text-base max-w-xl mx-auto leading-relaxed">
          {fr
            ? 'Vous connaissez un commerçant, un fournisseur ou une résidence pas encore forgée ? Lancez votre propre syndicat et percevez une commission.'
            : 'Found a merchant, utility provider, or estate biller we haven’t forged yet? Start your own syndicate and earn community commission.'}
        </p>
        <button
          onClick={() => setIsCreateModalOpen(true)}
          className={`${theme.primaryBg} ${theme.primaryHover} text-white px-8 py-3.5 rounded-xl font-bold text-xs shadow-md transition-all active:scale-[0.98]`}
        >
          {fr ? 'Initialiser Ma Forge' : 'Initialize My Forge'}
        </button>
      </section>

      {/* CREATE FORGE MODAL */}
      {isCreateModalOpen && (
        <div
          className="fixed inset-0 z-[180] bg-slate-950/75 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => setIsCreateModalOpen(false)}
        >
          <div
            className="relative overflow-hidden bg-white w-full max-w-md rounded-3xl p-8 shadow-2xl border border-[#EAE4D8] animate-in zoom-in-95"
            onClick={e => e.stopPropagation()}
          >
            <div className="absolute top-0 left-0 right-0 h-1.5" style={{ background: theme.topStripeGradient }} />
            <div className="flex justify-between items-start mb-6">
              <div>
                <h3 className="font-display text-2xl font-bold text-slate-900">
                  {fr ? 'Créer un Pool de Deals' : 'Create a Deal Pool'}
                </h3>
                <p className={`text-xs ${theme.primaryText} font-medium mt-0.5`}>
                  {fr ? 'Garanti par le Séquestre Syndicat Zynctra' : 'Backed by Zynctra Syndicate Escrow'}
                </p>
              </div>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="p-2 text-slate-400 hover:text-slate-900 rounded-xl hover:bg-slate-100"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleCreateForge} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">
                  {fr ? 'Titre du Pool' : 'Pool Title'}
                </label>
                <input
                  required
                  value={newForge.title}
                  onChange={e => setNewForge({ ...newForge, title: e.target.value })}
                  placeholder={fr ? 'ex. Collectif Énergie Almadies Dakar' : 'e.g. Lekki Estate Power Collective'}
                  className={`w-full bg-[#FAF8F4] border border-[#E5DFD3] rounded-xl px-4 py-3 text-sm outline-none ${theme.ringFocus}`}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">
                    {fr ? 'Catégorie' : 'Category'}
                  </label>
                  <select
                    value={newForge.category}
                    onChange={e => setNewForge({ ...newForge, category: e.target.value as any })}
                    className={`w-full bg-[#FAF8F4] border border-[#E5DFD3] rounded-xl px-3.5 py-3 text-sm outline-none ${theme.ringFocus}`}
                  >
                    <option value="utility">{fr ? 'Remises Factures' : 'Utility Rebates'}</option>
                    <option value="crypto">{fr ? 'Raids Crypto' : 'Crypto Raids'}</option>
                    <option value="capital">{fr ? 'Capital Marchand' : 'Merchant Capital'}</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">
                    {fr ? 'Objectif Membres' : 'Target Members'}
                  </label>
                  <input
                    type="number"
                    min="5"
                    value={newForge.target}
                    onChange={e => setNewForge({ ...newForge, target: e.target.value })}
                    className={`w-full bg-[#FAF8F4] border border-[#E5DFD3] rounded-xl px-4 py-3 text-sm font-mono-num outline-none ${theme.ringFocus}`}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">
                  {fr ? 'Récompense Collective Cible' : 'Target Group Reward'}
                </label>
                <input
                  required
                  value={newForge.reward}
                  onChange={e => setNewForge({ ...newForge, reward: e.target.value })}
                  placeholder={fr ? 'ex. 5% Remise Senelec' : 'e.g. 5% Utility Cashback'}
                  className={`w-full bg-[#FAF8F4] border border-[#E5DFD3] rounded-xl px-4 py-3 text-sm outline-none ${theme.ringFocus}`}
                />
              </div>

              <button
                type="submit"
                className={`w-full py-3.5 ${theme.primaryBg} ${theme.primaryHover} text-white rounded-xl font-bold text-sm shadow-md transition-all mt-2`}
              >
                {fr ? 'Lancer le Pool Syndicat' : 'Launch Syndicate Pool'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DealForge;
