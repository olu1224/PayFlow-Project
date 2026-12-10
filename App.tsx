import React, { useState, useEffect, useCallback } from 'react';
import TopBar from './components/TopBar';
import Dashboard from './pages/Dashboard';
import CryptoHub from './pages/CryptoHub';
import LoansPage from './pages/LoansPage';
import BudgetPage from './pages/BudgetPage';
import History from './pages/History';
import Settings from './pages/Settings';
import AboutPage from './pages/AboutPage';
import NearbyHub from './pages/NearbyHub';
import B2BPortal from './pages/B2BPortal';
import Membership from './pages/Membership';
import AiAgentsPage from './pages/AiAgentsPage';
import DealForge from './pages/DealForge';
import Onboarding from './pages/Onboarding';
import SecurityLock from './components/SecurityLock';
import AIChat from './components/AIChat';
import VoiceAssistant from './components/VoiceAssistant';
import ConciergeDesk, { ConciergeContext } from './components/ConciergeDesk';
import { User, Country, Currency, Transaction, BudgetGoal, CryptoAsset, AIAgent } from './types';
import { getCorridorTheme, pickLang } from './corridorTheme';

export interface Trade {
  id: string;
  asset: string;
  amount: number;
  priceUsd: number;
  type: 'buy' | 'sell' | 'withdraw';
  date: string;
  address?: string;
}

interface ToastMessage {
  id: number;
  text: string;
  tone: 'success' | 'info' | 'warning';
}

