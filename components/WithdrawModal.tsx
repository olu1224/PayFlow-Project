import React, { useState } from 'react';
import { Currency, Country } from '../types';
import { getCorridorTheme, isFrench } from '../corridorTheme';

interface WithdrawModalProps {
  isOpen: boolean;
  onClose: () => void;
  currency: Currency;
  country: Country;
  balance: number;
  onWithdraw: (amount: number, destination: string) => void;
}

const WithdrawModal: React.FC<WithdrawModalProps> = ({ isOpen, onClose, currency, country, balance, onWithdraw }) => {
  const theme = getCorridorTheme(country);
  const fr = isFrench(country);

  const [amount, setAmount] = useState('');
  const [bankName, setBankName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState(1);

  if (!isOpen) return null;

  const currencySymbol = currency === 'NGN' ? '₦' : currency === 'GHS' ? 'GH₵' : 'CFA';
  const bankPlaceholder =
    country === 'Senegal' ? 'ex. CBAO / Wave / Orange Money' : country === 'Ghana' ? 'e.g. GCB Bank / Ecobank' : 'e.g. Zenith Bank';

  const handleComplete = () => {
    const amt = parseFloat(amount);
    setError(null);
    if (!amt || amt <= 0) {
      setError(fr ? 'Veuillez saisir un montant valide.' : 'Please enter a valid withdrawal amount.');
      return;
    }
    if (amt > balance) {
      setError(fr ? 'Solde insuffisant dans votre coffre.' : 'Insufficient funds in your vault.');
      return;
    }
    if (!bankName.trim() || !accountNumber.trim()) {
      setError(
        fr
          ? 'Veuillez renseigner la banque et le numéro de compte.'
          : 'Please enter both the destination bank and account number.'
      );
      return;
    }
    onWithdraw(amt, `${bankName.trim()} (${accountNumber.trim()})`);
    setStep(2);
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-md animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative bg-white w-full max-w-md rounded-3xl shadow-2xl border border-[#EAE4D8] overflow-hidden animate-in zoom-in-95 duration-200"
        onClick={e => e.stopPropagation()}
      >
        <div className="h-1.5 w-full" style={{ background: theme.topStripeGradient }} />
        <div className="p-7 md:p-8">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="font-display text-2xl font-bold text-slate-900">
                {fr ? 'Retirer des Fonds' : 'Withdraw Funds'}
              </h2>
              <p className={`text-xs font-semibold ${theme.primaryText} mt-0.5`}>
                {fr ? 'Virement vers banque ou mobile money' : `${country} Instant Payout Rail`}
              </p>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-xl transition-all text-slate-400 hover:text-slate-900">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            </button>
          </div>

          {step === 1 ? (
            <div className="space-y-5">
              <div className={`${theme.softBg} border ${theme.softBorder} p-4 rounded-2xl`}>
                <p className="text-[11px] font-semibold text-slate-500 mb-0.5">
                  {fr ? 'Solde Disponible' : 'Available Balance'}
                </p>
                <p className={`font-mono-num text-xl font-bold ${theme.primaryText}`}>
                  {currencySymbol}
                  {balance.toLocaleString()}
                </p>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-600">
                  {fr ? `Montant du Retrait (${currencySymbol})` : `Withdraw Amount (${currencySymbol})`}
                </label>
                <input
                  type="number"
                  className={`w-full bg-[#FAF8F4] border border-[#E5DFD3] rounded-2xl px-5 py-3.5 font-mono-num font-bold text-2xl ${theme.ringFocus} focus:bg-white focus:outline-none`}
                  placeholder="0.00"
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 gap-3.5">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-600">
                    {fr ? 'Banque / Opérateur' : 'Select Bank'}
                  </label>
                  <input
                    type="text"
                    className={`w-full bg-[#FAF8F4] border border-[#E5DFD3] rounded-xl px-4 py-3 text-sm font-semibold ${theme.ringFocus} focus:bg-white focus:outline-none`}
                    placeholder={bankPlaceholder}
                    value={bankName}
                    onChange={e => setBankName(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-600">
                    {fr ? 'Numéro de Compte / Téléphone' : 'Account Number'}
                  </label>
                  <input
                    type="text"
                    className={`w-full bg-[#FAF8F4] border border-[#E5DFD3] rounded-xl px-4 py-3 text-sm font-mono-num font-semibold ${theme.ringFocus} focus:bg-white focus:outline-none`}
                    placeholder={fr ? 'RIB / Compte ou numéro 77...' : '10 digits'}
                    value={accountNumber}
                    onChange={e => setAccountNumber(e.target.value)}
                  />
                </div>
              </div>

              {error && (
                <div className="bg-rose-50 border border-rose-200 px-4 py-3 rounded-xl text-xs font-semibold text-rose-700">
                  {error}
                </div>
              )}

              <button
                onClick={handleComplete}
                className={`w-full ${theme.primaryBg} ${theme.primaryHover} text-white py-4 rounded-2xl font-bold text-sm shadow-lg transition-all flex items-center justify-center gap-2`}
              >
                <span>{fr ? 'Valider le Retrait' : 'Process Withdrawal'}</span>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M5 12h14" />
                  <path d="m12 5 7 7-7 7" />
                </svg>
              </button>
            </div>
          ) : (
            <div className="text-center py-8 space-y-5">
              <div className={`w-20 h-20 ${theme.softBg} ${theme.primaryText} rounded-full flex items-center justify-center mx-auto`}>
                <svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                  <path d="M20 6 9 17l-5-5" />
                </svg>
              </div>
              <h3 className="font-display text-2xl font-bold text-slate-900">
                {fr ? 'Retrait Initié' : 'Withdrawal Initiated'}
              </h3>
              <p className="text-slate-500 text-sm">
                {fr
                  ? 'Les fonds parviendront sur votre compte bancaire sous 2 heures.'
                  : 'Funds will reach your bank account within 2 hours.'}
              </p>
              <button
                onClick={onClose}
                className={`w-full ${theme.primaryBg} ${theme.primaryHover} text-white py-3.5 rounded-2xl font-bold text-sm transition-all`}
              >
                {fr ? 'Terminer' : 'Done'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default WithdrawModal;
