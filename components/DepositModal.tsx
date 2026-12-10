import React, { useState, useMemo } from 'react';
import { User } from '../types';
import { getCorridorTheme, isFrench } from '../corridorTheme';

interface DepositModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User;
  onDeposit: (amount: number, method: string) => void;
}

const DepositModal: React.FC<DepositModalProps> = ({ isOpen, onClose, user, onDeposit }) => {
  const theme = getCorridorTheme(user.country);
  const fr = isFrench(user.country);
  const countryLabel = fr ? theme.corridorName.fr : theme.corridorName.en;

  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState('card');
  const [step, setStep] = useState(1);
  const [error, setError] = useState<string | null>(null);

  const regulatoryMax = useMemo(() => {
    switch (user.country) {
      case 'Ghana':
        return { daily: 50000, monthly: 500000 };
      case 'Senegal':
        return { daily: 5000000, monthly: 50000000 };
      case 'Nigeria':
      default:
        return { daily: 5000000, monthly: 50000000 };
    }
  }, [user.country]);

  const [limits, setLimits] = useState({
    daily: Math.min(user.preferences.dailyLimit || 1000000, regulatoryMax.daily),
    monthly: Math.min((user.preferences.dailyLimit || 1000000) * 10, regulatoryMax.monthly),
  });

  if (!isOpen) return null;

  const currencySymbol = theme.symbol;

  const handleComplete = () => {
    const amt = parseFloat(amount);
    setError(null);

    if (!amt || amt <= 0) {
      setError(
        fr ? 'Veuillez saisir le montant à déposer.' : 'Please enter how much you want to add.'
      );
      return;
    }

    if (amt > limits.daily) {
      setError(
        fr
          ? `Le montant dépasse votre plafond journalier de ${currencySymbol}${limits.daily.toLocaleString()}. Ajustez-le ci-dessous si besoin.`
          : `Amount exceeds your daily limit of ${currencySymbol}${limits.daily.toLocaleString()}. Change it below if needed.`
      );
      return;
    }

    if (limits.daily > regulatoryMax.daily) {
      setError(
        fr
          ? `Le plafond journalier maximal autorisé est de ${currencySymbol}${regulatoryMax.daily.toLocaleString()}.`
          : `Maximum daily limit allowed is ${currencySymbol}${regulatoryMax.daily.toLocaleString()}.`
      );
      return;
    }

    onDeposit(amt, method);
    setStep(2);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-md animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-[#EAE4D8] overflow-hidden animate-in zoom-in-95 duration-200 max-h-[95dvh] flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        <div className="h-1.5 w-full shrink-0" style={{ background: theme.topStripeGradient }} />
        <div className="p-7 md:p-9 overflow-y-auto luxury-scrollbar">
          <div className="flex justify-between items-center mb-7">
            <div className="space-y-1">
              <h2 className="font-display text-3xl font-bold text-slate-900 tracking-tight">
                {fr ? 'Alimenter le Compte' : 'Add Money'}
              </h2>
              <p className={`text-xs font-semibold ${theme.primaryText}`}>
                {fr ? `Passerelle Sécurisée ${countryLabel}` : `${countryLabel} Secure Gateway`}
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2.5 bg-[#FAF8F4] text-slate-400 hover:text-slate-900 rounded-xl transition-all"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          </div>

          {step === 1 ? (
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-600 ml-1">
                  {fr ? `Combien souhaitez-vous déposer ? (${currencySymbol})` : `How much to add? (${currencySymbol})`}
                </label>
                <div className="relative">
                  <span className={`absolute left-6 top-1/2 -translate-y-1/2 font-bold ${theme.primaryText} text-2xl`}>
                    {currencySymbol}
                  </span>
                  <input
                    type="number"
                    autoFocus
                    className={`w-full bg-[#FAF8F4] border-2 border-[#EAE4D8] rounded-2xl pl-16 pr-6 py-5 font-mono-num font-bold text-3xl text-slate-900 ${theme.ringFocus} focus:bg-white outline-none transition-all placeholder-slate-300`}
                    placeholder="0.00"
                    value={amount}
                    onChange={e => setAmount(e.target.value)}
                  />
                </div>
              </div>

              <div className={`${theme.softBg} p-5 rounded-2xl border ${theme.softBorder} space-y-4`}>
                <div className="flex items-center gap-2">
                  <h3 className={`text-xs font-bold ${theme.primaryText}`}>
                    {fr ? 'Plafonds de Dépenses Sécurisés' : 'Safe Spending Limits'}
                  </h3>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-semibold text-slate-600">
                      {fr ? 'Plafond Journalier' : 'Daily Limit'}
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[11px] font-bold text-slate-400">
                        {currencySymbol}
                      </span>
                      <input
                        type="number"
                        className={`w-full bg-white border border-slate-200 rounded-xl pl-10 pr-3 py-2.5 text-sm font-mono-num font-bold text-slate-700 ${theme.ringFocus} outline-none`}
                        value={limits.daily}
                        onChange={e => setLimits({ ...limits, daily: parseFloat(e.target.value) || 0 })}
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-semibold text-slate-600">
                      {fr ? 'Plafond Mensuel' : 'Monthly Limit'}
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[11px] font-bold text-slate-400">
                        {currencySymbol}
                      </span>
                      <input
                        type="number"
                        className={`w-full bg-white border border-slate-200 rounded-xl pl-10 pr-3 py-2.5 text-sm font-mono-num font-bold text-slate-700 ${theme.ringFocus} outline-none`}
                        value={limits.monthly}
                        onChange={e => setLimits({ ...limits, monthly: parseFloat(e.target.value) || 0 })}
                      />
                    </div>
                  </div>
                </div>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  {fr
                    ? 'Ajuster ces plafonds protège votre coffre contre toute dépense non autorisée.'
                    : 'Adjusting these limits keeps your money safe from unauthorized spending.'}
                </p>
              </div>

              <div className="space-y-2.5">
                <label className="block text-xs font-semibold text-slate-600 ml-1">
                  {fr ? 'Comment souhaitez-vous payer ?' : 'How would you like to pay?'}
                </label>
                <div className="grid grid-cols-2 gap-3.5">
                  <button
                    onClick={() => setMethod('card')}
                    className={`flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-all ${
                      method === 'card'
                        ? `${theme.softBorder} ${theme.softBg} ${theme.primaryText} shadow-sm`
                        : 'border-[#EAE4D8] bg-[#FAF8F4] text-slate-500 hover:border-slate-300'
                    }`}
                  >
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3">
                      <rect width="20" height="14" x="2" y="5" rx="2" />
                      <line x1="2" y1="10" x2="22" y2="10" />
                    </svg>
                    <span className="font-bold text-xs">{fr ? 'Carte Bancaire' : 'ATM Card'}</span>
                  </button>
                  <button
                    onClick={() => setMethod('transfer')}
                    className={`flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-all ${
                      method === 'transfer'
                        ? `${theme.softBorder} ${theme.softBg} ${theme.primaryText} shadow-sm`
                        : 'border-[#EAE4D8] bg-[#FAF8F4] text-slate-500 hover:border-slate-300'
                    }`}
                  >
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3">
                      <path d="M3 10h18" />
                      <path d="M7 15h10" />
                      <path d="M2 6h20" />
                      <path d="M2 18h20" />
                    </svg>
                    <span className="font-bold text-xs">{fr ? 'Virement Bancaire' : 'Bank Transfer'}</span>
                  </button>
                </div>
              </div>

              {error && (
                <div className="bg-rose-50 border border-rose-200 p-4 rounded-2xl flex gap-3 animate-in slide-in-from-bottom-2">
                  <svg className="text-rose-500 shrink-0 mt-0.5" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8">
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="8" x2="12" y2="12" />
                    <line x1="12" y1="16" x2="12.01" y2="16" />
                  </svg>
                  <p className="text-xs font-semibold text-rose-800 leading-snug">{error}</p>
                </div>
              )}

              <button
                onClick={handleComplete}
                className={`w-full ${theme.primaryBg} ${theme.primaryHover} text-white py-4 rounded-2xl font-bold text-sm shadow-lg active:scale-[0.98] transition-all flex items-center justify-center gap-2.5`}
              >
                <span>{fr ? 'Déposer Maintenant' : 'Add Money Now'}</span>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8">
                  <path d="M5 12h14" />
                  <path d="m12 5 7 7-7 7" />
                </svg>
              </button>
            </div>
          ) : (
            <div className="text-center py-8 space-y-6 animate-in zoom-in-95">
              <div className={`w-24 h-24 ${theme.softBg} ${theme.primaryText} rounded-full flex items-center justify-center mx-auto shadow-inner`}>
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2">
                  <path d="M20 6 9 17l-5-5" />
                </svg>
              </div>
              <div className="space-y-2">
                <h3 className="font-display text-3xl font-bold text-slate-900">
                  {fr ? 'Dépôt Effectué !' : 'Done!'}
                </h3>
                <p className="text-slate-600 font-semibold text-base">
                  {fr
                    ? `Vous avez ajouté ${currencySymbol}${Number(amount).toLocaleString()} à votre coffre.`
                    : `You successfully added ${currencySymbol}${Number(amount).toLocaleString()}.`}
                </p>
              </div>
              <button
                onClick={onClose}
                className={`w-full ${theme.primaryBg} ${theme.primaryHover} text-white py-4 rounded-2xl font-bold text-sm transition-all`}
              >
                {fr ? 'Retour à l’Accueil' : 'Go Back to Home'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DepositModal;
