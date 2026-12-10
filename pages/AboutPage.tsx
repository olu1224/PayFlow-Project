import React from 'react';
import { User } from '../types';
import Logo from '../components/Logo';
import { t } from '../localization';
import { getCorridorTheme, isFrench } from '../corridorTheme';

interface AboutPageProps {
  user: User;
  onOpenConcierge?: () => void;
}

const AboutPage: React.FC<AboutPageProps> = ({ user, onOpenConcierge }) => {
  const theme = getCorridorTheme(user.country);
  const fr = isFrench(user.country);

  const pillars = [
    {
      title: t('security', user.country),
      desc: fr
        ? 'Chaque transaction est protégée par un cryptage institutionnel et une surveillance fraude continue.'
        : 'Every transfer, utility bill, and custody asset is protected by institutional encryption and proactive fraud care.',
      iconBg: `${theme.primaryBg} text-white`,
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        </svg>
      ),
    },
    {
      title: fr ? 'Service Client 24/7' : 'Human-First Concierge',
      desc: fr
        ? 'Des conseillers dédiés à Lagos, Accra et Dakar répondent en moins de 90 secondes pour chaque demande.'
        : 'Real regional specialists in Lagos, Accra, and Dakar ready in under 90 seconds whenever you need receipt or settlement help.',
      iconBg: 'bg-amber-600 text-white',
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
          <path d="M3 18v-6a9 9 0 0 1 18 0v6" />
          <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z" />
        </svg>
      ),
    },
    {
      title: t('simplicity', user.country),
      desc: fr
        ? 'Un geste pour régler une facture, épargner en dollars ou rejoindre un syndicat Deal Forge.'
        : 'One tap to pay bills, hedge against inflation in USD, trade crypto, or pool discounts with Deal Forge.',
      iconBg: 'bg-rose-700 text-white',
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
          <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
        </svg>
      ),
    },
  ];

  return (
    <div className="max-w-[1200px] mx-auto space-y-10 px-2">
      <div className="text-center space-y-3 max-w-2xl mx-auto">
        <div className="flex justify-center">
          <Logo size="sm" country={user.country} />
        </div>
        <h2 className="font-display text-3xl md:text-4xl font-bold text-slate-900">
          {t('about_title', user.country)}
        </h2>
        <p className="text-sm md:text-base text-slate-600 leading-relaxed">
          {t('about_quote', user.country)}
        </p>
      </div>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {pillars.map((item, i) => (
          <div
            key={i}
            className="bg-white p-7 rounded-3xl border border-[#EAE4D8] shadow-sm space-y-4 hover:-translate-y-0.5 transition-all"
          >
            <div className={`w-11 h-11 ${item.iconBg} rounded-2xl flex items-center justify-center shadow-sm`}>
              {item.icon}
            </div>
            <h3 className="font-display text-xl font-bold text-slate-900">{item.title}</h3>
            <p className="text-slate-600 leading-relaxed text-sm">{item.desc}</p>
          </div>
        ))}
      </section>

      <section className={`bg-gradient-to-br ${theme.heroGradient} p-8 md:p-11 rounded-3xl text-white relative overflow-hidden ${theme.heroShadow} border ${theme.heroBorder} flex flex-col lg:flex-row lg:items-center justify-between gap-7`}>
        <div className="absolute top-0 left-0 right-0 h-1.5" style={{ background: theme.topStripeGradient }} />
        <div className={`absolute -right-16 -top-16 w-64 h-64 ${theme.heroGlowPrimary} rounded-full blur-3xl pointer-events-none`} />
        <div className="relative z-10 space-y-2.5 max-w-2xl">
          <p className={`text-xs font-semibold ${theme.heroLabelText}`}>{t('mission_statement', user.country)}</p>
          <p className="font-display text-2xl md:text-3xl font-bold leading-snug">
            {fr
              ? 'Offrir une expérience financière Pan-Africaine élégante alliant Sécurité, Simplicité et Service d’Exception.'
              : 'To deliver an unmistakable Pan-African private banking experience built on security, elegance, and deeply human customer care.'}
          </p>
        </div>
        {onOpenConcierge && (
          <button
            onClick={onOpenConcierge}
            className={`relative z-10 px-6 py-3.5 ${theme.heroCta} rounded-xl font-bold text-xs transition-all shrink-0 self-start lg:self-auto`}
          >
            {fr ? 'Ouvrir la Conciergerie 24/7' : 'Open 24/7 Concierge Desk'}
          </button>
        )}
      </section>
    </div>
  );
};

export default AboutPage;
