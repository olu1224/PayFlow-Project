import React, { useState } from 'react';
import { User, Transaction } from '../types';
import { analyzeCreditScore } from '../geminiService';
import ServiceModal from '../components/ServiceModal';
import { ConciergeContext } from '../components/ConciergeDesk';
import { getCorridorTheme, pickLang } from '../corridorTheme';

const LOAN_REPAYMENT_PROVIDERS: Record<string, string[]> = {
  Nigeria: ['Carbon (Paylater)', 'FairMoney', 'Renmoney', 'Branch International', 'PalmCredit', 'Migo', 'QuickCheck'],
  Ghana: ['Fido Loans', 'MTN Qwikloan', 'Advans Ghana', 'Izwe Loans', 'SikaPurse', 'Zidisha GH'],
  Senegal: ['Cofina Sénégal', 'Baobab Plus', 'Crédit du Sénégal', 'Microcred', 'PAMECAS', 'ACEP Sénégal'],
};

interface LoansPageProps {
  user: User;
  transactions: Transaction[];
  onNewTransaction?: (amount: number, name: string, category: string) => void;
  onOpenConcierge?: (ctx?: ConciergeContext) => void;
  onNotify?: (msg: string, tone?: 'success' | 'info' | 'warning') => void;
}

const LoansPage: React.FC<LoansPageProps> = ({
  user,
  transactions,
  onNewTransaction,
  onOpenConcierge,
  onNotify,
}) => {
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [requestModal, setRequestModal] = useState<{ type: 'nano' | 'business' | 'merchant'; title: string; amount: number; apr: string } | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [selectedRepaymentProvider, setSelectedRepaymentProvider] = useState<string | null>(null);

  const theme = getCorridorTheme(user.country);
  const fr = (en: string, frText: string) => pickLang(user.country, en, frText);
  const corridorLabel = user.country === 'Senegal' ? theme.corridorName.fr : theme.corridorName.en;

  const currencySymbol = user.currency === 'NGN' ? '₦' : user.currency === 'GHS' ? 'GH₵' : 'CFA';
  const providers = LOAN_REPAYMENT_PROVIDERS[user.country] || [];

  const handleAnalyze = async () => {
    setAnalyzing(true);
    try {
      const result = await analyzeCreditScore(transactions, user);
      setAnalysisResult(result);
      onNotify?.(fr('Credit eligibility profile updated.', 'Profil d’éligibilité au crédit mis à jour.'), 'success');
    } catch (e) {
      console.error(e);
      onNotify?.(
        fr('Could not run credit scan right now. Please try again.', 'Analyse de crédit indisponible pour le moment. Veuillez réessayer.'),
        'warning'
      );
    } finally {
      setAnalyzing(false);
    }
  };

  const getScoreTheme = (score: number) => {
    if (score >= 700) {
      return { color: 'text-emerald-700', bg: 'bg-emerald-50', label: fr('Elite Standing', 'Profil Élite'), gradient: ['#059669', '#0D9488'] };
    }
    if (score >= 500) {
      return { color: 'text-amber-700', bg: 'bg-amber-50', label: fr('Prime Standing', 'Bon Profil'), gradient: ['#D97706', '#EA580C'] };
    }
    return { color: 'text-rose-700', bg: 'bg-rose-50', label: fr('Building Standing', 'En Construction'), gradient: ['#E11D48', '#BE123C'] };
  };

  const getInsightCategory = (text: string) => {
    const lower = text.toLowerCase();
    const positive = ['consistent', 'growth', 'excellent', 'high', 'low risk', 'strong', 'regular', 'active', 'healthy', 'maintain', 'good', 'success', 'reliable', 'régulier', 'excellent', 'solide', 'faible risque', 'actif', 'bon'];
    const negative = ['risk', 'high risk', 'limited', 'missed', 'default', 'low', 'unstable', 'shortage', 'first-time', 'missing', 'insufficient', 'risque', 'élevé', 'limité', 'insuffisant', 'premier'];
    if (positive.some(word => lower.includes(word))) return 'positive';
    if (negative.some(word => lower.includes(word))) return 'negative';
    return 'neutral';
  };

  const handleRequestLoan = (type: 'nano' | 'business' | 'merchant', title: string, apr: string) => {
    if (!analysisResult && type !== 'merchant') {
      onNotify?.(
        fr(
          'Run the quick AI Credit Scan above first to confirm your personalized limit.',
          'Lancez d’abord l’analyse de crédit IA ci-dessus pour confirmer votre plafond personnalisé.'
        ),
        'info'
      );
      return;
    }
    const defaultAmounts = { nano: 25000, business: 1500000, merchant: 500000 };
    setRequestModal({ type, title, amount: defaultAmounts[type], apr });
  };

  const completeLoanRequest = () => {
    if (requestModal && onNewTransaction) {
      onNewTransaction(
        requestModal.amount,
        fr(`Credit Disbursement: ${requestModal.title}`, `Décaissement Crédit : ${requestModal.title}`),
        fr('Loan', 'Prêt')
      );
    }
    setIsSuccess(true);
    setTimeout(() => {
      setIsSuccess(false);
      setRequestModal(null);
    }, 2400);
  };

  const scoreTheme = analysisResult
    ? getScoreTheme(analysisResult.creditScore)
    : { color: 'text-blue-700', bg: 'bg-blue-50', label: fr('Unscored', 'Non évalué'), gradient: ['#1D4ED8', '#6D28D9'] };

  const radius = 92;
  const strokeWidth = 12;
  const normalizedRadius = radius - strokeWidth / 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const arcLength = circumference * 0.75;
  const scorePercent = analysisResult ? Math.max(0, Math.min(1, (analysisResult.creditScore - 300) / 550)) : 0;
  const strokeDashoffset = arcLength - scorePercent * arcLength;

  return (
    <div className="space-y-9 pb-12">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-5">
        <div>
          <p className={`text-xs font-semibold ${theme.primaryText}`}>
            {fr('Credit & Liquidity Advisory', 'Conseil Crédit & Liquidité')} · {corridorLabel}
          </p>
          <h1 className="font-display text-3xl md:text-4xl font-bold text-slate-900 mt-1">
            {fr('Loans & Credit', 'Prêts & Crédit')}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {fr(
              'Transparent borrowing limits, AI credit health diagnostics, and one-click external loan repayments.',
              'Plafonds transparents, diagnostic crédit IA et remboursement de vos prêts externes en un clic.'
            )}
          </p>
        </div>
        {onOpenConcierge && (
          <button
            type="button"
            onClick={() => onOpenConcierge({ topic: fr('Loans & Credit Advisory', 'Conseil Prêts & Crédit') })}
            className={`self-start md:self-auto px-5 py-2.5 ${theme.softBg} ${theme.softHover} ${theme.primaryText} border ${theme.softBorder} rounded-xl font-bold text-xs transition-all`}
          >
            {fr('Speak with a Loan Advisor', 'Parler à un Conseiller Crédit')}
          </button>
        )}
      </header>

      {/* AI CREDIT DIAGNOSTICS */}
      <section className="bg-white p-7 md:p-9 rounded-3xl border border-[#EAE4D8] shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-9 items-center">
          <div className="lg:col-span-4 space-y-5">
            <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${theme.logoMarkGradient} text-white flex items-center justify-center shadow-md`}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
              </svg>
            </div>
            <div>
              <h2 className="font-display text-2xl font-bold text-slate-900">
                {fr('AI Credit Assessment', 'Évaluation Crédit IA')}
              </h2>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                {fr(
                  `Evaluate your cashflow and payment history across ${corridorLabel} to unlock personalized limits—with zero impact on your bureau score.`,
                  `Évaluez vos flux et votre historique de paiement au ${corridorLabel} pour débloquer des plafonds personnalisés sans impact sur votre dossier.`
                )}
              </p>
            </div>

            <button
              type="button"
              onClick={handleAnalyze}
              disabled={analyzing}
              className={`w-full py-3.5 ${theme.primaryBg} ${theme.primaryHover} disabled:bg-slate-200 disabled:text-slate-500 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2.5 transition-all shadow-md`}
            >
              {analyzing && (
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              )}
              {analyzing
                ? fr('Evaluating Profile...', 'Analyse en cours...')
                : analysisResult
                ? fr('Re-Run Credit Scan', 'Relancer l’analyse')
                : fr('Analyze My Borrowing Power', 'Analyser ma Capacité d’Emprunt')}
            </button>

            <p className="text-xs text-slate-500 pt-2 border-t border-[#F0ECE2]">
              {fr(
                'Soft check only · Encrypted with AES-256 settlement security',
                'Vérification sans impact · Sécurisé par chiffrement AES-256'
              )}
            </p>
          </div>

          <div className="lg:col-span-8">
            {analysisResult ? (
              <div className="bg-[#FAF8F4] rounded-2xl p-6 md:p-8 border border-[#EAE4D8] space-y-7">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                  <div className="flex flex-col items-center">
                    <div className="relative w-52 h-52 flex items-center justify-center">
                      <svg width={radius * 2} height={radius * 2} className="transform -rotate-[225deg]">
                        <defs>
                          <linearGradient id="creditGaugeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor={scoreTheme.gradient[0]} />
                            <stop offset="100%" stopColor={scoreTheme.gradient[1]} />
                          </linearGradient>
                        </defs>
                        <circle
                          cx={radius}
                          cy={radius}
                          r={normalizedRadius}
                          fill="transparent"
                          stroke="#E7E1D6"
                          strokeWidth={strokeWidth}
                          strokeDasharray={circumference}
                          style={{ strokeDashoffset: circumference * 0.25 }}
                          strokeLinecap="round"
                        />
                        <circle
                          cx={radius}
                          cy={radius}
                          r={normalizedRadius}
                          fill="transparent"
                          stroke="url(#creditGaugeGrad)"
                          strokeWidth={strokeWidth}
                          strokeDasharray={circumference}
                          strokeDashoffset={strokeDashoffset + circumference * 0.25}
                          strokeLinecap="round"
                          className="transition-all duration-1000"
                        />
                      </svg>

                      <div className="absolute flex flex-col items-center text-center mt-2">
                        <span className="font-mono-num text-5xl font-bold text-slate-900">
                          {analysisResult.creditScore}
                        </span>
                        <span className={`text-xs font-bold mt-1.5 ${scoreTheme.color}`}>{scoreTheme.label}</span>
                        <span className="text-[11px] text-slate-400 mt-0.5">{fr('Scale 300–850', 'Échelle 300–850')}</span>
                      </div>
                    </div>

                    <div className="mt-2 bg-slate-900 text-white px-5 py-2.5 rounded-xl flex items-center gap-3">
                      <span className="text-xs text-slate-300">{fr('Eligible Limit', 'Plafond Éligible')}</span>
                      <span className="font-mono-num font-bold text-base text-amber-300">
                        {currencySymbol}
                        {analysisResult.maxEligibleAmount.toLocaleString()}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h3 className="font-display text-lg font-bold text-slate-900">
                      {fr('Key Observations', 'Observations Clés')}
                    </h3>
                    <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1 luxury-scrollbar">
                      {analysisResult.keyObservations.map((obs: string, i: number) => {
                        const cat = getInsightCategory(obs);
                        const dot = cat === 'positive' ? 'bg-emerald-600' : cat === 'negative' ? 'bg-rose-600' : 'bg-amber-500';
                        return (
                          <div key={i} className="p-3.5 rounded-xl bg-white border border-[#EAE4D8] flex items-start gap-3">
                            <span className={`w-2 h-2 rounded-full ${dot} mt-1.5 shrink-0`} />
                            <p className="text-xs font-medium text-slate-700 leading-relaxed">{obs}</p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {analysisResult.improvementTips?.length > 0 && (
                  <div className="pt-5 border-t border-[#E6DFD2] space-y-3">
                    <h3 className="font-display text-lg font-bold text-slate-900">
                      {fr('Ways to Unlock Higher Limits', 'Comment Augmenter Votre Plafond')}
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {analysisResult.improvementTips.map((tip: string, i: number) => (
                        <div key={i} className="p-4 rounded-xl bg-white border border-[#EAE4D8] text-xs font-medium text-slate-700 leading-relaxed">
                          <span className={`font-bold mr-1.5 ${theme.primaryText}`}>0{i + 1}.</span>
                          {tip}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="py-14 px-6 text-center rounded-2xl bg-[#FAF8F4] border border-dashed border-[#DFD7C8] space-y-4">
                <div className={`w-16 h-16 ${theme.softBg} ${theme.primaryText} rounded-2xl flex items-center justify-center mx-auto`}>
                  <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                </div>
                <div className="max-w-sm mx-auto space-y-1.5">
                  <h3 className="font-display text-2xl font-bold text-slate-900">
                    {fr('Ready to Check Your Score', 'Prêt à Vérifier Votre Score')}
                  </h3>
                  <p className="text-sm text-slate-500">
                    {fr(
                      'Run a quick assessment to see your borrowing limit and tailored recommendations.',
                      'Lancez une évaluation rapide pour connaître votre plafond et vos recommandations.'
                    )}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleAnalyze}
                  className={`px-7 py-3 ${theme.primaryBg} ${theme.primaryHover} text-white rounded-xl font-bold text-xs transition-all shadow-md`}
                >
                  {fr('Run Eligibility Scan', 'Lancer l’Analyse d’Éligibilité')}
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ACTIVE LIQUIDITY POOLS */}
      <section className="space-y-5">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900">
            {fr('Active Liquidity Pools', 'Offres de Financement Actives')}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {fr(
              'Clear terms, fixed rates, and instant disbursement directly to your vault.',
              'Conditions claires, taux fixes et versement instantané dans votre coffre.'
            )}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              type: 'nano' as const,
              title: fr('Zynctra Nano', 'Zynctra Nano'),
              rate: fr('4.5% fixed · 7–30 days', '4,5 % fixe · 7–30 jours'),
              desc: fr(
                'Instant micro-credit for essential utilities, airtime, and everyday bridge liquidity.',
                'Micro-crédit instantané pour factures, crédit mobile et besoins de trésorerie courants.'
              ),
              badge: 'bg-blue-50 text-blue-700',
              btn: 'bg-blue-700 hover:bg-blue-800',
            },
            {
              type: 'business' as const,
              title: fr('Merchant Float', 'Trésorerie Marchand'),
              rate: fr('3.8% fixed · 30–90 days', '3,8 % fixe · 30–90 jours'),
              desc: fr(
                'Working capital to restock inventory and smooth receivables across West Africa.',
                'Fonds de roulement pour renouveler vos stocks et fluidifier vos encaissements.'
              ),
              badge: 'bg-violet-50 text-violet-700',
              btn: 'bg-violet-700 hover:bg-violet-800',
            },
            {
              type: 'merchant' as const,
              title: fr('Asset Forge', 'Financement Équipement'),
              rate: fr('3.2% fixed · 6–18 months', '3,2 % fixe · 6–18 mois'),
              desc: fr(
                'Equipment, solar backup, and infrastructure financing backed by concierge underwriting.',
                'Financement d’équipements, solaire et infrastructures avec accompagnement dédié.'
              ),
              badge: 'bg-emerald-50 text-emerald-700',
              btn: 'bg-emerald-700 hover:bg-emerald-800',
            },
          ].map(loan => (
            <div
              key={loan.type}
              className="bg-white p-7 rounded-3xl border border-[#EAE4D8] shadow-sm hover:shadow-md transition-all flex flex-col"
            >
              <div className={`w-12 h-12 rounded-2xl ${loan.badge} flex items-center justify-center mb-5`}>
                {loan.type === 'nano' && (
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                    <path d="M4 14.75 15.3 3 13.5 10.25h6.7L8.7 21l1.8-7.25H4z" />
                  </svg>
                )}
                {loan.type === 'business' && (
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                    <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4H6z" />
                    <path d="M3 6h18" />
                    <path d="M16 10a4 4 0 0 1-8 0" />
                  </svg>
                )}
                {loan.type === 'merchant' && (
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                    <rect width="20" height="12" x="2" y="6" rx="2" />
                    <circle cx="12" cy="12" r="2" />
                  </svg>
                )}
              </div>
              <h3 className="font-display text-2xl font-bold text-slate-900">{loan.title}</h3>
              <p className="text-xs font-semibold text-slate-500 mt-1">{loan.rate}</p>
              <p className="text-sm text-slate-600 mt-4 mb-7 flex-1 leading-relaxed">{loan.desc}</p>
              <button
                type="button"
                onClick={() => handleRequestLoan(loan.type, loan.title, loan.rate)}
                className={`w-full py-3.5 rounded-xl text-white font-bold text-xs transition-all active:scale-[0.98] ${loan.btn}`}
              >
                {fr('Apply Now', 'Demander Maintenant')}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* EXTERNAL DEBT REPAYMENT HUB */}
      <section className={`bg-gradient-to-br ${theme.heroGradient} rounded-3xl p-8 md:p-11 text-white shadow-xl relative overflow-hidden border ${theme.heroBorder}`}>
        <div className="absolute inset-x-0 top-0 h-1.5" style={{ background: theme.topStripeGradient }} />
        <div className={`absolute -top-24 -right-20 w-72 h-72 ${theme.heroGlowPrimary} rounded-full blur-3xl pointer-events-none`} />
        <div className="relative z-10 space-y-8">
          <div className="max-w-2xl space-y-2">
            <p className={`text-xs font-semibold ${theme.heroLabelText}`}>
              {fr('Universal Settlement Hub', 'Hub de Remboursement Universel')} · {corridorLabel}
            </p>
            <h2 className="font-display text-3xl md:text-4xl font-bold">
              {fr('Settle External Loans in One Tap', 'Remboursez Vos Prêts Externes en Un Geste')}
            </h2>
            <p className={`text-sm ${theme.heroMetaText} leading-relaxed`}>
              {fr(
                `Repay active loans from any registered lending partner in ${corridorLabel} to keep your credit record spotless.`,
                `Remboursez vos échéances auprès des institutions partenaires au ${corridorLabel} et maintenez un dossier impeccable.`
              )}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
            {providers.map(provider => (
              <button
                key={provider}
                type="button"
                onClick={() => setSelectedRepaymentProvider(provider)}
                className="bg-white/10 hover:bg-white/18 border border-white/15 hover:border-white/40 p-5 rounded-2xl flex flex-col items-center text-center gap-3 transition-all active:scale-95"
              >
                <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${theme.logoMarkGradient} text-white font-bold text-base flex items-center justify-center shadow-md ring-1 ring-white/25`}>
                  {provider.charAt(0)}
                </div>
                <p className="text-xs font-semibold text-white leading-snug">{provider}</p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* LOAN APPLICATION MODAL */}
      {requestModal && (
        <div
          className="fixed inset-0 z-[150] bg-slate-950/75 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => !isSuccess && setRequestModal(null)}
        >
          <div
            className="bg-white w-full max-w-md rounded-3xl p-8 shadow-2xl border border-[#EAE4D8] animate-in zoom-in-95 relative overflow-hidden"
            onClick={e => e.stopPropagation()}
          >
            <div className="absolute inset-x-0 top-0 h-1.5" style={{ background: theme.topStripeGradient }} />
            {isSuccess ? (
              <div className="text-center space-y-4 py-8">
                <div className="w-16 h-16 bg-emerald-50 text-emerald-700 rounded-full flex items-center justify-center mx-auto">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                </div>
                <h2 className="font-display text-2xl font-bold text-slate-900">
                  {fr('Funds Disbursed', 'Fonds Décaissés')}
                </h2>
                <p className="text-sm text-slate-600">
                  {currencySymbol}
                  {requestModal.amount.toLocaleString()}{' '}
                  {fr('has been credited to your vault.', 'ont été crédités sur votre coffre.')}
                </p>
              </div>
            ) : (
              <div className="space-y-6 pt-1">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-display text-2xl font-bold text-slate-900">{requestModal.title}</h3>
                    <p className={`text-xs font-semibold mt-0.5 ${theme.primaryText}`}>{requestModal.apr}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setRequestModal(null)}
                    className="p-2 text-slate-400 hover:text-slate-900 rounded-xl hover:bg-slate-100"
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <path d="M18 6 6 18M6 6l12 12" />
                    </svg>
                  </button>
                </div>

                <div className="bg-[#FAF8F4] p-6 rounded-2xl border border-[#EAE4D8] text-center space-y-1.5">
                  <p className="text-xs font-semibold text-slate-500">
                    {fr('Approved Principal', 'Capital Approuvé')}
                  </p>
                  <p className="font-mono-num text-4xl font-bold text-slate-900">
                    {currencySymbol}
                    {requestModal.amount.toLocaleString()}
                  </p>
                  <p className="text-xs text-emerald-700 font-medium">
                    {fr('Instant settlement · No hidden origination fee', 'Versement instantané · Sans frais cachés')}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={completeLoanRequest}
                  className={`w-full py-3.5 ${theme.primaryBg} ${theme.primaryHover} text-white rounded-xl font-bold text-sm transition-all shadow-md`}
                >
                  {fr('Confirm & Receive Funds', 'Confirmer et Recevoir les Fonds')}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* EXTERNAL REPAYMENT MODAL */}
      {selectedRepaymentProvider && (
        <ServiceModal
          isOpen={true}
          onClose={() => setSelectedRepaymentProvider(null)}
          serviceName="External Repayment"
          country={user.country}
          currency={user.currency}
          onComplete={amt => {
            onNewTransaction?.(
              -amt,
              fr(`Repayment: ${selectedRepaymentProvider}`, `Remboursement : ${selectedRepaymentProvider}`),
              fr('Settlement', 'Règlement')
            );
            setSelectedRepaymentProvider(null);
          }}
        />
      )}
    </div>
  );
};

export default LoansPage;
