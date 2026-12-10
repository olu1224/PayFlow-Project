import React, { useState } from 'react';
import { User, BudgetGoal } from '../types';
import { generateBudgetStrategy } from '../geminiService';
import { ConciergeContext } from '../components/ConciergeDesk';
import { getCorridorTheme, pickLang } from '../corridorTheme';

interface BudgetPageProps {
  user: User;
  goals: BudgetGoal[];
  onAddGoal: (goal: Omit<BudgetGoal, 'id'>) => void;
  onUpdateGoal?: (goalId: string, amount: number) => void;
  onUpdateUserWealth?: (updates: Partial<User['wealth']>) => void;
  onNewTransaction: (amount: number, name: string, category: string) => void;
  onOpenConcierge?: (ctx?: ConciergeContext) => void;
  onNotify?: (msg: string, tone?: 'success' | 'info' | 'warning') => void;
}

const FINTECH_PARTNERS: Record<string, { name: string; monogram: string; accent: string; desc: string; type: 'savings' | 'investment' }[]> = {
  Nigeria: [
    { name: 'PiggyVest', monogram: 'PV', accent: 'bg-blue-100 text-blue-800', desc: 'Safelock & Flex Naira savings', type: 'savings' },
    { name: 'Cowrywise', monogram: 'CW', accent: 'bg-indigo-100 text-indigo-800', desc: 'Automated mutual funds & plans', type: 'savings' },
    { name: 'Bamboo', monogram: 'BB', accent: 'bg-emerald-100 text-emerald-800', desc: 'US equities & dollar assets', type: 'investment' },
    { name: 'FairMoney', monogram: 'FM', accent: 'bg-teal-100 text-teal-800', desc: 'High-yield savings & credit', type: 'savings' },
  ],
  Ghana: [
    { name: 'Zeepay', monogram: 'ZP', accent: 'bg-amber-100 text-amber-800', desc: 'Mobile money & remittances', type: 'savings' },
    { name: 'Hubtel', monogram: 'HB', accent: 'bg-emerald-100 text-emerald-800', desc: 'Everyday payments & savings', type: 'savings' },
  ],
  Senegal: [
    { name: 'Wave', monogram: 'WV', accent: 'bg-sky-100 text-sky-800', desc: 'Paiements mobiles à frais réduits', type: 'savings' },
    { name: 'Orange Money', monogram: 'OM', accent: 'bg-orange-100 text-orange-800', desc: 'Portefeuille mobile régional', type: 'savings' },
    { name: 'Free Money', monogram: 'FM', accent: 'bg-rose-100 text-rose-800', desc: 'Épargne et transferts rapides', type: 'savings' },
  ],
};

const GOAL_COLORS = [
  { label: 'Emerald', cls: 'bg-emerald-600' },
  { label: 'Sapphire', cls: 'bg-blue-600' },
  { label: 'Amber', cls: 'bg-amber-500' },
  { label: 'Berry', cls: 'bg-rose-600' },
  { label: 'Amethyst', cls: 'bg-violet-600' },
];

