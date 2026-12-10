import React, { useState } from 'react';
import { User, StoredCard } from '../types';
import { getCorridorTheme, isFrench } from '../corridorTheme';

interface DigitalWalletModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User;
  onAddCard: (card: Omit<StoredCard, 'id'>) => void;
}

const DigitalWalletModal: React.FC<DigitalWalletModalProps> = ({ isOpen, onClose, user, onAddCard }) => {
  const theme = getCorridorTheme(user.country);
  const fr = isFrench(user.country);

  const [activeTab, setActiveTab] = useState<'cards' | 'tap' | 'add'>('cards');
  const [tapStatus, setTapStatus] = useState<'idle' | 'holding' | 'success'>('idle');
  const [newCard, setNewCard] = useState({ brandName: 'Zynctra Elite', last4: '', type: 'visa' as any });

  if (!isOpen) return null;

  const cards = user.storedCards || [
    { id: '1', type: 'visa', last4: '4921', expiry: '12/28', color: 'bg-slate-900', brandName: 'Premium Black' },
    { id: '2', type: 'mastercard', last4: '8820', expiry: '05/27', color: 'bg-emerald-800', brandName: 'Regional Gold' },
  ];

  const handleTapStart = () => {
    setTapStatus('holding');
    setTimeout(() => {
      setTapStatus('success');
      setTimeout(() => {
        setTapStatus('idle');
        onClose();
      }, 2000);
    }, 3000);
  };

  return (
    <div
      className="fixed inset-0 z-[250] flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-xl animate-in fade-in duration-300"
      onClick={onClose}
    >
      <div
        className="bg-white w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl flex flex-col h-[85dvh] border border-[#EAE4D8]"
        onClick={e => e.stopPropagation()}
      >
        <div className="h-1.5 w-full shrink-0" style={{ background: theme.topStripeGradient }} />

        {/* Header */}
        <div className="px-7 pt-6 pb-2 flex justify-between items-center shrink-0">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900">
              {fr ? 'Coffre Cartes Virtuelles' : 'Digital Vault'}
            </h2>
            <p className={`text-xs font-semibold ${theme.primaryText} mt-0.5`}>
              {fr ? 'Cartes Chiffrées & Paiement Sans Contact' : 'Encrypted Payment Rails'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2.5 bg-[#FAF8F4] text-slate-400 hover:text-slate-900 rounded-xl transition-all"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="px-7 pt-3 pb-5">
          <div className="flex bg-[#FAF8F4] p-1 rounded-xl border border-[#EAE4D8]">
            <button
              onClick={() => setActiveTab('cards')}
              className={`flex-1 py-2.5 rounded-lg font-bold text-xs transition-all ${
                activeTab === 'cards' ? theme.activePill : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              {fr ? 'Mes Cartes' : 'My Cards'}
            </button>
            <button
              onClick={() => setActiveTab('tap')}
              className={`flex-1 py-2.5 rounded-lg font-bold text-xs transition-all ${
                activeTab === 'tap' ? theme.activePill : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              {fr ? 'Terminal Sans Contact' : 'Tap Terminal'}
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto px-7 pb-7 luxury-scrollbar">
          {activeTab === 'cards' && (
            <div className="space-y-5 animate-in slide-in-from-left-4">
              <div className="space-y-4">
                {cards.map(card => (
                  <div
                    key={card.id}
                    className={`${card.color} p-7 rounded-3xl text-white relative overflow-hidden shadow-xl group transition-all hover:scale-[1.01] cursor-pointer`}
                  >
                    <div className="absolute top-0 left-0 right-0 h-1" style={{ background: theme.topStripeGradient }} />
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl" />
                    <div className="flex justify-between items-start relative z-10">
                      <div className="space-y-1">
                        <p className="text-[11px] font-semibold opacity-75">{card.brandName}</p>
                        <p className="font-mono-num text-xl font-bold tracking-tight">•••• •••• •••• {card.last4}</p>
                      </div>
                      <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-md">
                        {card.type === 'visa' ? (
                          <span className="font-black italic text-sm">VISA</span>
                        ) : (
                          <div className="flex -space-x-2">
                            <div className="w-5 h-5 bg-rose-500 rounded-full opacity-80" />
                            <div className="w-5 h-5 bg-amber-500 rounded-full opacity-80" />
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="mt-10 flex justify-between items-end relative z-10">
                      <div className="space-y-0.5">
                        <p className="text-[10px] opacity-60">{fr ? 'Expiration' : 'Expiry'}</p>
                        <p className="font-mono-num text-xs font-bold">{card.expiry}</p>
                      </div>
                      <div className="bg-white/15 px-3 py-1 rounded-lg border border-white/15">
                        <p className="text-[10px] font-bold">{fr ? 'NFC Actif' : 'Tap Ready'}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <button
                onClick={() => setActiveTab('add')}
                className={`w-full border-2 border-dashed border-[#DFD8C8] p-7 rounded-3xl flex flex-col items-center justify-center gap-2 group hover:border-slate-400 transition-all text-slate-500 hover:text-slate-900`}
              >
                <div className={`w-11 h-11 ${theme.softBg} ${theme.primaryText} rounded-full flex items-center justify-center transition-all`}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8">
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                </div>
                <span className="font-bold text-xs">{fr ? 'Ajouter une Nouvelle Carte Virtuelle' : 'Add New Virtual Card'}</span>
              </button>
            </div>
          )}

          {activeTab === 'add' && (
            <div className="space-y-6 animate-in slide-in-from-right-4">
              <div className={`bg-gradient-to-br ${theme.heroGradient} p-7 rounded-3xl text-white space-y-5 relative overflow-hidden`}>
                <div className="absolute top-0 left-0 right-0 h-1" style={{ background: theme.topStripeGradient }} />
                <div className="flex justify-between items-start">
                  <p className={`text-xs font-semibold ${theme.heroLabelText}`}>
                    {fr ? 'Nouvelle Carte Zynctra' : 'New Zynctra Card'}
                  </p>
                  <div className="w-7 h-7 bg-white/20 rounded-full animate-pulse" />
                </div>
                <div className="space-y-3">
                  <div className="h-3.5 w-3/4 bg-white/15 rounded-full" />
                  <div className="h-3.5 w-1/2 bg-white/15 rounded-full" />
                </div>
              </div>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-600">
                    {fr ? 'Nom de la Carte' : 'Card Label'}
                  </label>
                  <input
                    className={`w-full bg-[#FAF8F4] border border-[#E5DFD3] rounded-xl px-4 py-3 text-sm font-semibold text-slate-800 outline-none ${theme.ringFocus}`}
                    placeholder={fr ? 'ex. Ma Carte Dakar Pro' : 'e.g. My Zenith Card'}
                    value={newCard.brandName}
                    onChange={e => setNewCard({ ...newCard, brandName: e.target.value })}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3.5">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-600">
                      {fr ? 'Réseau' : 'Card Type'}
                    </label>
                    <select
                      className={`w-full bg-[#FAF8F4] border border-[#E5DFD3] rounded-xl px-4 py-3 text-sm font-semibold text-slate-800 outline-none ${theme.ringFocus}`}
                      value={newCard.type}
                      onChange={e => setNewCard({ ...newCard, type: e.target.value as any })}
                    >
                      <option value="visa">Visa</option>
                      <option value="mastercard">Mastercard</option>
                      <option value="verve">Verve</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-600">
                      {fr ? '4 Derniers Chiffres' : 'Last 4 Digits'}
                    </label>
                    <input
                      maxLength={4}
                      className={`w-full bg-[#FAF8F4] border border-[#E5DFD3] rounded-xl px-4 py-3 text-sm font-mono-num font-semibold text-slate-800 outline-none ${theme.ringFocus}`}
                      placeholder="0000"
                      value={newCard.last4}
                      onChange={e => setNewCard({ ...newCard, last4: e.target.value })}
                    />
                  </div>
                </div>
                <button
                  onClick={() => {
                    onAddCard({ ...newCard, last4: newCard.last4 || '8420', expiry: '12/30', color: 'bg-slate-900' });
                    setActiveTab('cards');
                  }}
                  className={`w-full ${theme.primaryBg} ${theme.primaryHover} text-white py-4 rounded-2xl font-bold text-sm shadow-lg`}
                >
                  {fr ? 'Créer la Carte' : 'Provision Card'}
                </button>
                <button
                  onClick={() => setActiveTab('cards')}
                  className="w-full text-slate-500 hover:text-slate-900 font-semibold text-xs py-1"
                >
                  {fr ? 'Annuler' : 'Cancel'}
                </button>
              </div>
            </div>
          )}

          {activeTab === 'tap' && (
            <div className="h-full flex flex-col items-center justify-center p-4 space-y-8 animate-in zoom-in-95">
              <div className="relative">
                <div
                  className={`w-44 h-44 rounded-full border-4 border-dashed ${theme.softBorder} flex items-center justify-center transition-all ${
                    tapStatus === 'holding' ? 'animate-spin-slow' : ''
                  }`}
                >
                  <div
                    className={`w-36 h-36 rounded-full flex items-center justify-center shadow-inner transition-all ${
                      tapStatus === 'success' ? `${theme.primaryBg} text-white scale-110` : `${theme.softBg} ${theme.primaryText}`
                    }`}
                  >
                    {tapStatus === 'success' ? (
                      <svg width="54" height="54" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5">
                        <path d="M20 6 9 17l-5-5" />
                      </svg>
                    ) : (
                      <svg width="54" height="54" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8">
                        <path d="M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z" />
                        <path d="M12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" />
                        <path d="M12 7V5" />
                        <path d="M12 19v-2" />
                        <path d="M17 12h2" />
                        <path d="M5 12h2" />
                      </svg>
                    )}
                  </div>
                </div>
                {tapStatus === 'holding' && (
                  <div className={`absolute inset-0 ${theme.softBg} rounded-full animate-ping opacity-50`} />
                )}
              </div>

              <div className="text-center space-y-2">
                <h3 className="font-display text-2xl font-bold text-slate-900">
                  {tapStatus === 'idle'
                    ? fr
                      ? 'Approchez du Terminal'
                      : 'Hold Near Terminal'
                    : tapStatus === 'holding'
                    ? fr
                      ? 'Connexion en cours...'
                      : 'Handshaking...'
                    : fr
                    ? 'Paiement Validé !'
                    : 'Settled!'}
                </h3>
                <p className="text-slate-500 text-xs max-w-[260px]">
                  {tapStatus === 'idle'
                    ? fr
                      ? 'Approchez votre appareil du terminal marchand et maintenez le bouton ci-dessous.'
                      : 'Bring your device near the vendor grid terminal and hold the button below.'
                    : tapStatus === 'holding'
                    ? fr
                      ? 'Sécurisation du canal chiffré avec le réseau régional...'
                      : 'Securing encrypted channel with regional rail...'
                    : fr
                    ? 'Paiement sans contact autorisé.'
                    : 'Payment authorized across the grid.'}
                </p>
              </div>

              <button
                onMouseDown={handleTapStart}
                onTouchStart={handleTapStart}
                className={`w-full py-5 rounded-2xl font-bold text-sm shadow-xl transition-all active:scale-95 ${
                  tapStatus === 'success'
                    ? 'bg-emerald-600 text-white'
                    : `${theme.primaryBg} ${theme.primaryHover} text-white`
                }`}
              >
                {tapStatus === 'idle'
                  ? fr
                    ? 'Maintenir pour Payer (NFC)'
                    : 'Press & Hold to Tap'
                  : tapStatus === 'holding'
                  ? fr
                    ? 'Maintien de la liaison...'
                    : 'Maintaining Grid Link...'
                  : fr
                  ? 'Paiement Autorisé'
                  : 'Node Authorized'}
              </button>

              <p className="text-[11px] font-semibold text-slate-400">
                {fr ? 'Compatible avec les terminaux NFC standards' : 'Compatible with standard NFC terminals'}
              </p>
            </div>
          )}
        </div>
      </div>
      <style>{`
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-spin-slow {
          animation: spin-slow 8s linear infinite;
        }
      `}</style>
    </div>
  );
};

export default DigitalWalletModal;
