import React, { useState } from 'react';
import { User, AIAgent } from '../types';
import { getCorridorTheme, isFrench } from '../corridorTheme';

interface AiAgentsPageProps {
  user: User;
  agents: AIAgent[];
  setAgents: React.Dispatch<React.SetStateAction<AIAgent[]>>;
  onNotify?: (msg: string, tone?: 'success' | 'info' | 'warning') => void;
}

const AiAgentsPage: React.FC<AiAgentsPageProps> = ({ user, agents, setAgents, onNotify }) => {
  const theme = getCorridorTheme(user.country);
  const fr = isFrench(user.country);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newAgent, setNewAgent] = useState({ name: '', role: 'Personal Assistant', description: '' });

  const categories = [
    {
      id: 'home',
      title: fr ? 'Maison & Factures' : 'Home & Bills',
      accent: 'text-amber-800',
      badgeBg: 'bg-amber-50 text-amber-800 border-amber-200',
      activeBorder: 'border-amber-500',
      activeBtn: 'bg-amber-600 text-white',
      helpers: [
        {
          key: 'Power Sentry',
          title: fr ? 'Sentinelle Énergie' : 'Power Sentry',
          code: 'PW',
          desc: fr
            ? 'Recharge automatiquement votre compteur Senelec avant que le crédit ne s’épuise.'
            : 'Auto-tops up your electricity meter before units run low.',
          role: fr ? 'Assistant Factures' : 'Bill Helper',
          brief: fr
            ? 'Surveiller le solde électricité et recharger automatiquement.'
            : 'Monitor electricity balance and recharge automatically.',
        },
        {
          key: 'Show Saver',
          title: fr ? 'Garde TV' : 'Show Saver',
          code: 'TV',
          desc: fr
            ? 'Renouvelle Canal+ / DSTV un jour avant l’échéance pour ne manquer aucun match.'
            : 'Renews DSTV / Canal+ one day ahead so you never miss live matches.',
          role: fr ? 'Assistant TV' : 'TV Helper',
          brief: fr
            ? 'Renouveler automatiquement l’abonnement TV 24h avant expiration.'
            : 'Automatically renew TV subscription 24h before expiry.',
        },
        {
          key: 'Water Watcher',
          title: fr ? 'Veille Eau' : 'Water Watcher',
          code: 'WT',
          desc: fr
            ? 'Règle vos factures d’eau SEN’EAU mensuelles à la date de votre choix.'
            : 'Settles monthly municipal water bills on your chosen date.',
          role: fr ? 'Assistant Maison' : 'Home Helper',
          brief: fr
            ? 'Payer la facture d’eau mensuelle le dernier vendredi du mois.'
            : 'Pay monthly water bill on the last Friday of each month.',
        },
      ],
    },
    {
      id: 'wealth',
      title: fr ? 'Faire Fructifier l’Épargne' : 'Growing Wealth',
      accent: 'text-emerald-800',
      badgeBg: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      activeBorder: 'border-emerald-500',
      activeBtn: 'bg-emerald-700 text-white',
      helpers: [
        {
          key: 'Round-Up Save',
          title: fr ? 'Épargne Arrondie' : 'Round-Up Save',
          code: 'RU',
          desc: fr
            ? 'Verse la petite monnaie de vos factures quotidiennes directement dans votre épargne.'
            : 'Sweeps spare change from everyday bills straight into your savings.',
          role: fr ? 'Assistant Épargne' : 'Savings Helper',
          brief: fr
            ? 'Arrondir les achats et transférer le surplus vers Espace Argent.'
            : 'Round up purchases and route surplus into Money Hub.',
        },
        {
          key: 'Rainy Day Guard',
          title: fr ? 'Bouclier Imprévus' : 'Rainy Day Guard',
          code: 'RD',
          desc: fr
            ? 'Transfère chaque jour un petit montant vers votre fonds de sécurité.'
            : 'Moves small daily increments into your Tier 1 safety net.',
          role: fr ? 'Assistant Épargne' : 'Savings Helper',
          brief: fr
            ? 'Transférer un petit montant quotidien vers le Fonds d’Urgence.'
            : 'Transfer a small daily amount to Emergency Fund.',
        },
        {
          key: 'Smart Market Watch',
          title: fr ? 'Veille Marché' : 'Smart Market Watch',
          code: 'MW',
          desc: fr
            ? 'Suit les cours BTC, ETH & USD et vous alerte aux meilleurs points d’entrée.'
            : 'Monitors BTC, ETH & USD rates and notifies you at target entry points.',
          role: fr ? 'Assistant Marché' : 'Market Helper',
          brief: fr
            ? 'Alerter lors des meilleures fenêtres crypto et USD.'
            : 'Alert on favorable crypto & USD conversion windows.',
        },
      ],
    },
    {
      id: 'biz',
      title: fr ? 'Travail & Entreprise' : 'Work & Business',
      accent: 'text-blue-800',
      badgeBg: 'bg-blue-50 text-blue-800 border-blue-200',
      activeBorder: 'border-blue-500',
      activeBtn: 'bg-blue-700 text-white',
      helpers: [
        {
          key: 'Invoice Nudger',
          title: fr ? 'Relance Factures' : 'Invoice Nudger',
          code: 'IN',
          desc: fr
            ? 'Envoie des rappels courtois avant l’échéance des factures clients.'
            : 'Sends polite reminders before client invoices become overdue.',
          role: fr ? 'Assistant Pro' : 'Business Helper',
          brief: fr
            ? 'Rappeler aux clients les échéances de factures à venir.'
            : 'Remind clients ahead of invoice due dates.',
        },
        {
          key: 'Payroll Runner',
          title: fr ? 'Pilote Paie' : 'Payroll Runner',
          code: 'PR',
          desc: fr
            ? 'Prépare automatiquement votre lot de salaires récurrents le 25 de chaque mois.'
            : 'Prepares your recurring team salary batch on the 25th monthly.',
          role: fr ? 'Assistant Travail' : 'Work Helper',
          brief: fr
            ? 'Préparer automatiquement les salaires mensuels de l’équipe.'
            : 'Queue monthly staff salaries automatically.',
        },
      ],
    },
  ];

  const handleToggleHelper = (nameKey: string, displayLabel: string, role: string, description: string) => {
    const existing = agents.find(a => a.name === nameKey);
    if (existing) {
      setAgents(prev => prev.filter(a => a.name !== nameKey));
      onNotify?.(fr ? `« ${displayLabel} » mis en pause.` : `Paused "${displayLabel}".`, 'info');
      return;
    }

    const agent: AIAgent = {
      id: Math.random().toString(36).substring(2, 11),
      name: nameKey,
      role,
      status: 'deploying',
      description,
    };

    setAgents(prev => [agent, ...prev]);

    setTimeout(() => {
      setAgents(current => current.map(a => (a.id === agent.id ? { ...a, status: 'active' } : a)));
      onNotify?.(
        fr ? `« ${displayLabel} » est maintenant actif pour vous.` : `"${displayLabel}" is now active and working for you.`,
        'success'
      );
    }, 900);
  };

  const activateAll = () => {
    let idx = 0;
    categories.forEach(cat => {
      cat.helpers.forEach(h => {
        if (!agents.find(a => a.name === h.key)) {
          const delay = idx * 180;
          idx += 1;
          setTimeout(() => handleToggleHelper(h.key, h.title, h.role, h.brief), delay);
        }
      });
    });
  };

  return (
    <div className="space-y-9 pb-12">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-5">
        <div>
          <p className={`text-xs font-semibold ${theme.primaryText}`}>
            {fr ? 'Routines Financières Automatisées' : 'Automated Financial Routines'}
          </p>
          <h1 className="font-display text-3xl md:text-4xl font-bold text-slate-900 mt-1">
            {fr ? 'Assistants Intelligents' : 'Smart Helpers'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {fr
              ? 'Des automatisations fiables qui règlent vos factures, mettent de côté votre épargne et surveillent les marchés.'
              : 'Thoughtful automations that pay bills, sweep savings, and watch markets in the background.'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={() => setIsModalOpen(true)}
            className="px-5 py-2.5 bg-white border border-[#E5DFD3] hover:border-slate-400 text-slate-800 rounded-xl font-bold text-xs transition-all"
          >
            + {fr ? 'Assistant Personnalisé' : 'Custom Helper'}
          </button>
          <button
            onClick={activateAll}
            className={`px-5 py-2.5 ${theme.primaryBg} ${theme.primaryHover} text-white rounded-xl font-bold text-xs shadow-md transition-all`}
          >
            {fr ? 'Tout Activer' : 'Turn On All Essentials'}
          </button>
        </div>
      </header>

      {/* SUMMARY HERO */}
      <section className={`relative overflow-hidden bg-gradient-to-br ${theme.heroGradient} p-7 md:p-9 rounded-3xl text-white ${theme.heroShadow} border ${theme.heroBorder} flex flex-col md:flex-row md:items-center justify-between gap-6`}>
        <div className="absolute top-0 left-0 right-0 h-1.5" style={{ background: theme.topStripeGradient }} />
        <div className="space-y-2 max-w-2xl">
          <p className={`text-xs font-semibold ${theme.heroLabelText}`}>
            {fr ? 'Tranquillité d’Esprit Totale' : 'Hands-Free Peace of Mind'}
          </p>
          <h2 className="font-display text-3xl font-bold">
            {fr ? 'Définissez vos règles une fois — nous gérons le reste.' : 'Set your rules once—we handle the rest.'}
          </h2>
          <p className={`text-sm ${theme.heroMetaText} leading-relaxed`}>
            {fr
              ? 'Chaque Assistant Intelligent génère un reçu dans votre Historique et peut être mis en pause en un seul clic.'
              : 'Every Smart Helper sends a receipt to your History ledger and can be paused in a single click anytime.'}
          </p>
        </div>
        <div className="bg-white/10 border border-white/15 px-6 py-4 rounded-2xl text-center shrink-0">
          <p className={`font-mono-num text-3xl font-bold ${theme.heroLabelText}`}>
            {agents.filter(a => a.status === 'active').length}
          </p>
          <p className="text-xs text-white/80 mt-0.5">{fr ? 'Assistants Actifs' : 'Active Helpers'}</p>
        </div>
      </section>

      {/* HELPER CATEGORIES */}
      <div className="space-y-9">
        {categories.map(cat => (
          <div key={cat.id} className="space-y-4">
            <h3 className={`font-display text-2xl font-bold ${cat.accent}`}>{cat.title}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {cat.helpers.map(h => {
                const currentAgent = agents.find(a => a.name === h.key);
                const isActive = Boolean(currentAgent);
                return (
                  <div
                    key={h.key}
                    className={`bg-white p-6 rounded-3xl border-2 transition-all flex flex-col justify-between shadow-sm ${
                      isActive ? cat.activeBorder : 'border-[#EAE4D8] hover:border-slate-300'
                    }`}
                  >
                    <div>
                      <div className="flex justify-between items-center mb-5">
                        <span className={`w-11 h-11 rounded-2xl border flex items-center justify-center font-bold text-xs ${cat.badgeBg}`}>
                          {h.code}
                        </span>
                        <span className={`text-xs font-bold ${isActive ? 'text-emerald-700' : 'text-slate-400'}`}>
                          {!isActive
                            ? fr
                              ? 'Inactif'
                              : 'Off'
                            : currentAgent?.status === 'deploying'
                            ? fr
                              ? 'Démarrage...'
                              : 'Starting...'
                            : fr
                            ? 'Actif'
                            : 'Active'}
                        </span>
                      </div>
                      <h4 className="font-bold text-lg text-slate-900">{h.title}</h4>
                      <p className="text-xs text-slate-600 mt-2 mb-6 leading-relaxed">{h.desc}</p>
                    </div>

                    <button
                      onClick={() => handleToggleHelper(h.key, h.title, h.role, h.brief)}
                      className={`w-full py-3 rounded-xl font-bold text-xs transition-all ${
                        isActive
                          ? cat.activeBtn
                          : `bg-[#FAF8F4] border border-[#E5DFD3] text-slate-700 hover:bg-slate-900 hover:text-white`
                      }`}
                    >
                      {isActive
                        ? fr
                          ? 'Mettre en Pause'
                          : 'Pause Helper'
                        : fr
                        ? 'Activer l’Assistant'
                        : 'Activate Helper'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* CUSTOM HELPER MODAL */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-md"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            className="relative overflow-hidden bg-white w-full max-w-md rounded-3xl p-8 shadow-2xl border border-[#EAE4D8]"
            onClick={e => e.stopPropagation()}
          >
            <div className="absolute top-0 left-0 right-0 h-1.5" style={{ background: theme.topStripeGradient }} />
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="font-display text-2xl font-bold text-slate-900">
                  {fr ? 'Créer un Assistant' : 'Create Custom Helper'}
                </h2>
                <p className={`text-xs ${theme.primaryText} font-medium mt-0.5`}>
                  {fr ? 'Définissez votre propre règle automatique' : 'Define your own automated financial rule'}
                </p>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="p-2 text-slate-400 hover:text-slate-900 rounded-xl">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form
              onSubmit={e => {
                e.preventDefault();
                if (!newAgent.name.trim()) return;
                const cleanName = newAgent.name.trim();
                handleToggleHelper(
                  cleanName,
                  cleanName,
                  fr ? 'Assistant Personnel' : newAgent.role,
                  newAgent.description.trim()
                );
                setNewAgent({ name: '', role: 'Personal Assistant', description: '' });
                setIsModalOpen(false);
              }}
              className="space-y-4"
            >
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">
                  {fr ? 'Nom de l’Assistant' : 'Helper Name'}
                </label>
                <input
                  required
                  className={`w-full bg-[#FAF8F4] border border-[#E5DFD3] rounded-xl px-4 py-3 text-sm outline-none ${theme.ringFocus}`}
                  placeholder={fr ? 'ex. Épargne du Vendredi' : 'e.g. Friday Savings Sweep'}
                  value={newAgent.name}
                  onChange={e => setNewAgent({ ...newAgent, name: e.target.value })}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">
                  {fr ? 'Instructions' : 'Instructions'}
                </label>
                <textarea
                  required
                  rows={4}
                  className={`w-full bg-[#FAF8F4] border border-[#E5DFD3] rounded-xl px-4 py-3 text-sm outline-none ${theme.ringFocus} resize-none`}
                  placeholder={
                    fr
                      ? 'Décrivez quand et comment cet assistant doit agir pour vous...'
                      : 'Describe when and what this helper should handle for you...'
                  }
                  value={newAgent.description}
                  onChange={e => setNewAgent({ ...newAgent, description: e.target.value })}
                />
              </div>

              <button
                type="submit"
                className={`w-full ${theme.primaryBg} ${theme.primaryHover} text-white py-3.5 rounded-xl font-bold text-sm shadow-md`}
              >
                {fr ? 'Enregistrer & Activer' : 'Save & Activate Helper'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AiAgentsPage;
