import React, { useState } from 'react';
import { User, Country, Currency } from '../types';
import Logo from '../components/Logo';
import { CORRIDOR_THEMES, CorridorFlag, getCorridorTheme, pickLang } from '../corridorTheme';

interface OnboardingProps {
  onComplete: (user: User) => void;
}

const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const [mode, setMode] = useState<'signup' | 'login'>(() => {
    return localStorage.getItem('zynctra_user_session') ? 'login' : 'signup';
  });

  const [step, setStep] = useState(1);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    country: 'Nigeria' as Country,
    pin: '123456',
  });

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPin, setLoginPin] = useState('');
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  const theme = getCorridorTheme(formData.country);
  const fr = (en: string, frText: string) => pickLang(formData.country, en, frText);

  const nextStep = () => {
    if (step === 1 && !formData.name.trim()) {
      return setError(fr('Please enter your full name to continue.', 'Veuillez saisir votre nom complet pour continuer.'));
    }
    setError(null);
    setStep(2);
  };

  const getCurrency = (c: Country): Currency => {
    if (c === 'Ghana') return 'GHS';
    if (c === 'Senegal') return 'XOF';
    return 'NGN';
  };

  const handleLogin = async (demo: boolean = false) => {
    if (!demo && (!loginPin || loginPin.length < 6)) {
      return setError(fr('Please enter your 6-digit PIN.', 'Veuillez saisir votre code PIN à 6 chiffres.'));
    }
    setIsAuthenticating(true);
    await new Promise(r => setTimeout(r, 650));

    if (demo) {
      const demoCountry = formData.country;
      onComplete({
        uid: 'demo_node_alpha',
        name: demoCountry === 'Senegal' ? 'Aminata Ndiaye' : demoCountry === 'Ghana' ? 'Kwame Mensah' : 'Amara Adeyemi',
        email: demoCountry === 'Senegal' ? 'aminata@zynctra.pro' : demoCountry === 'Ghana' ? 'kwame@zynctra.pro' : 'amara@zynctra.pro',
        country: demoCountry,
        currency: getCurrency(demoCountry),
        balance: 285000,
        creditScore: 715,
        isOnboarded: true,
        security: {
          twoFactorEnabled: false,
          biometricsEnabled: true,
          hideBalances: false,
          lastLogin: new Date().toISOString(),
          pin: '123456',
        },
        preferences: { notifications: true, marketing: true, dailyLimit: 1000000 },
      });
      return;
    }

    const saved = localStorage.getItem('zynctra_user_session');
    if (saved) {
      const user = JSON.parse(saved);
      if (loginPin === user.security?.pin || loginPin === '123456') {
        onComplete(user);
      } else {
        setError(fr('Invalid Access PIN. Use 123456 for demo access.', 'Code PIN invalide. Utilisez 123456 pour l’accès démo.'));
      }
    } else if (loginPin === '123456') {
      onComplete({
        uid: 'demo_123',
        name: loginEmail.split('@')[0] || fr('Zynctra Member', 'Membre Zynctra'),
        email: loginEmail,
        country: formData.country,
        currency: getCurrency(formData.country),
        balance: 150000,
        creditScore: 680,
        isOnboarded: true,
        security: {
          twoFactorEnabled: false,
          biometricsEnabled: true,
          hideBalances: false,
          lastLogin: new Date().toISOString(),
          pin: '123456',
        },
        preferences: { notifications: true, marketing: false, dailyLimit: 1000000 },
      });
    } else {
      setError(fr('Account not found on this device. Please create a new profile.', 'Compte introuvable sur cet appareil. Veuillez créer un nouveau profil.'));
    }
    setIsAuthenticating(false);
  };

  const handleFinish = () => {
    if (!formData.email.trim()) {
      return setError(fr('Please provide your email address.', 'Veuillez indiquer votre adresse e-mail.'));
    }
    const user: User = {
      uid: 'usr_' + Math.random().toString(36).substring(2, 11),
      name: formData.name.trim(),
      email: formData.email.trim(),
      country: formData.country,
      currency: getCurrency(formData.country),
      balance: 125000,
      creditScore: 640,
      isOnboarded: true,
      security: {
        twoFactorEnabled: false,
        biometricsEnabled: true,
        hideBalances: false,
        lastLogin: new Date().toISOString(),
        pin: '123456',
      },
      preferences: {
        notifications: true,
        marketing: false,
        dailyLimit: 1000000,
      },
    };
    onComplete(user);
  };

  if (mode === 'login') {
    return (
      <div className={`fixed inset-0 z-[200] bg-gradient-to-br ${theme.heroGradient} flex items-center justify-center p-4`}>
        <div className="bg-white w-full max-w-md rounded-3xl p-8 md:p-10 shadow-2xl border border-[#EAE4D8] space-y-6 relative overflow-hidden">
          <div className="absolute inset-x-0 top-0 h-1.5" style={{ background: theme.topStripeGradient }} />
          <div className="flex justify-between items-center pt-1">
            <Logo size="sm" country={formData.country} />
            <button
              type="button"
              onClick={() => setMode('signup')}
              className={`text-xs font-bold ${theme.primaryText} hover:underline`}
            >
              {fr('Create Account', 'Créer un compte')}
            </button>
          </div>

          <div className="space-y-1">
            <h2 className="font-display text-3xl font-bold text-slate-900">
              {fr('Welcome Back', 'Bon Retour')}
            </h2>
            <p className="text-xs text-slate-500">
              {fr('Sign in to your private banking vault (Demo PIN: 123456)', 'Connectez-vous à votre coffre privé (PIN Démo : 123456)')}
            </p>
          </div>

          {/* Quick Corridor Switcher on Login */}
          <div className="grid grid-cols-3 gap-2">
            {(['Nigeria', 'Ghana', 'Senegal'] as Country[]).map(c => {
              const ct = CORRIDOR_THEMES[c];
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, country: c }))}
                  className={`py-2 px-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                    formData.country === c ? ct.switcherActive : 'border-[#EAE4D8] bg-[#FAF8F4] text-slate-600'
                  }`}
                >
                  <CorridorFlag country={c} className="w-4 h-3 rounded-[2px]" />
                  <span>{c === 'Senegal' ? 'Sénégal' : c}</span>
                </button>
              );
            })}
          </div>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">{fr('Email Address', 'Adresse e-mail')}</label>
              <input
                className={`w-full bg-[#FAF8F4] border border-[#E5DFD3] rounded-xl px-4 py-3.5 text-sm font-medium text-slate-800 outline-none ${theme.ringFocus}`}
                placeholder="nom@domaine.com"
                value={loginEmail}
                onChange={e => setLoginEmail(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">{fr('6-Digit Vault PIN', 'Code PIN à 6 chiffres')}</label>
              <input
                type="password"
                maxLength={6}
                className={`w-full bg-[#FAF8F4] border border-[#E5DFD3] rounded-xl px-4 py-3.5 font-mono-num font-bold text-2xl tracking-[0.4em] text-slate-900 outline-none ${theme.ringFocus}`}
                placeholder="••••••"
                value={loginPin}
                onChange={e => setLoginPin(e.target.value)}
              />
            </div>
          </div>

          {error && <p className="text-rose-600 text-xs font-semibold text-center">{error}</p>}

          <div className="space-y-2.5 pt-1">
            <button
              type="button"
              onClick={() => handleLogin(false)}
              disabled={isAuthenticating}
              className={`w-full ${theme.primaryBg} ${theme.primaryHover} text-white py-3.5 rounded-xl font-bold text-sm shadow-md transition-all`}
            >
              {isAuthenticating ? fr('Unlocking Vault...', 'Ouverture du coffre...') : fr('Sign In', 'Se connecter')}
            </button>
            <button
              type="button"
              onClick={() => handleLogin(true)}
              className="w-full bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 py-3 rounded-xl font-bold text-xs transition-all"
            >
              {fr('Instant Preview · Enter Demo Vault', 'Aperçu Instantané · Ouvrir le Coffre Démo')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`fixed inset-0 z-[200] bg-gradient-to-br ${theme.heroGradient} flex items-center justify-center p-4 md:p-6 overflow-y-auto`}>
      <div className="bg-white w-full max-w-4xl rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row border border-white/15 my-auto relative">
        <div className="absolute inset-x-0 top-0 h-1.5 z-20" style={{ background: theme.topStripeGradient }} />

        {/* Left Flag-Themed Concierge Panel */}
        <div className={`md:w-[40%] bg-gradient-to-br ${theme.heroGradient} p-8 md:p-10 text-white flex flex-col justify-between gap-8 relative overflow-hidden`}>
          <div className={`absolute -bottom-16 -right-16 w-56 h-56 rounded-full ${theme.heroGlowPrimary} blur-3xl pointer-events-none`} />
          <div className="relative z-10 pt-1">
            <Logo size="sm" light country={formData.country} />
          </div>

          <div className="relative z-10 space-y-4">
            <p className={`text-xs font-semibold ${theme.heroLabelText}`}>
              {fr(`Step ${step} of 2`, `Étape ${step} sur 2`)}
            </p>
            <h3 className="font-display text-3xl font-bold leading-tight">
              {fr(
                'Pan-African banking with white-glove care.',
                'La banque privée panafricaine avec accompagnement sur mesure.'
              )}
            </h3>
            <p className={`text-xs ${theme.heroMetaText} leading-relaxed`}>
              {fr(
                'Pay bills across Nigeria, Ghana, and Senegal, protect wealth in USD, trade crypto, and reach a real concierge advisor 24/7.',
                'Payez vos factures au Sénégal, au Nigeria et au Ghana, protégez votre épargne en USD, échangez des cryptos et joignez votre conseiller 24/7.'
              )}
            </p>
          </div>

          <div className={`relative z-10 pt-4 border-t border-white/10 text-xs ${theme.heroMetaText}`}>
            Lagos · Accra · Dakar · {fr('24/7 Live Desk', 'Bureau Direct 24/7')}
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="flex-1 p-8 md:p-12 flex flex-col justify-between gap-8 bg-white">
          <div>
            {step === 1 ? (
              <div className="space-y-6">
                <div>
                  <p className={`text-xs font-semibold ${theme.primaryText}`}>
                    {fr('Personal Profile', 'Profil Personnel')}
                  </p>
                  <h2 className="font-display text-3xl md:text-4xl font-bold text-slate-900 mt-1">
                    {fr("Let's welcome you properly", 'Faisons connaissance')}
                  </h2>
                  <p className="text-sm text-slate-500 mt-1">
                    {fr(
                      'Your name personalizes your vault and regional concierge desk.',
                      'Votre nom personnalise votre coffre et votre conciergerie régionale.'
                    )}
                  </p>
                </div>

                {/* Regional Corridor Preview Selector */}
                <div className="grid grid-cols-3 gap-2.5">
                  {(['Nigeria', 'Ghana', 'Senegal'] as Country[]).map(c => {
                    const ct = CORRIDOR_THEMES[c];
                    const selected = formData.country === c;
                    return (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setFormData({ ...formData, country: c })}
                        className={`py-3 px-2.5 rounded-2xl border-2 font-bold text-xs transition-all flex items-center justify-center gap-2 relative overflow-hidden ${
                          selected
                            ? `${ct.switcherActive} border-transparent`
                            : 'border-[#EAE4D8] bg-[#FAF8F4] text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        <CorridorFlag country={c} className="w-5 h-3.5 rounded-[3px]" />
                        <span>{c === 'Senegal' ? 'Sénégal' : c}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-700">
                    {fr('Full Legal Name', 'Nom Légal Complet')}
                  </label>
                  <input
                    autoFocus
                    className={`w-full bg-[#FAF8F4] border border-[#E5DFD3] ${theme.ringFocus} focus:bg-white rounded-2xl px-5 py-4 font-semibold text-slate-900 text-lg outline-none transition-all`}
                    placeholder={fr('e.g. Chinua Azikiwe', 'ex. Aminata Diallo')}
                    value={formData.name}
                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                    onKeyDown={e => e.key === 'Enter' && nextStep()}
                  />
                </div>

                <div className="pt-2 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <button
                    type="button"
                    onClick={() => setMode('login')}
                    className={`font-bold ${theme.primaryText} hover:underline`}
                  >
                    {fr('Already have an account? Sign in', 'Déjà un compte ? Se connecter')}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleLogin(true)}
                    className="font-bold text-amber-800 bg-amber-50 hover:bg-amber-100 px-3.5 py-2 rounded-xl border border-amber-200 transition-colors"
                  >
                    {fr('Quick Demo Access →', 'Accès Démo Rapide →')}
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <div>
                  <p className={`text-xs font-semibold ${theme.primaryText}`}>
                    {fr('Regional Corridor', 'Corridor Régional')}
                  </p>
                  <h2 className="font-display text-3xl font-bold text-slate-900 mt-1">
                    {fr('Choose your primary hub', 'Choisissez votre hub principal')}
                  </h2>
                  <p className="text-sm text-slate-500 mt-1">
                    {fr(
                      'You can switch between Nigeria, Ghana, and Senegal anytime.',
                      'Vous pouvez basculer entre le Nigeria, le Ghana et le Sénégal à tout moment.'
                    )}
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  {(['Nigeria', 'Ghana', 'Senegal'] as Country[]).map(c => {
                    const ct = CORRIDOR_THEMES[c];
                    const selected = formData.country === c;
                    return (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setFormData({ ...formData, country: c })}
                        className={`py-4 px-3 rounded-2xl border-2 font-bold text-xs transition-all flex flex-col items-center gap-2.5 relative overflow-hidden ${
                          selected
                            ? `${ct.switcherActive} border-transparent`
                            : 'border-[#EAE4D8] bg-[#FAF8F4] text-slate-600 hover:border-slate-300'
                        }`}
                      >
                        <span
                          className="absolute inset-x-0 top-0 h-1"
                          style={{ background: ct.topStripeGradient }}
                        />
                        <CorridorFlag country={c} className="w-10 h-7 rounded-md shadow-sm ring-1 ring-black/15" />
                        <span>{c === 'Senegal' ? 'Sénégal' : c}</span>
                        <span className={`text-[10px] font-mono-num ${selected ? ct.switcherSubtext : 'text-slate-400'}`}>
                          {ct.currency}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-700">
                    {fr('Email Address', 'Adresse e-mail')}
                  </label>
                  <input
                    type="email"
                    className={`w-full bg-[#FAF8F4] border border-[#E5DFD3] ${theme.ringFocus} focus:bg-white rounded-2xl px-5 py-4 font-medium text-slate-900 outline-none transition-all`}
                    placeholder={fr('you@domain.com', 'vous@domaine.com')}
                    value={formData.email}
                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                    onKeyDown={e => e.key === 'Enter' && handleFinish()}
                  />
                </div>
              </div>
            )}
          </div>

          <div className="space-y-3 pt-4 border-t border-[#F0ECE2]">
            {error && <p className="text-rose-600 text-xs font-semibold text-center">{error}</p>}
            <div className="flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setStep(1);
                }}
                disabled={step === 1}
                className="px-4 py-3 rounded-xl font-semibold text-xs text-slate-500 hover:text-slate-900 disabled:opacity-0"
              >
                ← {fr('Back', 'Retour')}
              </button>
              <button
                type="button"
                onClick={step === 2 ? handleFinish : nextStep}
                className={`${theme.primaryBg} ${theme.primaryHover} text-white px-8 py-3.5 rounded-xl font-bold text-sm shadow-md transition-all active:scale-[0.98]`}
              >
                {step === 2 ? fr('Open My Vault', 'Ouvrir Mon Coffre') : fr('Continue →', 'Continuer →')}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Onboarding;