const BudgetPage: React.FC<BudgetPageProps> = ({
  user,
  goals,
  onAddGoal,
  onUpdateGoal,
  onNewTransaction,
  onUpdateUserWealth,
  onOpenConcierge,
  onNotify,
}) => {
  const [loading, setLoading] = useState(false);
  const [strategy, setStrategy] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [connectingPlatform, setConnectingPlatform] = useState<string | null>(null);
  const [newGoal, setNewGoal] = useState({ title: '', target: '', color: 'bg-emerald-600' });
  const [activeTab, setActiveTab] = useState<'goals' | 'strategy' | 'wealth'>('wealth');

  const theme = getCorridorTheme(user.country);
  const fr = (en: string, frText: string) => pickLang(user.country, en, frText);
  const corridorLabel = user.country === 'Senegal' ? theme.corridorName.fr : theme.corridorName.en;

  const wealth = user.wealth || {
    emergencyFund: { tier1: 50000, tier2: 0, target: 250000 },
    dollarFund: { balanceUsd: 0, investedNaira: 0 },
    connectedPlatforms: [],
  };

  const currencySymbol = user.currency === 'NGN' ? '₦' : user.currency === 'GHS' ? 'GH₵' : 'CFA';
  const partners = FINTECH_PARTNERS[user.country] || [];

  const getStrategy = async () => {
    setLoading(true);
    setActiveTab('strategy');
    try {
      const res = await generateBudgetStrategy(goals, user.balance, user.currency, user.country);
      setStrategy(res);
    } catch (e) {
      console.error(e);
      onNotify?.(
        fr('Could not synthesize wealth plan right now. Please retry.', 'Impossible de générer votre plan patrimoine pour le moment. Veuillez réessayer.'),
        'warning'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleAddGoal = () => {
    if (!newGoal.title.trim() || !newGoal.target) return;
    onAddGoal({
      title: newGoal.title.trim(),
      target: parseFloat(newGoal.target),
      current: 0,
      color: newGoal.color,
    });
    setShowAdd(false);
    setNewGoal({ title: '', target: '', color: 'bg-emerald-600' });
  };

  const handleContributeToGoal = (goal: BudgetGoal, amt: number) => {
    if (user.balance < amt) {
      onNotify?.(
        fr('Insufficient funds in your main vault to fund this goal.', 'Solde insuffisant dans votre coffre principal pour alimenter cet objectif.'),
        'warning'
      );
      return;
    }
    if (onUpdateGoal) {
      onUpdateGoal(goal.id, amt);
      onNewTransaction(-amt, fr(`Saved for: ${goal.title}`, `Épargne : ${goal.title}`), fr('Savings', 'Épargne'));
    }
  };

  const handleMoveToEmergency = (amt: number, tier: 1 | 2) => {
    if (user.balance < amt) {
      onNotify?.(
        fr('Insufficient vault balance for this safety-net transfer.', 'Solde insuffisant pour ce transfert vers votre fonds d’urgence.'),
        'warning'
      );
      return;
    }
    const updatedEF = { ...wealth.emergencyFund };
    if (tier === 1) updatedEF.tier1 += amt;
    else updatedEF.tier2 += amt;

    if (onUpdateUserWealth) {
      onUpdateUserWealth({ emergencyFund: updatedEF });
      onNewTransaction(
        -amt,
        fr(`Transfer to Safety Net (Tier ${tier})`, `Transfert Fonds d’Urgence (Niveau ${tier})`),
        fr('Savings', 'Épargne')
      );
    }
  };

  const handleDollarHedge = (localAmt: number) => {
    if (user.balance < localAmt) {
      onNotify?.(
        fr('Insufficient vault balance for this USD hedge conversion.', 'Solde insuffisant pour cette conversion en réserve USD.'),
        'warning'
      );
      return;
    }
    const rate = user.currency === 'GHS' ? 15.4 : user.currency === 'XOF' ? 615 : 1600;
    const usd = localAmt / rate;
    const updatedDF = {
      balanceUsd: wealth.dollarFund.balanceUsd + usd,
      investedNaira: wealth.dollarFund.investedNaira + localAmt,
    };

    if (onUpdateUserWealth) {
      onUpdateUserWealth({ dollarFund: updatedDF });
      onNewTransaction(
        -localAmt,
        fr('Hedge: Dollar Fund Purchase', 'Protection : Achat Réserve USD'),
        fr('Investment', 'Investissement')
      );
    }
  };

  const handleConnectFintech = async (name: string) => {
    if (wealth.connectedPlatforms.includes(name)) return;
    setConnectingPlatform(name);
    await new Promise(r => setTimeout(r, 1200));
    if (onUpdateUserWealth) {
      onUpdateUserWealth({ connectedPlatforms: [...wealth.connectedPlatforms, name] });
      onNotify?.(
        fr(`${name} linked to your Money Hub.`, `${name} connecté à votre Coffre Épargne.`),
        'success'
      );
    }
    setConnectingPlatform(null);
  };

  const emergencyTotal = wealth.emergencyFund.tier1 + wealth.emergencyFund.tier2;
  const emergencyPct = Math.min(100, Math.round((emergencyTotal / Math.max(1, wealth.emergencyFund.target)) * 100));

  return (
    <div className="space-y-8 pb-12">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-5">
        <div>
          <p className={`text-xs font-semibold ${theme.primaryText}`}>
            {fr('Wealth Protection & Savings', 'Protection Patrimoniale & Épargne')} · {corridorLabel}
          </p>
          <h1 className="font-display text-3xl md:text-4xl font-bold text-slate-900 mt-1">
            {fr('Money Hub', 'Coffre Épargne')}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {fr(
              'Build your safety net, hedge against inflation in USD, and track custom goals.',
              'Constituez votre fonds d’urgence, protégez-vous contre l’inflation en USD et suivez vos objectifs.'
            )}
          </p>
        </div>

        <div className="flex bg-white p-1.5 rounded-2xl border border-[#EAE4D8] shadow-sm self-start md:self-auto">
          {(
            [
              { id: 'wealth', label: fr('My Wealth', 'Mon Patrimoine') },
              { id: 'goals', label: fr(`Custom Goals (${goals.length})`, `Objectifs (${goals.length})`) },
              { id: 'strategy', label: fr('AI Wealth Plan', 'Plan IA') },
            ] as const
          ).map(tab => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-xl font-bold text-xs transition-all ${
                activeTab === tab.id ? `${theme.primaryBg} text-white shadow-sm` : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </header>

      {activeTab === 'wealth' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          <div className="lg:col-span-8 space-y-7">
            {/* TIERED SAFETY NET */}
            <section className="bg-white p-7 md:p-8 rounded-3xl border border-[#EAE4D8] shadow-sm space-y-7">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className={`text-xs font-semibold ${theme.primaryText}`}>
                    {fr('Tiered Emergency Reserve', 'Réserve d’Urgence Multi-Niveaux')}
                  </p>
                  <h2 className="font-display text-2xl font-bold text-slate-900 mt-0.5">
                    {fr('Your Safety Net', 'Votre Filet de Sécurité')}
                  </h2>
                </div>
                <div className={`w-12 h-12 ${theme.softBg} ${theme.primaryText} rounded-2xl flex items-center justify-center shrink-0`}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  </svg>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="p-6 bg-emerald-50/55 rounded-2xl border border-emerald-200/70 space-y-4">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-emerald-800">
                      {fr('Tier 1 · Instant Access', 'Niveau 1 · Accès Immédiat')}
                    </span>
                    <span className="text-emerald-700/80 font-medium">
                      {fr('Zero withdrawal fee', 'Retrait sans frais')}
                    </span>
                  </div>
                  <p className="font-mono-num text-3xl font-bold text-slate-900">
                    {currencySymbol}
                    {wealth.emergencyFund.tier1.toLocaleString()}
                  </p>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {fr(
                      'Liquid buffer for immediate medical, home, or travel needs.',
                      'Réserve liquide disponible instantanément pour les imprévus médicaux ou familiaux.'
                    )}
                  </p>
                  <button
                    type="button"
                    onClick={() => handleMoveToEmergency(10000, 1)}
                    className="w-full py-2.5 bg-white hover:bg-emerald-700 hover:text-white text-emerald-800 border border-emerald-300 rounded-xl font-bold text-xs transition-all"
                  >
                    + {fr('Add', 'Ajouter')} {currencySymbol}10,000
                  </button>
                </div>

                <div className="p-6 bg-teal-50/55 rounded-2xl border border-teal-200/70 space-y-4">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-teal-800">
                      {fr('Tier 2 · Growth Lock', 'Niveau 2 · Épargne Croissance')}
                    </span>
                    <span className="text-teal-700/80 font-medium">
                      {fr('10%–15% p.a.', '10 %–15 % / an')}
                    </span>
                  </div>
                  <p className="font-mono-num text-3xl font-bold text-slate-900">
                    {currencySymbol}
                    {wealth.emergencyFund.tier2.toLocaleString()}
                  </p>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {fr(
                      'Compounding reserve built for long-term family & business stability.',
                      'Réserve rémunérée conçue pour la stabilité familiale et professionnelle.'
                    )}
                  </p>
                  <button
                    type="button"
                    onClick={() => handleMoveToEmergency(20000, 2)}
                    className="w-full py-2.5 bg-white hover:bg-teal-700 hover:text-white text-teal-800 border border-teal-300 rounded-xl font-bold text-xs transition-all"
                  >
                    + {fr('Add', 'Ajouter')} {currencySymbol}20,000
                  </button>
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="flex justify-between items-baseline text-xs">
                  <span className="font-semibold text-slate-600">
                    {fr('Progress to', 'Progression vers l’objectif de')} {currencySymbol}
                    {wealth.emergencyFund.target.toLocaleString()}
                  </span>
                  <span className={`font-mono-num font-bold ${theme.primaryText}`}>{emergencyPct}%</span>
                </div>
                <div className="h-3 bg-[#F1EDE4] rounded-full overflow-hidden">
                  <div
                    className={`h-full bg-gradient-to-r ${theme.progressGradient} rounded-full transition-all duration-700`}
                    style={{ width: `${emergencyPct}%` }}
                  />
                </div>
              </div>
            </section>

            {/* FLAG-ACCENTED DOLLAR INFLATION SHIELD */}
            <section className={`bg-gradient-to-br ${theme.heroGradient} p-7 md:p-9 rounded-3xl text-white relative overflow-hidden shadow-xl border ${theme.heroBorder}`}>
              <div className="absolute inset-x-0 top-0 h-1" style={{ background: theme.topStripeGradient }} />
              <div className={`absolute -top-20 -right-16 w-64 h-64 ${theme.heroGlowPrimary} rounded-full blur-3xl pointer-events-none`} />
              <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-7 items-center">
                <div className="space-y-4">
                  <p className={`text-xs font-semibold ${theme.heroLabelText}`}>
                    {fr('Inflation Shield · USD Treasury Reserve', 'Bouclier Inflation · Réserve Trésorerie USD')}
                  </p>
                  <h2 className="font-display text-3xl font-bold leading-tight">
                    {fr('Hedge Against Devaluation', 'Protégez Votre Pouvoir d’Achat')}
                  </h2>
                  <p className={`text-sm ${theme.heroMetaText} leading-relaxed`}>
                    {fr(
                      `Preserve your purchasing power by converting a portion of your ${user.currency} vault into a liquid US Dollar reserve.`,
                      `Sécurisez votre patrimoine en convertissant une partie de votre coffre ${user.currency} en réserve liquide en dollars US.`
                    )}
                  </p>
                  <button
                    type="button"
                    onClick={() => handleDollarHedge(50000)}
                    className={`px-6 py-3.5 rounded-xl font-bold text-xs transition-all active:scale-[0.98] ${theme.heroCta}`}
                  >
                    {fr(`Protect ${currencySymbol}50,000 into USD`, `Convertir ${currencySymbol}50 000 en USD`)}
                  </button>
                </div>

                <div className="bg-white/8 border border-white/15 p-7 rounded-2xl text-center space-y-1.5">
                  <p className={`text-xs font-medium ${theme.heroLabelText}`}>
                    {fr('Dollar Fund Balance', 'Solde du Fonds USD')}
                  </p>
                  <p className="font-mono-num text-4xl md:text-5xl font-bold text-white">
                    ${wealth.dollarFund.balanceUsd.toFixed(2)}
                  </p>
                  <p className="text-xs text-white/75 font-mono-num pt-1">
                    {fr('Cost basis:', 'Montant investi :')} {currencySymbol}
                    {wealth.dollarFund.investedNaira.toLocaleString()}
                  </p>
                </div>
              </div>
            </section>
          </div>

          {/* SIDEBAR: FINTECH PARTNERS & WEALTH ADVISOR */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white p-6 rounded-3xl border border-[#EAE4D8] shadow-sm space-y-5">
              <div>
                <h3 className="font-display text-xl font-bold text-slate-900">
                  {fr('Connect to Fintechs', 'Connecter vos Fintechs')}
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  {fr(
                    `Link your trusted savings & investment platforms in ${corridorLabel}.`,
                    `Reliez vos plateformes d’épargne et de paiement au ${corridorLabel}.`
                  )}
                </p>
              </div>

              <div className="space-y-2.5">
                {partners.map(p => {
                  const isConnected = wealth.connectedPlatforms.includes(p.name);
                  const isConnecting = connectingPlatform === p.name;
                  return (
                    <button
                      key={p.name}
                      type="button"
                      onClick={() => handleConnectFintech(p.name)}
                      disabled={isConnected || isConnecting}
                      className={`w-full flex items-center justify-between p-3.5 rounded-2xl border transition-all text-left ${
                        isConnected
                          ? 'bg-emerald-50/70 border-emerald-200'
                          : 'bg-[#FAF8F4] border-[#EAE4D8] hover:border-slate-400 hover:bg-white'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 ${
                            isConnected ? 'bg-emerald-700 text-white' : p.accent
                          }`}
                        >
                          {isConnected ? '✓' : p.monogram}
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-sm text-slate-900 truncate">{p.name}</p>
                          <p className="text-[11px] text-slate-500 truncate">
                            {isConnecting
                              ? fr('Linking account...', 'Connexion en cours...')
                              : isConnected
                              ? fr('Connected', 'Connecté')
                              : p.desc}
                          </p>
                        </div>
                      </div>
                      {isConnecting && (
                        <div className="w-4 h-4 border-2 border-teal-700 border-t-transparent rounded-full animate-spin shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              <p className="text-[11px] text-slate-500 pt-3 border-t border-[#F0ECE2]">
                {fr(
                  'Standing orders are available on all linked platforms.',
                  'Les virements permanents sont disponibles sur toutes les plateformes liées.'
                )}
              </p>
            </div>

            <div className={`bg-gradient-to-br ${theme.heroGradient} p-6 rounded-3xl text-white shadow-lg space-y-4`}>
              <h3 className="font-display text-xl font-bold">
                {fr('Need a Personal Wealth Plan?', 'Besoin d’un Plan Patrimonial ?')}
              </h3>
              <p className={`text-xs ${theme.heroMetaText} leading-relaxed`}>
                {fr(
                  'Generate a tailored allocation strategy with AI or chat with our regional wealth concierge.',
                  'Générez une stratégie d’allocation sur mesure avec notre IA ou échangez avec votre conseiller.'
                )}
              </p>
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={getStrategy}
                  className={`w-full py-3 rounded-xl font-bold text-xs transition-all ${theme.heroCta}`}
                >
                  {fr('Generate AI Wealth Plan', 'Générer mon Plan IA')}
                </button>
                {onOpenConcierge && (
                  <button
                    type="button"
                    onClick={() =>
                      onOpenConcierge({ topic: fr('Wealth Protection & Dollar Hedge', 'Protection Patrimoniale & USD') })
                    }
                    className="w-full py-2.5 bg-white/10 hover:bg-white/15 border border-white/15 text-white rounded-xl font-semibold text-xs transition-all"
                  >
                    {fr('Ask a Wealth Advisor', 'Parler à un Conseiller')}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'goals' && (
        <div className="bg-white p-7 md:p-9 rounded-3xl border border-[#EAE4D8] shadow-sm space-y-7">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold text-slate-900">
                {fr('Custom Savings Goals', 'Objectifs d’Épargne Personnalisés')}
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                {fr(
                  'Ring-fence funds for milestones without touching your daily spend.',
                  'Mettez de côté pour vos projets sans toucher à votre budget quotidien.'
                )}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAdd(!showAdd)}
              className={`px-5 py-2.5 ${theme.primaryBg} ${theme.primaryHover} text-white rounded-xl font-bold text-xs transition-all self-start sm:self-auto`}
            >
              {showAdd ? fr('Close Form', 'Fermer') : fr('+ New Goal', '+ Nouvel Objectif')}
            </button>
          </div>

          {showAdd && (
            <div className="bg-[#FAF8F4] p-6 rounded-2xl border border-[#EAE4D8] space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">
                    {fr('Goal Name', 'Nom de l’objectif')}
                  </label>
                  <input
                    placeholder={fr('e.g. Solar Backup Inverter', 'ex. Achat Véhicule ou Voyage')}
                    className={`w-full bg-white border border-[#E5DFD3] px-4 py-3 rounded-xl text-sm font-medium outline-none ${theme.ringFocus}`}
                    value={newGoal.title}
                    onChange={e => setNewGoal({ ...newGoal, title: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">
                    {fr(`Target Amount (${currencySymbol})`, `Montant cible (${currencySymbol})`)}
                  </label>
                  <input
                    type="number"
                    placeholder="250000"
                    className={`w-full bg-white border border-[#E5DFD3] px-4 py-3 rounded-xl text-sm font-mono-num font-semibold outline-none ${theme.ringFocus}`}
                    value={newGoal.target}
                    onChange={e => setNewGoal({ ...newGoal, target: e.target.value })}
                  />
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-600 mr-1">{fr('Accent:', 'Couleur :')}</span>
                  {GOAL_COLORS.map(c => (
                    <button
                      key={c.cls}
                      type="button"
                      onClick={() => setNewGoal({ ...newGoal, color: c.cls })}
                      title={c.label}
                      className={`w-6 h-6 rounded-full ${c.cls} transition-transform ${
                        newGoal.color === c.cls ? 'ring-2 ring-offset-2 ring-slate-900 scale-110' : ''
                      }`}
                    />
                  ))}
                </div>
                <div className="flex gap-2.5">
                  <button
                    type="button"
                    onClick={() => setShowAdd(false)}
                    className="px-4 py-2 text-xs font-semibold text-slate-500 hover:text-slate-900"
                  >
                    {fr('Cancel', 'Annuler')}
                  </button>
                  <button
                    type="button"
                    onClick={handleAddGoal}
                    className={`px-6 py-2.5 ${theme.primaryBg} ${theme.primaryHover} text-white rounded-xl font-bold text-xs transition-all`}
                  >
                    {fr('Create Goal', 'Créer l’objectif')}
                  </button>
                </div>
              </div>
            </div>
          )}

          {goals.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {goals.map(goal => {
                const pct = Math.min(100, Math.round((goal.current / Math.max(1, goal.target)) * 100));
                return (
                  <div key={goal.id} className="p-6 rounded-2xl bg-[#FAF8F4] border border-[#EAE4D8] space-y-4">
                    <div className="flex justify-between items-start gap-3">
                      <div>
                        <h4 className="font-bold text-lg text-slate-900">{goal.title}</h4>
                        <p className="font-mono-num text-xs text-slate-500 mt-0.5">
                          {currencySymbol}
                          {goal.current.toLocaleString()} {fr('of', 'sur')} {currencySymbol}
                          {goal.target.toLocaleString()}
                        </p>
                      </div>
                      <span className={`font-mono-num text-base font-bold ${theme.primaryText}`}>{pct}%</span>
                    </div>
                    <div className="h-2.5 bg-white rounded-full overflow-hidden border border-[#EAE4D8]">
                      <div className={`h-full ${goal.color} rounded-full transition-all duration-700`} style={{ width: `${pct}%` }} />
                    </div>
                    <div className="flex gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => handleContributeToGoal(goal, 5000)}
                        className="px-4 py-2 bg-white border border-[#E5DFD3] hover:border-slate-400 text-slate-800 rounded-xl text-xs font-bold transition-all"
                      >
                        + {fr('Add', 'Ajouter')} {currencySymbol}5k
                      </button>
                      <button
                        type="button"
                        onClick={() => handleContributeToGoal(goal, 20000)}
                        className="px-4 py-2 bg-white border border-[#E5DFD3] hover:border-slate-400 text-slate-800 rounded-xl text-xs font-bold transition-all"
                      >
                        + {fr('Add', 'Ajouter')} {currencySymbol}20k
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="py-14 text-center bg-[#FAF8F4] rounded-2xl border border-dashed border-[#E2DACB] space-y-3">
              <p className="font-display text-xl font-semibold text-slate-800">
                {fr('No savings goals yet', 'Aucun objectif d’épargne')}
              </p>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                {fr(
                  'Create your first goal—like Rent Reserve, Travel, or Business Inventory—and fund it in one tap.',
                  'Créez votre premier objectif — Loyer, Voyage ou Stock Pro — et alimentez-le en un geste.'
                )}
              </p>
              <button
                type="button"
                onClick={() => setShowAdd(true)}
                className={`px-5 py-2.5 ${theme.primaryBg} ${theme.primaryHover} text-white rounded-xl text-xs font-bold transition-all`}
              >
                {fr('Create Your First Goal', 'Créer mon premier objectif')}
              </button>
            </div>
          )}
        </div>
      )}

      {activeTab === 'strategy' && (
        <div className="bg-white rounded-3xl border border-[#EAE4D8] shadow-sm overflow-hidden">
          <div className={`bg-gradient-to-r ${theme.heroGradient} p-8 md:p-10 text-white relative`}>
            <div className="absolute inset-x-0 top-0 h-1" style={{ background: theme.topStripeGradient }} />
            <p className={`text-xs font-semibold ${theme.heroLabelText}`}>
              {fr('Personalized Advisory', 'Conseil Personnalisé')}
            </p>
            <h2 className="font-display text-3xl font-bold mt-1">
              {fr('AI Wealth Strategy', 'Stratégie Patrimoniale IA')}
            </h2>
            <p className={`text-sm ${theme.heroMetaText} mt-2 max-w-2xl`}>
              {fr(
                `Tailored allocation guidance factoring in ${corridorLabel} regional inflation, your emergency safety net, and active goals.`,
                `Conseils d’allocation sur mesure adaptés à l’économie au ${corridorLabel}, votre réserve d’urgence et vos objectifs actifs.`
              )}
            </p>
          </div>
          <div className="p-8 md:p-10">
            {loading ? (
              <div className="py-16 flex flex-col items-center gap-4">
                <div className="w-12 h-12 border-4 border-teal-100 border-t-teal-700 rounded-full animate-spin" />
                <p className="text-xs font-semibold text-slate-500">
                  {fr('Synthesizing your personalized wealth plan...', 'Élaboration de votre plan patrimonial personnalisé...')}
                </p>
              </div>
            ) : strategy ? (
              <div className="max-w-3xl space-y-5">
                <div className="space-y-3.5 text-slate-700 text-sm md:text-base leading-relaxed">
                  {strategy
                    .split('\n')
                    .filter(l => l.trim())
                    .map((line, i) => (
                      <p key={i} className={line.startsWith('*') ? 'pl-4 text-slate-800 font-medium' : ''}>
                        {line.replace(/^\*+\s*/, '• ')}
                      </p>
                    ))}
                </div>
                <div className="pt-4 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={getStrategy}
                    className={`px-6 py-3 ${theme.primaryBg} ${theme.primaryHover} text-white rounded-xl font-bold text-xs transition-all`}
                  >
                    {fr('Refresh Strategy', 'Actualiser la stratégie')}
                  </button>
                  {onOpenConcierge && (
                    <button
                      type="button"
                      onClick={() => onOpenConcierge({ topic: fr('Review AI Wealth Strategy', 'Révision Stratégie IA') })}
                      className="px-6 py-3 bg-[#FAF8F4] border border-[#E5DFD3] hover:border-slate-400 text-slate-800 rounded-xl font-semibold text-xs transition-all"
                    >
                      {fr('Discuss with Concierge', 'Discuter avec un Conseiller')}
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="py-14 text-center space-y-4">
                <p className="font-display text-2xl font-semibold text-slate-900">
                  {fr('Ready when you are', 'Prêt quand vous l’êtes')}
                </p>
                <p className="text-sm text-slate-500 max-w-md mx-auto">
                  {fr(
                    'Generate a custom breakdown between emergency liquidity, USD hedging, and goal savings.',
                    'Générez une répartition personnalisée entre liquidité d’urgence, bouclier USD et épargne par objectif.'
                  )}
                </p>
                <button
                  type="button"
                  onClick={getStrategy}
                  className={`px-7 py-3.5 ${theme.primaryBg} ${theme.primaryHover} text-white rounded-xl font-bold text-xs transition-all shadow-md`}
                >
                  {fr('Generate My Strategy', 'Générer ma Stratégie')}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default BudgetPage;