const formatTimestamp = (country: Country = 'Nigeria') => {
  return new Date().toLocaleString(country === 'Senegal' ? 'fr-FR' : undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const USD_FX_RATES: Record<Currency, number> = {
  NGN: 1600,
  GHS: 15.4,
  XOF: 615,
};

const safeParse = <T,>(raw: string | null, fallback: T): T => {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
};

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(() => {
    const parsed = safeParse<User | null>(localStorage.getItem('zynctra_user_session'), null);
    if (parsed && (!parsed.security || !parsed.preferences)) {
      return {
        ...parsed,
        security: {
          twoFactorEnabled: false,
          biometricsEnabled: true,
          hideBalances: false,
          lastLogin: new Date().toISOString(),
          pin: '123456',
          ...(parsed.security || {}),
        },
        preferences: {
          notifications: true,
          marketing: false,
          dailyLimit: 1000000,
          ...(parsed.preferences || {}),
        },
      };
    }
    return parsed;
  });

  const [isLocked, setIsLocked] = useState(() => {
    const lastUnlock = localStorage.getItem('zynctra_last_unlock');
    if (!lastUnlock) return true;
    const now = Date.now();
    const twentyFourHours = 24 * 60 * 60 * 1000;
    const parsed = parseInt(lastUnlock, 10);
    return isNaN(parsed) || now - parsed > twentyFourHours;
  });

  const [activeTab, setActiveTab] = useState('dashboard');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [goals, setGoals] = useState<BudgetGoal[]>([]);
  const [portfolio, setPortfolio] = useState<CryptoAsset[]>([]);
  const [trades, setTrades] = useState<Trade[]>([]);
  const [agents, setAgents] = useState<AIAgent[]>([]);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const [isAIChatOpen, setIsAIChatOpen] = useState(false);
  const [isVoiceAssistantOpen, setIsVoiceAssistantOpen] = useState(false);
  const [isConciergeOpen, setIsConciergeOpen] = useState(false);
  const [conciergeContext, setConciergeContext] = useState<ConciergeContext | null>(null);
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState(false);

  useEffect(() => {
    const onQuotaExceeded = () => setGmpQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  const activeCountry: Country = user?.country || 'Nigeria';
  const theme = getCorridorTheme(activeCountry);
  const fr = useCallback(
    (en: string, frText: string, countryOverride?: Country) =>
      pickLang(countryOverride || activeCountry, en, frText),
    [activeCountry]
  );

  useEffect(() => {
    document.documentElement.lang = activeCountry === 'Senegal' ? 'fr' : 'en';
  }, [activeCountry]);

  const notify = useCallback((text: string, tone: 'success' | 'info' | 'warning' = 'info') => {
    const id = Date.now();
    setToast({ id, text, tone });
    setTimeout(() => {
      setToast(current => (current?.id === id ? null : current));
    }, 4200);
  }, []);

  const openConcierge = useCallback((context?: ConciergeContext) => {
    setConciergeContext(context || null);
    setIsConciergeOpen(true);
  }, []);

  useEffect(() => {
    if (!user) return;
    const uid = user.uid;
    const loadData = <T,>(key: string, defaultValue: T): T => {
      return safeParse<T>(localStorage.getItem(`zynctra_${uid}_${key}`), defaultValue);
    };
    setTransactions(loadData('txs', []));
    setGoals(loadData('goals', []));
    setPortfolio(
      loadData('portfolio', [
        { id: 'btc', name: 'Bitcoin', symbol: 'BTC', amount: 0.45, valueUsd: 42350 },
        { id: 'eth', name: 'Ethereum', symbol: 'ETH', amount: 2.1, valueUsd: 2240 },
        { id: 'usdt', name: 'Tether', symbol: 'USDT', amount: 1500, valueUsd: 1 },
      ])
    );
    setTrades(loadData('trades', []));
    setAgents(loadData('agents', []));
  }, [user?.uid]);

  useEffect(() => {
    if (!user) return;
    const uid = user.uid;
    localStorage.setItem(`zynctra_${uid}_txs`, JSON.stringify(transactions));
    localStorage.setItem(`zynctra_${uid}_trades`, JSON.stringify(trades));
    localStorage.setItem(`zynctra_${uid}_portfolio`, JSON.stringify(portfolio));
    localStorage.setItem(`zynctra_${uid}_goals`, JSON.stringify(goals));
    localStorage.setItem(`zynctra_${uid}_agents`, JSON.stringify(agents));
    localStorage.setItem('zynctra_user_session', JSON.stringify(user));
  }, [transactions, trades, portfolio, goals, agents, user]);

  const handleOnboardingComplete = (newUser: User) => {
    setUser(newUser);
    localStorage.setItem('zynctra_user_session', JSON.stringify(newUser));
    localStorage.setItem('zynctra_last_unlock', Date.now().toString());
    setIsLocked(false);
    notify(
      pickLang(
        newUser.country,
        `Welcome to Zynctra Pro, ${newUser.name.split(' ')[0]}. Your 24/7 concierge desk is ready.`,
        `Bienvenue sur Zynctra Pro, ${newUser.name.split(' ')[0]}. Votre conciergerie 24/7 est prête.`
      ),
      'success'
    );
  };

  const handleLogout = () => {
    localStorage.removeItem('zynctra_user_session');
    localStorage.removeItem('zynctra_last_unlock');
    setUser(null);
    setIsLocked(true);
    setActiveTab('dashboard');
  };

  const switchCountry = (country: Country) => {
    if (!user) return;
    const curr: Currency = country === 'Ghana' ? 'GHS' : country === 'Senegal' ? 'XOF' : 'NGN';
    setUser({ ...user, country, currency: curr });
    notify(
      pickLang(
        country,
        `Switched regional corridor to ${country} (${curr}).`,
        `Corridor bancaire basculé vers le Sénégal (${curr}). Interface entièrement en français.`
      ),
      'info'
    );
  };

  const handleUpdateSecurity = (updates: Partial<User['security']>) => {
    if (!user) return;
    setUser({ ...user, security: { ...user.security, ...updates } });
  };

  const handleUpdatePreferences = (updates: Partial<User['preferences']>) => {
    if (!user) return;
    setUser({ ...user, preferences: { ...user.preferences, ...updates } });
  };

  const handleUpdateUser = (updates: Partial<User>) => {
    if (!user) return;
    setUser({ ...user, ...updates });
  };

  const handleUpdateWealth = (updates: Partial<User['wealth']>) => {
    if (!user) return;
    setUser({
      ...user,
      wealth: {
        ...(user.wealth || {
          emergencyFund: { tier1: 0, tier2: 0, target: 250000 },
          dollarFund: { balanceUsd: 0, investedNaira: 0 },
          connectedPlatforms: [],
        }),
        ...updates,
      },
    });
  };

  const handleNewTransaction = (amount: number, name: string, category: string = 'General') => {
    if (!user) return;
    const fee = amount < 0 ? Math.max(100, Math.abs(amount) * 0.015) : 0;
    const totalChange = amount - fee;
    if (amount < 0 && user.balance < Math.abs(totalChange)) {
      notify(
        fr(
          'Insufficient vault balance for this transaction. Add cash or lower the amount.',
          'Solde insuffisant dans votre coffre pour cette opération. Ajoutez des fonds ou réduisez le montant.'
        ),
        'warning'
      );
      return;
    }
    const newTx: Transaction = {
      id: Math.random().toString(36).substring(2, 11),
      name,
      category,
      amount: Math.abs(amount),
      date: formatTimestamp(user.country),
      status: 'completed',
      type: amount < 0 ? 'debit' : 'credit',
    };
    setTransactions(prev => [newTx, ...prev]);
    setUser(prev => (prev ? { ...prev, balance: Math.max(0, prev.balance + totalChange) } : null));
    notify(fr(`${name} completed successfully.`, `${name} effectué avec succès.`), 'success');
  };

  const handleDeposit = (amount: number, method: string) => {
    if (!user) return;
    setTransactions(prev => [
      {
        id: Math.random().toString(36).substring(2, 11),
        name: fr(`Money Added (${method})`, `Dépôt effectué (${method})`),
        category: 'Deposit',
        amount,
        date: formatTimestamp(user.country),
        status: 'completed',
        type: 'credit',
        method,
      },
      ...prev,
    ]);
    setUser(prev => (prev ? { ...prev, balance: prev.balance + amount } : null));
    notify(
      fr(
        `Deposit of ${user.currency} ${amount.toLocaleString()} credited to your vault.`,
        `Dépôt de ${amount.toLocaleString()} ${user.currency} crédité sur votre coffre.`
      ),
      'success'
    );
  };

  const handleWithdraw = (amount: number, destination: string) => {
    if (!user) return;
    if (amount > user.balance) {
      notify(
        fr(
          'Withdrawal amount exceeds your available balance.',
          'Le montant du retrait dépasse votre solde disponible.'
        ),
        'warning'
      );
      return;
    }
    setTransactions(prev => [
      {
        id: Math.random().toString(36).substring(2, 11),
        name: fr(
          `Withdrawal to ${destination || 'Bank Account'}`,
          `Retrait vers ${destination || 'Compte Bancaire'}`
        ),
        category: 'Withdrawal',
        amount,
        date: formatTimestamp(user.country),
        status: 'completed',
        type: 'debit',
      },
      ...prev,
    ]);
    setUser(prev => (prev ? { ...prev, balance: Math.max(0, prev.balance - amount) } : null));
    notify(
      fr(
        `Withdrawal of ${user.currency} ${amount.toLocaleString()} sent to ${destination || 'your bank'}.`,
        `Retrait de ${amount.toLocaleString()} ${user.currency} envoyé vers ${destination || 'votre banque'}.`
      ),
      'success'
    );
  };

  const handleUpdateGoal = (goalId: string, amount: number) => {
    setGoals(prev =>
      prev.map(g => (g.id === goalId ? { ...g, current: g.current + amount } : g))
    );
  };

  const handleCryptoTrade = (assetId: string, amount: number, priceUsd: number, isBuy: boolean) => {
    if (!user) return;
    const fx = USD_FX_RATES[user.currency] || 1600;
    const localValue = Math.round(amount * priceUsd * fx);
    const targetAsset = portfolio.find(p => p.id === assetId);
    const assetName = targetAsset?.symbol || assetId.toUpperCase();

    if (isBuy) {
      if (user.balance < localValue) {
        notify(
          fr(
            `Insufficient vault balance. Needed: ${user.currency} ${localValue.toLocaleString()}.`,
            `Solde insuffisant. Requis : ${localValue.toLocaleString()} ${user.currency}.`
          ),
          'warning'
        );
        return;
      }
      setUser(prev => (prev ? { ...prev, balance: prev.balance - localValue } : null));
      setPortfolio(prev =>
        prev.map(p => (p.id === assetId ? { ...p, amount: p.amount + amount, valueUsd: priceUsd } : p))
      );
      setTrades(prev => [
        {
          id: Math.random().toString(36).substring(2, 10),
          asset: assetName,
          amount,
          priceUsd,
          type: 'buy',
          date: formatTimestamp(user.country),
        },
        ...prev,
      ]);
      setTransactions(prev => [
        {
          id: Math.random().toString(36).substring(2, 11),
          name: fr(`Bought ${amount} ${assetName}`, `Achat de ${amount} ${assetName}`),
          category: 'Crypto',
          amount: localValue,
          date: formatTimestamp(user.country),
          status: 'completed',
          type: 'debit',
        },
        ...prev,
      ]);
      notify(
        fr(`Purchased ${amount} ${assetName} instantaneously.`, `Achat de ${amount} ${assetName} exécuté instantanément.`),
        'success'
      );
    } else {
      if (!targetAsset || targetAsset.amount < amount) {
        notify(
          fr(`Insufficient ${assetName} holdings to sell.`, `Solde ${assetName} insuffisant pour la vente.`),
          'warning'
        );
        return;
      }
      setUser(prev => (prev ? { ...prev, balance: prev.balance + localValue } : null));
      setPortfolio(prev =>
        prev.map(p => (p.id === assetId ? { ...p, amount: Math.max(0, p.amount - amount), valueUsd: priceUsd } : p))
      );
      setTrades(prev => [
        {
          id: Math.random().toString(36).substring(2, 10),
          asset: assetName,
          amount,
          priceUsd,
          type: 'sell',
          date: formatTimestamp(user.country),
        },
        ...prev,
      ]);
      setTransactions(prev => [
        {
          id: Math.random().toString(36).substring(2, 11),
          name: fr(`Sold ${amount} ${assetName}`, `Vente de ${amount} ${assetName}`),
          category: 'Crypto',
          amount: localValue,
          date: formatTimestamp(user.country),
          status: 'completed',
          type: 'credit',
        },
        ...prev,
      ]);
      notify(
        fr(
          `Sold ${amount} ${assetName} for ${user.currency} ${localValue.toLocaleString()}.`,
          `Vente de ${amount} ${assetName} pour ${localValue.toLocaleString()} ${user.currency}.`
        ),
        'success'
      );
    }
  };

  const handleWithdrawCrypto = (assetId: string, amount: number, address: string, priceUsd: number) => {
    const targetAsset = portfolio.find(p => p.id === assetId);
    if (!targetAsset || targetAsset.amount < amount) {
      notify(
        fr('Insufficient crypto balance for external withdrawal.', 'Solde crypto insuffisant pour ce retrait externe.'),
        'warning'
      );
      return;
    }
    setPortfolio(prev =>
      prev.map(p => (p.id === assetId ? { ...p, amount: Math.max(0, p.amount - amount) } : p))
    );
    setTrades(prev => [
      {
        id: Math.random().toString(36).substring(2, 10),
        asset: targetAsset.symbol,
        amount,
        priceUsd,
        type: 'withdraw',
        date: formatTimestamp(activeCountry),
        address,
      },
      ...prev,
    ]);
    notify(
      fr(
        `Broadcasted ${amount} ${targetAsset.symbol} withdrawal to external wallet.`,
        `Retrait de ${amount} ${targetAsset.symbol} diffusé vers le portefeuille externe.`
      ),
      'success'
    );
  };

  const renderContent = () => {
    if (!user) return null;
    switch (activeTab) {
      case 'dashboard':
        return (
          <Dashboard
            user={user}
            transactions={transactions}
            onNewTransaction={handleNewTransaction}
            onDeposit={handleDeposit}
            onWithdraw={handleWithdraw}
            onExplorePlanning={() => setActiveTab('money-hub')}
            onNearbyClick={() => setActiveTab('nearby')}
            onTabChange={setActiveTab}
            onUpdateSecurity={handleUpdateSecurity}
            onUpdateUser={handleUpdateUser}
            onOpenConcierge={openConcierge}
          />
        );
      case 'history':
        return <History user={user} transactions={transactions} onOpenConcierge={openConcierge} />;
      case 'loans':
        return (
          <LoansPage
            user={user}
            transactions={transactions}
            onNewTransaction={handleNewTransaction}
            onOpenConcierge={openConcierge}
            onNotify={notify}
          />
        );
      case 'crypto':
        return (
          <CryptoHub
            user={user}
            portfolio={portfolio}
            trades={trades}
            onTrade={handleCryptoTrade}
            onWithdrawCrypto={handleWithdrawCrypto}
            onOpenConcierge={openConcierge}
            onNotify={notify}
          />
        );
      case 'money-hub':
        return (
          <BudgetPage
            user={user}
            goals={goals}
            onAddGoal={g => {
              setGoals(prev => [...prev, { ...g, id: Date.now().toString() }]);
              notify(
                fr(`Savings goal "${g.title}" created.`, `Objectif d’épargne « ${g.title} » créé.`),
                'success'
              );
            }}
            onUpdateGoal={handleUpdateGoal}
            onNewTransaction={handleNewTransaction}
            onUpdateUserWealth={handleUpdateWealth}
            onOpenConcierge={openConcierge}
            onNotify={notify}
          />
        );
      case 'b2b':
        return (
          <B2BPortal
            user={user}
            onNewTransaction={handleNewTransaction}
            onOpenConcierge={openConcierge}
            onNotify={notify}
          />
        );
      case 'nearby':
        return <NearbyHub user={user} onOpenConcierge={openConcierge} />;
      case 'settings':
        return (
          <Settings
            user={user}
            onUpdateCountry={switchCountry}
            onUpdateSecurity={handleUpdateSecurity}
            onUpdatePreferences={handleUpdatePreferences}
            onOpenConcierge={openConcierge}
            onNotify={notify}
          />
        );
      case 'membership':
        return (
          <Membership
            user={user}
            onUpgrade={plan =>
              notify(
                fr(
                  `Membership upgraded to ${plan}. Priority concierge unlocked.`,
                  `Forfait mis à niveau vers ${plan}. Conciergerie prioritaire activée.`
                ),
                'success'
              )
            }
            onOpenConcierge={openConcierge}
          />
        );
      case 'ai-gen':
        return <AiAgentsPage user={user} agents={agents} setAgents={setAgents} onNotify={notify} />;
      case 'deal-forge':
        return <DealForge user={user} onOpenConcierge={openConcierge} onNotify={notify} />;
      default:
        return (
          <Dashboard
            user={user}
            transactions={transactions}
            onNewTransaction={handleNewTransaction}
            onDeposit={handleDeposit}
            onWithdraw={handleWithdraw}
            onExplorePlanning={() => setActiveTab('money-hub')}
            onNearbyClick={() => setActiveTab('nearby')}
            onTabChange={setActiveTab}
            onUpdateSecurity={handleUpdateSecurity}
            onUpdateUser={handleUpdateUser}
            onOpenConcierge={openConcierge}
          />
        );
    }
  };

  if (!user) return <Onboarding onComplete={handleOnboardingComplete} />;
  if (isLocked) {
    return (
      <SecurityLock
        country={user.country}
        onUnlock={() => setIsLocked(false)}
        title={fr('Welcome Back', 'Heureux de vous revoir')}
      />
    );
  }

  return (
    <div className="flex min-h-[100dvh] flex-col bg-[#FAF8F4] text-slate-900 overflow-x-clip relative">
      {gmpQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}
      {/* Corridor Flag-Matched Ambient Glow Top */}
      <div className={`pointer-events-none fixed inset-x-0 top-0 h-80 bg-gradient-to-b ${theme.ambientGlow} z-0 transition-colors duration-500`} />

      <TopBar
        user={user}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenNotifications={() =>
          openConcierge({ topic: fr('Account Notifications', 'Notifications du compte') })
        }
        onOpenSettings={() => setActiveTab('settings')}
        onUpdateCountry={switchCountry}
        onOpenConcierge={() => openConcierge()}
        onNotify={notify}
      />

      {/* Toast Notification Banner */}
      {toast && (
        <div className="fixed top-24 right-4 md:right-8 z-[240] max-w-md animate-in slide-in-from-top-4 fade-in duration-200">
          <div
            className={`px-5 py-3.5 rounded-2xl shadow-xl border flex items-center gap-3 text-sm font-semibold ${
              toast.tone === 'success'
                ? 'bg-emerald-900 text-white border-emerald-700'
                : toast.tone === 'warning'
                ? 'bg-amber-900 text-amber-50 border-amber-700'
                : 'bg-slate-900 text-white border-slate-700'
            }`}
          >
            <span className="shrink-0">
              {toast.tone === 'success' ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6EE7B7" strokeWidth="2.8">
                  <path d="M20 6 9 17l-5-5" />
                </svg>
              ) : toast.tone === 'warning' ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FCD34D" strokeWidth="2.8">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#93C5FD" strokeWidth="2.8">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 16v-4" />
                  <path d="M12 8h.01" />
                </svg>
              )}
            </span>
            <span className="leading-snug">{toast.text}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="ml-2 opacity-60 hover:opacity-100 shrink-0"
              aria-label={fr('Dismiss notification', 'Fermer la notification')}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8">
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            </button>
          </div>
        </div>
      )}

      <main className="flex-1 flex flex-col min-w-0 relative z-10">
        <div className="flex-1 px-4 md:px-10 pt-6 md:pt-8 pb-24">
          <div className="max-w-[1380px] mx-auto animate-in fade-in duration-500">
            {renderContent()}
          </div>

          {/* Integrated About & Client Care Promise Section (Preserved) */}
          <div className="mt-16 pt-12 border-t border-[#EAE4D8]">
            <AboutPage user={user} onOpenConcierge={() => openConcierge()} />
          </div>

          <footer className="max-w-[1200px] mx-auto pt-10 pb-8 px-4 flex flex-col md:flex-row justify-between items-center gap-4 border-t border-[#EAE4D8] mt-10 text-xs text-slate-500">
            <div className="flex items-center gap-3 font-medium">
              <span className="font-display font-bold text-slate-900 text-sm">Zynctra Pro</span>
              <span>·</span>
              <span>Lagos · Accra · Dakar</span>
            </div>
            <div className="flex items-center gap-5">
              <button
                type="button"
                onClick={() => openConcierge()}
                className={`font-semibold transition-colors ${theme.primaryText} hover:opacity-80`}
              >
                {fr('24/7 Concierge Care', 'Conciergerie 24/7')}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('settings')}
                className="font-medium text-slate-600 hover:text-slate-900 transition-colors"
              >
                {fr('Security & Preferences', 'Sécurité & Préférences')}
              </button>
              <span className="text-slate-400">
                {fr('Encrypted Regional Settlement', 'Règlement Régional Chiffré')}
              </span>
            </div>
          </footer>
        </div>

        <AIChat
          user={user}
          isOpen={isAIChatOpen}
          onClose={() => setIsAIChatOpen(false)}
          onOpenConcierge={() => {
            setIsAIChatOpen(false);
            openConcierge({
              topic: fr('Escalated from AI Concierge', 'Transféré depuis l’Assistant IA'),
            });
          }}
        />
        <VoiceAssistant user={user} isOpen={isVoiceAssistantOpen} onClose={() => setIsVoiceAssistantOpen(false)} />
        <ConciergeDesk
          isOpen={isConciergeOpen}
          onClose={() => setIsConciergeOpen(false)}
          user={user}
          context={conciergeContext}
          onOpenAIChat={() => setIsAIChatOpen(true)}
          onOpenVoice={() => setIsVoiceAssistantOpen(true)}
          onNotify={notify}
        />
      </main>

      {/* Refined Floating Concierge & Quick Action Dock */}
      <div className="fixed bottom-6 right-5 md:right-8 flex flex-col items-end gap-2.5 z-40">
        <button
          type="button"
          onClick={handleLogout}
          title={fr('Sign Out', 'Déconnexion')}
          aria-label={fr('Sign Out', 'Déconnexion')}
          className="w-11 h-11 bg-white rounded-2xl shadow-lg flex items-center justify-center text-rose-600 border border-rose-100 hover:bg-rose-50 hover:border-rose-200 active:scale-95 transition-all"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" x2="9" y1="12" y2="12" />
          </svg>
        </button>

        <button
          type="button"
          onClick={() => setIsVoiceAssistantOpen(true)}
          title={fr('Voice Concierge', 'Concierge Vocal')}
          aria-label={fr('Voice Concierge', 'Concierge Vocal')}
          className="w-11 h-11 bg-white rounded-2xl shadow-lg flex items-center justify-center text-amber-700 border border-amber-200/80 hover:bg-amber-50 active:scale-95 transition-all"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
            <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
            <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
            <line x1="12" x2="12" y1="19" y2="22" />
          </svg>
        </button>

        <button
          type="button"
          onClick={() => setIsAIChatOpen(!isAIChatOpen)}
          title={fr('Ask Zynctra AI Concierge', 'Parler au Concierge IA Zynctra')}
          aria-label={fr('Ask Zynctra AI Concierge', 'Parler au Concierge IA Zynctra')}
          className={`h-13 px-4 py-3 ${theme.floatingAiBtn} rounded-2xl flex items-center gap-2.5 text-white hover:scale-[1.03] transition-all ring-2 ring-white active:scale-95`}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={theme.conciergeIconStroke} strokeWidth="2.5">
            <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
          </svg>
          <span className="text-xs font-bold hidden sm:inline">
            {fr('Concierge AI', 'Concierge IA')}
          </span>
        </button>
      </div>
    </div>
  );
};

export default App;
