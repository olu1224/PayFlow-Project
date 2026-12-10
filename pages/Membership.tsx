import React, { useState } from 'react';
import { User } from '../types';
import { t } from '../localization';
import { ConciergeContext } from '../components/ConciergeDesk';
import { getCorridorTheme, isFrench } from '../corridorTheme';

interface MembershipProps {
  user: User;
  onUpgrade?: (plan: string) => void;
  onOpenConcierge?: (ctx?: ConciergeContext) => void;
}

type PlanId = 'standard' | 'elite' | 'enterprise';

const Membership: React.FC<MembershipProps> = ({ user, onUpgrade, onOpenConcierge }) => {
  const theme = getCorridorTheme(user.country);
  const fr = isFrench(user.country);

  const [activePlanId, setActivePlanId] = useState<PlanId>(user.creditScore > 700 ? 'elite' : 'standard');
  const [isActivating, setIsActivating] = useState<PlanId | null>(null);

  const currencySymbol = theme.symbol;

  const plans = [
    {
      id: 'standard' as PlanId,
      name: t('plan_standard', user.country),
      price: fr ? 'Gratuit' : 'Free',
      period: '',
      careSla: fr ? 'Assistance Standard 24/7 · Moy. < 5 min' : 'Standard 24/7 Care · Avg < 5 min',
      desc: fr
        ? 'Outils essentiels pour les paiements de factures, transferts quotidiens et épargne.'
        : 'Essential financial tools for daily utility bills, transfers, and savings.',
      features: [
        fr ? '1,5% frais de traitement standard' : '1.5% standard transfer & utility fee',
        fr ? 'Concierge IA & support vocal standard' : 'Standard AI Concierge & Voice support',
        fr ? 'Accès Nano Crédit Niveau 1' : 'Tier 1 Nano Credit access',
        fr ? 'Support 24/7 par ticket & protection litiges' : '24/7 ticket & dispute protection',
      ],
      cardClass: 'bg-white text-slate-900 border-[#EAE4D8]',
      mutedClass: 'text-slate-500',
      slaClass: theme.primaryText,
      checkClass: `${theme.softBg} ${theme.primaryText}`,
      btnClass: `${theme.primaryBg} ${theme.primaryHover} text-white`,
    },
    {
      id: 'elite' as PlanId,
      name: t('plan_elite', user.country),
      price: `${currencySymbol}${user.currency === 'XOF' ? '2 000' : '5,000'}`,
      period: fr ? '/mois' : '/month',
      careSla: fr ? 'Concierge Prioritaire · Conseiller Dédié (< 90s)' : 'Priority Concierge · Dedicated Advisor (< 90s)',
      featured: true,
      desc: fr
        ? 'Conçu pour les professionnels et traders exigeant zéro frais et un suivi sur mesure.'
        : 'Built for professionals and active traders who expect zero fees and white-glove care.',
      features: [
        fr ? 'ZÉRO frais sur factures & transferts' : 'ZERO platform fees on bills & transfers',
        fr ? 'Conseiller privé humain dédié 24/7' : 'Dedicated human relationship advisor 24/7',
        fr ? 'Taux prioritaires Crypto & Bouclier USD' : 'Priority Crypto & USD Inflation Shield rates',
        fr ? 'Jusqu’à 10% de Cashback Deal Forge' : 'Up to 10% Deal Forge cashback boost',
      ],
      cardClass: `bg-gradient-to-br ${theme.heroGradient} text-white ${theme.heroBorder} ${theme.heroShadow}`,
      mutedClass: theme.heroMetaText,
      slaClass: theme.heroLabelText,
      checkClass: 'bg-white/15 text-white',
      btnClass: theme.heroCta,
    },
    {
      id: 'enterprise' as PlanId,
      name: t('plan_enterprise', user.country),
      price: fr ? 'Sur mesure' : 'Custom',
      period: '',
      careSla: fr ? 'Bureau Exécutif · Ligne Directe & WhatsApp' : 'Executive Desk · Direct Phone & WhatsApp SLA',
      desc: fr
        ? 'Infrastructure B2B complète pour startups, commerçants et groupes régionaux.'
        : 'Full B2B settlement infrastructure for West African enterprises and merchants.',
      features: [
        fr ? 'Paiements groupés & API dédiée' : 'Bulk payroll payouts & custom API rails',
        fr ? 'Gestionnaire de trésorerie dédié' : 'Dedicated executive treasury manager',
        fr ? 'Rapports d’audit FIRS / GRA / DGID' : 'FIRS / GRA / DGID ready audit statements',
        fr ? 'Trésorerie multi-corridors NGN, GHS & XOF' : 'Multi-corridor NGN, GHS & XOF treasury',
      ],
      cardClass: 'bg-gradient-to-br from-[#1C1635] to-[#111827] text-white border-white/15 shadow-xl',
      mutedClass: 'text-slate-300',
      slaClass: theme.heroLabelText,
      checkClass: 'bg-white/15 text-white',
      btnClass: `${theme.primaryBg} ${theme.primaryHover} text-white`,
    },
  ];

  const handleActivate = async (planId: PlanId, planName: string) => {
    if (planId === activePlanId) return;
    setIsActivating(planId);
    await new Promise(r => setTimeout(r, 900));
    setActivePlanId(planId);
    onUpgrade?.(planName);
    setIsActivating(null);
  };

  return (
    <div className="space-y-10 pb-12">
      <header className="text-center space-y-3 max-w-2xl mx-auto pt-2">
        <p className={`text-xs font-semibold ${theme.primaryText}`}>
          {fr ? 'Niveaux d’Adhésion Privée' : 'Private Membership Tiers'} · {fr ? theme.corridorName.fr : theme.corridorName.en}
        </p>
        <h1 className="font-display text-4xl md:text-5xl font-bold text-slate-900 leading-tight">
          {t('plan_title', user.country)}
        </h1>
        <p className="text-sm md:text-base text-slate-600 leading-relaxed">
          {fr
            ? 'Des avantages transparents et un accompagnement humain d’exception à chaque niveau.'
            : 'Transparent privileges and white-glove Pan-African client care designed around how you move money.'}
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        {plans.map(plan => {
          const isCurrent = activePlanId === plan.id;
          return (
            <div
              key={plan.id}
              className={`relative overflow-hidden p-8 rounded-3xl border-2 flex flex-col justify-between transition-all ${plan.cardClass} ${
                plan.featured ? 'lg:-translate-y-2' : ''
              }`}
            >
              {plan.featured && (
                <div className="absolute top-0 left-0 right-0 h-1.5" style={{ background: theme.topStripeGradient }} />
              )}
              <div>
                <div className="flex items-center justify-between gap-2 mb-5">
                  <span className={`text-xs font-bold tracking-wide ${plan.featured ? theme.heroLabelText : plan.mutedClass}`}>
                    {plan.name}
                  </span>
                  {plan.featured && (
                    <span className={`text-[11px] font-bold ${theme.heroLabelText}`}>
                      {fr ? 'Plus Populaire' : 'Most Popular'}
                    </span>
                  )}
                </div>

                <div className="flex items-baseline gap-1">
                  <span className="font-mono-num text-4xl font-bold tracking-tight">{plan.price}</span>
                  {plan.period && <span className={`text-sm font-medium ${plan.mutedClass}`}>{plan.period}</span>}
                </div>

                <p className={`text-xs font-semibold mt-2 ${plan.slaClass}`}>{plan.careSla}</p>

                <p className={`text-sm mt-4 leading-relaxed ${plan.mutedClass}`}>{plan.desc}</p>

                <div className="space-y-3.5 my-7">
                  {plan.features.map((feat, j) => (
                    <div key={j} className="flex items-start gap-3">
                      <span className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${plan.checkClass}`}>
                        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5">
                          <path d="M20 6L9 17l-5-5" />
                        </svg>
                      </span>
                      <span className="text-sm font-medium leading-snug">{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              <button
                onClick={() => handleActivate(plan.id, plan.name)}
                disabled={isActivating !== null || isCurrent}
                className={`w-full py-3.5 rounded-xl font-bold text-xs transition-all active:scale-[0.98] disabled:opacity-60 ${plan.btnClass}`}
              >
                {isActivating === plan.id
                  ? fr
                    ? 'Activation...'
                    : 'Activating...'
                  : isCurrent
                  ? t('plan_active', user.country)
                  : t('plan_activate', user.country)}
              </button>
            </div>
          );
        })}
      </div>

      {/* CONCIERGE CONSULTATION STRIP */}
      {onOpenConcierge && (
        <div className="relative overflow-hidden bg-white rounded-3xl border border-[#EAE4D8] p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-5 shadow-sm">
          <div className="absolute top-0 left-0 right-0 h-1" style={{ background: theme.topStripeGradient }} />
          <div>
            <h3 className="font-display text-2xl font-bold text-slate-900">
              {fr ? 'Besoin d’une offre entreprise sur mesure ?' : 'Need a custom corporate package?'}
            </h3>
            <p className="text-sm text-slate-600 mt-1">
              {fr
                ? 'Nos conseillers régionaux adaptent vos plafonds et exonérations de frais à Lagos, Accra et Dakar.'
                : 'Our regional relationship managers tailor limits and fee waivers for high-volume merchants in Lagos, Accra, and Dakar.'}
            </p>
          </div>
          <button
            onClick={() =>
              onOpenConcierge({
                topic: fr ? 'Consultation Adhésion Élite & Entreprise' : 'Elite & Enterprise Membership Consultation',
              })
            }
            className={`px-6 py-3 ${theme.primaryBg} ${theme.primaryHover} text-white rounded-xl font-bold text-xs transition-all shrink-0`}
          >
            {fr ? 'Parler à la Conciergerie' : 'Talk to Concierge'}
          </button>
        </div>
      )}
    </div>
  );
};

export default Membership;
