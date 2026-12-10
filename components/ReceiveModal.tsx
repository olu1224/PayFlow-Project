import React, { useState } from 'react';
import { User } from '../types';
import QrMatrix from './QrMatrix';
import { getCorridorTheme, isFrench } from '../corridorTheme';

interface ReceiveModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User;
}

const BANK_DETAILS: Record<string, { bank: string; account: string; routing: string }> = {
  Nigeria: { bank: 'Zynctra Microfinance / Providus Grid', account: '9084 1120 48', routing: 'NIP Instant Settlement' },
  Ghana: { bank: 'Zynctra Ghana / Ecobank Corridor', account: '1441 0089 2310', routing: 'GhIPSS Instant Pay' },
  Senegal: { bank: 'Zynctra UEMOA / Partenaire CBAO', account: 'SN08 0100 4412 9082', routing: 'GIM-UEMOA Express' },
};

const ReceiveModal: React.FC<ReceiveModalProps> = ({ isOpen, onClose, user }) => {
  const theme = getCorridorTheme(user.country);
  const fr = isFrench(user.country);
  const countryLabel = fr ? theme.corridorName.fr : theme.corridorName.en;

  const [activeMethod, setActiveMethod] = useState<'transfer' | 'link'>('link');
  const [requestAmount, setRequestAmount] = useState('100000');
  const [copiedNotice, setCopiedNotice] = useState<string | null>(null);
  const [isSharing, setIsSharing] = useState(false);

  if (!isOpen) return null;

  const currencySymbol = theme.symbol;
  const baseUrl = window.location.origin + window.location.pathname;
  const zynctraPayload = `${baseUrl}#/settle?node=${user.name.replace(/\s+/g, '+')}&amt=${requestAmount || '0'}&curr=${user.currency}`;
  const displayAmount = parseFloat(requestAmount || '0').toLocaleString();
  const bankInfo = BANK_DETAILS[user.country] || BANK_DETAILS.Nigeria;

  const copyValue = (text: string, label: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedNotice(label);
    setTimeout(() => setCopiedNotice(null), 2200);
  };

  const handleShareRequest = async () => {
    const shareData = {
      title: fr ? 'Demande de Paiement Zynctra Pro' : 'Zynctra Pro Payment Request',
      text: fr
        ? `Merci de régler ${user.currency} ${displayAmount} à ${user.name} sur Zynctra Pro :`
        : `Please settle ${user.currency} ${displayAmount} to ${user.name} on Zynctra Pro:`,
      url: zynctraPayload,
    };

    if (navigator.share) {
      try {
        setIsSharing(true);
        await navigator.share(shareData);
      } catch (err) {
        console.error('Sharing cancelled', err);
      } finally {
        setIsSharing(false);
      }
    } else {
      copyValue(zynctraPayload, fr ? 'Lien de paiement copié' : 'Payment link copied');
    }
  };

  return (
    <div
      className="fixed inset-0 z-[250] flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-md animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative bg-white w-full max-w-md rounded-3xl shadow-2xl border border-[#EAE4D8] overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col max-h-[90dvh]"
        onClick={e => e.stopPropagation()}
      >
        <div className="h-1.5 w-full shrink-0" style={{ background: theme.topStripeGradient }} />
        <div className="px-7 pt-6 pb-4 flex justify-between items-start shrink-0">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900">
              {fr ? 'Recevoir des Fonds' : 'Receive Funds'}
            </h2>
            <p className={`text-xs font-medium ${theme.primaryText} mt-0.5`}>
              {fr ? `Réception sans frais · ${countryLabel}` : `Zero-fee incoming settlement · ${countryLabel}`}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors"
            aria-label={fr ? 'Fermer' : 'Close Receive Modal'}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-7 pb-7 luxury-scrollbar space-y-6">
          <div className="flex p-1 bg-[#FAF8F4] border border-[#EAE4D8] rounded-xl">
            <button
              onClick={() => setActiveMethod('link')}
              className={`flex-1 py-2.5 rounded-lg font-semibold text-xs transition-all ${
                activeMethod === 'link' ? theme.activePill : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              {fr ? 'QR Express & Lien' : 'Express QR & Link'}
            </button>
            <button
              onClick={() => setActiveMethod('transfer')}
              className={`flex-1 py-2.5 rounded-lg font-semibold text-xs transition-all ${
                activeMethod === 'transfer' ? theme.activePill : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              {fr ? 'Virement Bancaire Direct' : 'Direct Bank Transfer'}
            </button>
          </div>

          {copiedNotice && (
            <div className={`${theme.softBg} border ${theme.softBorder} ${theme.primaryText} px-4 py-2.5 rounded-xl text-xs font-semibold text-center`}>
              {copiedNotice}
            </div>
          )}

          {activeMethod === 'link' ? (
            <div className="space-y-5">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-600">
                  {fr ? 'Montant Demandé' : 'Requested Amount'}
                </label>
                <div className="bg-[#FAF8F4] border border-[#E5DFD3] rounded-2xl px-5 py-3.5 flex items-center gap-3 focus-within:bg-white transition-all">
                  <span className={`text-lg font-bold ${theme.primaryText}`}>{currencySymbol}</span>
                  <input
                    type="number"
                    className="w-full bg-transparent font-mono-num font-bold text-2xl text-slate-900 outline-none"
                    value={requestAmount}
                    onChange={e => setRequestAmount(e.target.value)}
                  />
                </div>
              </div>

              <div className="bg-[#FAF8F4] p-6 rounded-2xl border border-[#EAE4D8] flex flex-col items-center">
                <div className="bg-white p-4 rounded-2xl shadow-sm border border-[#EAE4D8] mb-5">
                  <QrMatrix value={zynctraPayload} size={176} fgColor="#0A1614" accentColor={theme.qrAccent} />
                </div>

                <div className="text-center space-y-1 mb-5">
                  <p className="font-bold text-slate-900 text-base">
                    {currencySymbol}
                    {displayAmount} {fr ? 'Demandés' : 'Requested'}
                  </p>
                  <p className="text-xs text-slate-500">
                    {fr
                      ? 'Scannez avec un lecteur QR Zynctra ou partagez le lien ci-dessous.'
                      : 'Scan with any Zynctra QR scanner or share the link below.'}
                  </p>
                </div>

                <div className="flex gap-2.5 w-full">
                  <button
                    onClick={handleShareRequest}
                    disabled={isSharing}
                    className={`flex-1 ${theme.primaryBg} ${theme.primaryHover} text-white py-3 rounded-xl font-semibold text-xs flex items-center justify-center gap-2 transition-all active:scale-[0.98]`}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
                      <polyline points="16 6 12 2 8 6" />
                      <line x1="12" y1="2" x2="12" y2="15" />
                    </svg>
                    {fr ? 'Partager le Lien' : 'Share Link'}
                  </button>
                  <button
                    onClick={() => setRequestAmount('')}
                    className="px-4 bg-white border border-[#E5DFD3] text-slate-700 py-3 rounded-xl font-semibold text-xs hover:bg-slate-50 transition-all"
                  >
                    {fr ? 'Effacer' : 'Clear'}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-[#FAF8F4] p-6 rounded-2xl border border-[#EAE4D8] space-y-4">
              <div>
                <p className="text-xs text-slate-500 font-medium">{fr ? 'Titulaire du Compte' : 'Account Holder'}</p>
                <p className="text-base font-bold text-slate-900 mt-0.5">{user.name}</p>
              </div>
              <div className="pt-3 border-t border-[#EAE4D8]">
                <p className="text-xs text-slate-500 font-medium">{fr ? 'Banque Réceptrice' : 'Receiving Bank'}</p>
                <p className="text-sm font-bold text-slate-900 mt-0.5">{bankInfo.bank}</p>
                <p className={`text-xs ${theme.primaryText} mt-0.5`}>{bankInfo.routing}</p>
              </div>
              <div className="pt-3 border-t border-[#EAE4D8] flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs text-slate-500 font-medium">
                    {fr ? 'Numéro de Compte' : 'Account Number'} ({user.currency})
                  </p>
                  <p className="font-mono-num text-lg font-bold text-slate-900 mt-0.5">{bankInfo.account}</p>
                </div>
                <button
                  onClick={() =>
                    copyValue(
                      bankInfo.account.replace(/\s/g, ''),
                      fr ? 'Numéro de compte copié' : 'Account number copied'
                    )
                  }
                  className={`px-4 py-2 ${theme.primaryBg} ${theme.primaryHover} text-white rounded-xl text-xs font-semibold transition-all`}
                >
                  {fr ? 'Copier' : 'Copy'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReceiveModal;
