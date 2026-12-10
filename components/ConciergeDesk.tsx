import React, { useState, useEffect } from 'react';
import { User, Transaction } from '../types';
import { getCorridorTheme, isFrench } from '../corridorTheme';

export interface SupportTicket {
  id: string;
  subject: string;
  category: string;
  message: string;
  transactionRef?: string;
  status: 'Open' | 'In Review' | 'Resolved';
  createdAt: string;
  estimatedResponse: string;
}

export interface ConciergeContext {
  topic?: string;
  transaction?: Transaction;
}

interface ConciergeDeskProps {
  isOpen: boolean;
  onClose: () => void;
  user: User;
  context?: ConciergeContext | null;
  onOpenAIChat: () => void;
  onOpenVoice: () => void;
  onNotify?: (msg: string, tone?: 'success' | 'info' | 'warning') => void;
}

const REGIONAL_DESKS = {
  Nigeria: {
    city: 'Victoria Island, Lagos',
    advisor: 'Amara Okafor',
    role: 'Senior Private Concierge',
    phone: '+234 (0) 700-ZYNCTRA',
    email: 'care.ng@zynctra.pro',
    hours: '24/7 Live Desk · Avg response under 90s',
  },
  Ghana: {
    city: 'Airport City, Accra',
    advisor: 'Kofi Mensah',
    role: 'Senior Private Concierge',
    phone: '+233 (0) 302-ZYNCTRA',
    email: 'care.gh@zynctra.pro',
    hours: '24/7 Live Desk · Avg response under 90s',
  },
  Senegal: {
    city: 'Plateau, Dakar',
    advisor: 'Aminata Diallo',
    role: 'Conseillère Privée Senior',
    phone: '+221 33-800-ZYNCTRA',
    email: 'care.sn@zynctra.pro',
    hours: 'Service 24/7 · Réponse moyenne < 90s',
  },
};

const QUICK_ANSWERS_EN = [
  {
    q: 'My electricity token or utility receipt is delayed—what should I do?',
    a: 'Utility tokens are delivered within 15 seconds via SMS and stored in your History ledger. Open any row in History to view its instant receipt or click "Get Help" for immediate token re-dispatch.',
  },
  {
    q: 'How fast are cross-border & local transfers settled?',
    a: 'Domestic NGN, GHS, and XOF transfers settle instantaneously over local rails. Regional settlements clear within 2 minutes with full concierge monitoring.',
  },
  {
    q: 'How do I dispute an unrecognized charge or freeze my card?',
    a: 'Submit a Priority Ticket right here with the transaction reference. Our fraud protection team places an immediate provisional hold and resolves verified disputes within 24 hours.',
  },
  {
    q: 'What are the fees for Crypto Hub and Dollar Inflation Shield?',
    a: 'Standard members enjoy transparent 0.5% spread execution; Elite Pro members receive zero platform commission and priority liquidity routing.',
  },
];

const QUICK_ANSWERS_FR = [
  {
    q: 'Mon code Woyofal / Senelec ou reçu de facture tarde — que faire ?',
    a: 'Les codes électricité sont livrés en moins de 15 secondes par SMS et archivés dans votre Historique. Ouvrez n’importe quelle ligne pour afficher le reçu ou cliquez sur « Aide » pour un renvoi immédiat.',
  },
  {
    q: 'Quel est le délai de règlement des transferts locaux et régionaux ?',
    a: 'Les transferts domestiques XOF, NGN et GHS sont réglés instantanément. Les virements régionaux aboutissent en moins de 2 minutes avec suivi conciergerie.',
  },
  {
    q: 'Comment contester une opération inconnue ou bloquer ma carte ?',
    a: 'Ouvrez un Dossier Prioritaire ici avec la référence de transaction. Notre équipe anti-fraude sécurise immédiatement le compte et résout les litiges vérifiés sous 24 heures.',
  },
  {
    q: 'Quels sont les frais du Hub Crypto et du Bouclier Dollar USD ?',
    a: 'Les membres Standard bénéficient d’un spread transparent de 0,5% ; les membres Élite Pro profitent de zéro commission plateforme et d’une liquidité prioritaire.',
  },
];

const ConciergeDesk: React.FC<ConciergeDeskProps> = ({
  isOpen,
  onClose,
  user,
  context,
  onOpenAIChat,
  onOpenVoice,
  onNotify,
}) => {
  const theme = getCorridorTheme(user.country);
  const fr = isFrench(user.country);
  const desk = REGIONAL_DESKS[user.country] || REGIONAL_DESKS.Nigeria;
  const currencySymbol = theme.symbol;

  const [activeTab, setActiveTab] = useState<'overview' | 'ticket' | 'callback' | 'history'>('overview');
  const [tickets, setTickets] = useState<SupportTicket[]>(() => {
    const saved = localStorage.getItem(`zynctra_${user.uid}_tickets`);
    return saved
      ? JSON.parse(saved)
      : [
          {
            id: 'ZYN-CARE-8841',
            subject: fr ? 'Vérification de Bienvenue' : 'Welcome Onboarding Verification',
            category: fr ? 'Conciergerie Compte' : 'Account Concierge',
            message: fr
              ? 'Contrôle de bienvenue automatique — vos plafonds régionaux sont actifs.'
              : 'Automated welcome check — your regional settlement limits are active.',
            status: 'Resolved',
            createdAt: fr ? 'Aujourd’hui, 09:00' : 'Today, 09:00',
            estimatedResponse: fr ? 'Terminé' : 'Completed',
          },
        ];
  });

  const ticketTopics = fr
    ? [
        'Aide Transaction',
        'Litige / Reçu de Paiement',
        'Livraison Code Électricité',
        'Conseil Prêts & Crédit',
        'Bureau Règlement Crypto',
        'Forge des Deals & Syndicats',
        'Sécurité & Plafonds du Compte',
      ]
    : [
        'Transaction Help',
        'Transaction Dispute / Receipt',
        'Utility Token Delivery',
        'Loans & Credit Advisory',
        'Crypto Settlement Desk',
        'Deal Forge & Syndicates',
        'Account Security & Limits',
      ];

  const callbackWindows = fr
    ? [
        'Maintenant (Moins de 5 min)',
        'Dans 30 minutes',
        'Ce soir (17h00 – 20h00)',
        'Demain matin (09h00 – 11h00)',
      ]
    : [
        'Right now (Under 5 mins)',
        'Within 30 minutes',
        'This evening (5:00 PM – 8:00 PM)',
        'Tomorrow morning (9:00 AM – 11:00 AM)',
      ];

  const callbackTopics = fr
    ? [
        'Compte & Paiements',
        'Plafond Crédit & Prêts Pro',
        'Protection Patrimoine & Bouclier USD',
        'Bureau Crypto & Gros Virements',
        'Intégration B2B / Entreprise',
      ]
    : [
        'Account & Payments',
        'Credit Limit & Business Loans',
        'Wealth Protection & Dollar Hedge',
        'Crypto Desk & Large Transfers',
        'B2B / Enterprise Onboarding',
      ];

  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState(ticketTopics[0]);
  const [message, setMessage] = useState('');
  const [txRef, setTxRef] = useState('');
  const [callbackPhone, setCallbackPhone] = useState('');
  const [callbackWindow, setCallbackWindow] = useState(callbackWindows[0]);
  const [callbackTopic, setCallbackTopic] = useState(callbackTopics[0]);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [callbackConfirmed, setCallbackConfirmed] = useState(false);

  useEffect(() => {
    setCategory(ticketTopics[0]);
    setCallbackWindow(callbackWindows[0]);
    setCallbackTopic(callbackTopics[0]);
  }, [user.country]);

  useEffect(() => {
    localStorage.setItem(`zynctra_${user.uid}_tickets`, JSON.stringify(tickets));
  }, [tickets, user.uid]);

  useEffect(() => {
    if (!isOpen) return;
    if (context?.transaction) {
      setActiveTab('ticket');
      setCategory(fr ? 'Litige / Reçu de Paiement' : 'Transaction Dispute / Receipt');
      setSubject(fr ? `Assistance pour : ${context.transaction.name}` : `Assistance with: ${context.transaction.name}`);
      setTxRef(context.transaction.id.toUpperCase());
      setMessage(
        fr
          ? `J’ai besoin d’aide concernant ma transaction ${context.transaction.category} (${currencySymbol}${context.transaction.amount.toLocaleString()}) du ${context.transaction.date}.`
          : `I need assistance regarding my ${context.transaction.category} transaction (${currencySymbol}${context.transaction.amount.toLocaleString()}) on ${context.transaction.date}.`
      );
    } else if (context?.topic) {
      setActiveTab('ticket');
      setCategory(context.topic);
      setSubject(fr ? `Demande : ${context.topic}` : `${context.topic} Inquiry`);
      setTxRef('');
      setMessage('');
    }
  }, [context, isOpen, currencySymbol, fr]);

  if (!isOpen) return null;

  const formatTicketStatus = (status: SupportTicket['status']) => {
    if (!fr) return status;
    if (status === 'Resolved') return 'Résolu';
    if (status === 'In Review') return 'En cours';
    return 'Ouvert';
  };

  const handleSubmitTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) return;
    const now = new Date();
    const formatted = now.toLocaleString(fr ? 'fr-FR' : undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
    const newTicket: SupportTicket = {
      id: `ZYN-${Math.floor(1000 + Math.random() * 9000)}`,
      subject: subject.trim(),
      category,
      message: message.trim(),
      transactionRef: txRef.trim() || undefined,
      status: 'In Review',
      createdAt: formatted,
      estimatedResponse: fr ? 'Moins de 3 minutes' : 'Under 3 minutes',
    };
    setTickets(prev => [newTicket, ...prev]);
    setSubject('');
    setMessage('');
    setTxRef('');
    setActiveTab('history');
    onNotify?.(
      fr
        ? `Dossier prioritaire ${newTicket.id} confié à ${desk.advisor}.`
        : `Priority ticket ${newTicket.id} assigned to ${desk.advisor}.`,
      'success'
    );
  };

  const handleRequestCallback = (e: React.FormEvent) => {
    e.preventDefault();
    if (!callbackPhone.trim()) return;
    setCallbackConfirmed(true);
    onNotify?.(
      fr
        ? `Rappel programmé avec ${desk.advisor} (${callbackWindow}).`
        : `Callback scheduled with ${desk.advisor} (${callbackWindow}).`,
      'success'
    );
    setTimeout(() => {
      setCallbackConfirmed(false);
      setCallbackPhone('');
      setActiveTab('overview');
    }, 2600);
  };

  const quickAnswers = fr ? QUICK_ANSWERS_FR : QUICK_ANSWERS_EN;

  return (
    <div
      className="fixed inset-0 z-[220] bg-slate-950/60 backdrop-blur-md flex justify-end animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-[#FAF8F4] h-full shadow-2xl flex flex-col overflow-hidden border-l border-[#E5DFD3] animate-in slide-in-from-right duration-300"
        onClick={e => e.stopPropagation()}
      >
        {/* Top Concierge Banner */}
        <div className={`bg-gradient-to-br ${theme.heroGradient} text-white p-7 md:p-8 relative overflow-hidden shrink-0`}>
          <div className="absolute top-0 left-0 right-0 h-1.5" style={{ background: theme.topStripeGradient }} />
          <div className={`absolute -right-14 -top-14 w-56 h-56 rounded-full ${theme.heroGlowPrimary} blur-3xl pointer-events-none`} />
          <div className="relative z-10 flex items-start justify-between gap-4">
            <div className="space-y-2">
              <p className={`text-xs font-semibold ${theme.heroLabelText} tracking-wide`}>
                {fr ? 'Conciergerie Privée Zynctra' : 'Zynctra White-Glove Care'} · {desk.city}
              </p>
              <h2 className="font-display text-3xl font-semibold tracking-tight text-white">
                {fr ? 'Comment pouvons-nous vous aider ?' : 'How may we assist you?'}
              </h2>
              <p className={`text-sm ${theme.heroMetaText}`}>{desk.hours}</p>
            </div>
            <button
              onClick={onClose}
              aria-label={fr ? 'Fermer la Conciergerie' : 'Close Concierge Desk'}
              className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors shrink-0"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            </button>
          </div>

          {/* Dedicated Relationship Manager */}
          <div className="relative z-10 mt-6 flex items-center justify-between gap-4 bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/15">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-11 h-11 rounded-full bg-white text-slate-950 font-bold text-sm flex items-center justify-center shrink-0 shadow-md">
                {desk.advisor
                  .split(' ')
                  .map(n => n[0])
                  .join('')}
              </div>
              <div className="min-w-0">
                <p className="font-semibold text-sm text-white truncate">{desk.advisor}</p>
                <p className={`text-xs ${theme.heroMetaText} truncate`}>
                  {desk.role} · {fr ? `Dédiée à ${user.name.split(' ')[0]}` : `Dedicated to ${user.name.split(' ')[0]}`}
                </p>
              </div>
            </div>
            <div className="text-right shrink-0 hidden sm:block">
              <p className={`font-mono-num text-xs ${theme.heroLabelText}`}>{desk.phone}</p>
              <p className="text-[11px] text-white/70">{desk.email}</p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="relative z-10 mt-5 flex gap-1.5 bg-black/20 p-1 rounded-xl">
            {(
              [
                { id: 'overview', label: fr ? 'Conciergerie' : 'Concierge' },
                { id: 'ticket', label: fr ? 'Demande' : 'New Request' },
                { id: 'callback', label: fr ? 'Rappel' : 'Callback' },
                { id: 'history', label: fr ? `Dossiers (${tickets.length})` : `Cases (${tickets.length})` },
              ] as const
            ).map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 py-2 px-2 rounded-lg text-xs font-semibold transition-all ${
                  activeTab === tab.id ? 'bg-white text-slate-900 shadow-sm' : 'text-white/80 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 md:p-7 space-y-6 luxury-scrollbar">
          {activeTab === 'overview' && (
            <>
              {/* Instant Channels */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <button
                  onClick={() => {
                    onClose();
                    onOpenAIChat();
                  }}
                  className="bg-white p-5 rounded-2xl border border-[#EAE5DA] hover:border-emerald-400 hover:shadow-md transition-all text-left group"
                >
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center mb-3 group-hover:bg-emerald-700 group-hover:text-white transition-colors">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                    </svg>
                  </div>
                  <p className="font-bold text-slate-900 text-sm">
                    {fr ? 'Concierge IA en Direct' : 'Live AI Concierge'}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    {fr
                      ? 'Conseils instantanés sur factures, change, crypto et épargne.'
                      : 'Instant guidance on bills, FX, crypto & savings.'}
                  </p>
                </button>

                <button
                  onClick={() => {
                    onClose();
                    onOpenVoice();
                  }}
                  className="bg-white p-5 rounded-2xl border border-[#EAE5DA] hover:border-amber-400 hover:shadow-md transition-all text-left group"
                >
                  <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center mb-3 group-hover:bg-amber-600 group-hover:text-white transition-colors">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                      <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
                      <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                      <line x1="12" x2="12" y1="19" y2="22" />
                    </svg>
                  </div>
                  <p className="font-bold text-slate-900 text-sm">
                    {fr ? 'Concierge Vocal' : 'Voice Concierge'}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    {fr ? 'Parlez naturellement en français ou en anglais.' : 'Speak naturally in English or French.'}
                  </p>
                </button>

                <button
                  onClick={() => setActiveTab('ticket')}
                  className="bg-white p-5 rounded-2xl border border-[#EAE5DA] hover:border-indigo-400 hover:shadow-md transition-all text-left group"
                >
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center mb-3 group-hover:bg-indigo-700 group-hover:text-white transition-colors">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                      <polyline points="14 2 14 8 20 8" />
                      <line x1="16" x2="8" y1="13" y2="13" />
                      <line x1="16" x2="8" y1="17" y2="17" />
                    </svg>
                  </div>
                  <p className="font-bold text-slate-900 text-sm">
                    {fr ? 'Ouvrir un Dossier Prioritaire' : 'Open Priority Ticket'}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    {fr
                      ? 'Résoudre un litige, un reçu ou un transfert.'
                      : 'Resolve disputes, receipts, or transfer queries.'}
                  </p>
                </button>

                <button
                  onClick={() => setActiveTab('callback')}
                  className="bg-white p-5 rounded-2xl border border-[#EAE5DA] hover:border-rose-400 hover:shadow-md transition-all text-left group"
                >
                  <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-700 flex items-center justify-center mb-3 group-hover:bg-rose-600 group-hover:text-white transition-colors">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                    </svg>
                  </div>
                  <p className="font-bold text-slate-900 text-sm">
                    {fr ? 'Programmer un Rappel' : 'Schedule a Callback'}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    {fr
                      ? `Demandez à ${desk.advisor.split(' ')[0]} de vous rappeler directement.`
                      : `Have ${desk.advisor.split(' ')[0]} call you directly.`}
                  </p>
                </button>
              </div>

              {/* Service Promise Card */}
              <div className={`${theme.softBg} border ${theme.softBorder} rounded-2xl p-5 space-y-2`}>
                <p className={`text-xs font-bold ${theme.primaryText}`}>
                  {fr ? 'Garantie Service Client Zynctra' : 'Zynctra Client Care Guarantee'}
                </p>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {fr
                    ? 'Chaque paiement de facture, transfert, opération crypto ou demande de prêt est suivi par nos conseillers régionaux à Dakar, Lagos et Accra.'
                    : 'Every bill payment, transfer, crypto settlement, and loan inquiry is backed by human regional specialists in Lagos, Accra, and Dakar—never left unresolved.'}
                </p>
              </div>

              {/* Quick Self-Service FAQ */}
              <div className="space-y-3">
                <h3 className="font-display text-lg font-semibold text-slate-900">
                  {fr ? 'Réponses Rapides' : 'Quick Answers'}
                </h3>
                <div className="bg-white rounded-2xl border border-[#EAE5DA] divide-y divide-[#F1EDE4]">
                  {quickAnswers.map((item, idx) => (
                    <div key={idx} className="p-4">
                      <button
                        onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                        className="w-full flex items-center justify-between gap-3 text-left"
                      >
                        <span className="font-semibold text-sm text-slate-800">{item.q}</span>
                        <svg
                          className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                            openFaq === idx ? `rotate-180 ${theme.primaryText}` : ''
                          }`}
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.5"
                        >
                          <path d="m6 9 6 6 6-6" />
                        </svg>
                      </button>
                      {openFaq === idx && (
                        <p className="text-xs text-slate-600 leading-relaxed mt-3 pr-4">{item.a}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {activeTab === 'ticket' && (
            <form onSubmit={handleSubmitTicket} className="bg-white p-6 rounded-2xl border border-[#EAE5DA] space-y-5">
              <div>
                <h3 className="font-display text-xl font-semibold text-slate-900">
                  {fr ? 'Ouvrir un Dossier Prioritaire' : 'Open a Priority Case'}
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  {fr
                    ? `Attribué immédiatement à ${desk.advisor} au bureau de ${desk.city}.`
                    : `Assigned immediately to ${desk.advisor} at our ${desk.city} desk.`}
                </p>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">{fr ? 'Sujet' : 'Topic'}</label>
                <select
                  value={category}
                  onChange={e => setCategory(e.target.value)}
                  className={`w-full bg-[#FAF8F4] border border-[#E5DFD3] rounded-xl px-4 py-3 text-sm font-medium text-slate-800 outline-none ${theme.ringFocus}`}
                >
                  {ticketTopics.map(tp => (
                    <option key={tp} value={tp}>
                      {tp}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">{fr ? 'Objet' : 'Subject'}</label>
                <input
                  required
                  value={subject}
                  onChange={e => setSubject(e.target.value)}
                  placeholder={fr ? 'Décrivez brièvement votre demande' : 'Briefly describe how we can help'}
                  className={`w-full bg-[#FAF8F4] border border-[#E5DFD3] rounded-xl px-4 py-3 text-sm text-slate-800 outline-none ${theme.ringFocus}`}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">
                  {fr ? 'Référence Transaction' : 'Transaction Reference'}{' '}
                  <span className="text-slate-400 font-normal">({fr ? 'Optionnel' : 'Optional'})</span>
                </label>
                <input
                  value={txRef}
                  onChange={e => setTxRef(e.target.value)}
                  placeholder={fr ? 'ex. TX9K2L8A' : 'e.g. TX9K2L8A'}
                  className={`w-full bg-[#FAF8F4] border border-[#E5DFD3] rounded-xl px-4 py-3 text-sm font-mono-num text-slate-800 outline-none ${theme.ringFocus}`}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">{fr ? 'Détails' : 'Details'}</label>
                <textarea
                  required
                  rows={4}
                  value={message}
                  onChange={e => setMessage(e.target.value)}
                  placeholder={
                    fr
                      ? 'Partagez tous les détails utiles pour une résolution dès la première réponse...'
                      : 'Share any details so our specialist can resolve this on the first reply...'
                  }
                  className={`w-full bg-[#FAF8F4] border border-[#E5DFD3] rounded-xl px-4 py-3 text-sm text-slate-800 outline-none ${theme.ringFocus} resize-none`}
                />
              </div>

              <button
                type="submit"
                className={`w-full ${theme.primaryBg} ${theme.primaryHover} text-white py-3.5 rounded-xl font-semibold text-sm shadow-lg transition-all active:scale-[0.99]`}
              >
                {fr ? `Envoyer à ${desk.advisor}` : `Send to ${desk.advisor}`}
              </button>
            </form>
          )}

          {activeTab === 'callback' && (
            <div className="bg-white p-6 rounded-2xl border border-[#EAE5DA] space-y-5">
              {callbackConfirmed ? (
                <div className="py-10 text-center space-y-3">
                  <div className={`w-14 h-14 ${theme.softBg} ${theme.primaryText} rounded-full flex items-center justify-center mx-auto`}>
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8">
                      <path d="M20 6 9 17l-5-5" />
                    </svg>
                  </div>
                  <h3 className="font-display text-2xl font-semibold text-slate-900">
                    {fr ? 'Rappel Confirmé' : 'Callback Confirmed'}
                  </h3>
                  <p className="text-sm text-slate-600 max-w-xs mx-auto">
                    {fr
                      ? `${desk.advisor} vous appellera sur le créneau choisi (${callbackWindow}).`
                      : `${desk.advisor} will reach out during your selected window (${callbackWindow}).`}
                  </p>
                </div>
              ) : (
                <form onSubmit={handleRequestCallback} className="space-y-5">
                  <div>
                    <h3 className="font-display text-xl font-semibold text-slate-900">
                      {fr ? 'Demander un Appel Direct' : 'Request a Direct Call'}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">
                      {fr
                        ? `Zéro attente. Notre bureau de ${desk.city} vous rappelle selon votre emploi du temps.`
                        : `Skip the hold music. Our ${desk.city} desk calls you on your schedule.`}
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-700">
                      {fr ? 'Votre Numéro de Téléphone' : 'Your Phone Number'}
                    </label>
                    <input
                      required
                      type="tel"
                      value={callbackPhone}
                      onChange={e => setCallbackPhone(e.target.value)}
                      placeholder={
                        user.country === 'Nigeria'
                          ? '+234 800 000 0000'
                          : user.country === 'Ghana'
                          ? '+233 24 000 0000'
                          : '+221 77 000 00 00'
                      }
                      className={`w-full bg-[#FAF8F4] border border-[#E5DFD3] rounded-xl px-4 py-3 text-sm font-mono-num text-slate-800 outline-none ${theme.ringFocus}`}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-700">
                      {fr ? 'Créneau Souhaité' : 'Preferred Window'}
                    </label>
                    <select
                      value={callbackWindow}
                      onChange={e => setCallbackWindow(e.target.value)}
                      className={`w-full bg-[#FAF8F4] border border-[#E5DFD3] rounded-xl px-4 py-3 text-sm font-medium text-slate-800 outline-none ${theme.ringFocus}`}
                    >
                      {callbackWindows.map(w => (
                        <option key={w} value={w}>
                          {w}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-700">{fr ? 'Thème' : 'Topic'}</label>
                    <select
                      value={callbackTopic}
                      onChange={e => setCallbackTopic(e.target.value)}
                      className={`w-full bg-[#FAF8F4] border border-[#E5DFD3] rounded-xl px-4 py-3 text-sm font-medium text-slate-800 outline-none ${theme.ringFocus}`}
                    >
                      {callbackTopics.map(tp => (
                        <option key={tp} value={tp}>
                          {tp}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="submit"
                    className={`w-full ${theme.primaryBg} ${theme.primaryHover} text-white py-3.5 rounded-xl font-semibold text-sm transition-all shadow-lg active:scale-[0.99]`}
                  >
                    {fr ? 'Confirmer le Rappel Prioritaire' : 'Confirm Priority Callback'}
                  </button>
                </form>
              )}
            </div>
          )}

          {activeTab === 'history' && (
            <div className="space-y-3.5">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-semibold text-slate-900">
                  {fr ? 'Vos Dossiers de Support' : 'Your Support Cases'}
                </h3>
                <button
                  onClick={() => setActiveTab('ticket')}
                  className={`text-xs font-semibold ${theme.primaryText} hover:underline`}
                >
                  + {fr ? 'Nouveau Dossier' : 'New Case'}
                </button>
              </div>
              {tickets.map(ticket => (
                <div key={ticket.id} className="bg-white p-5 rounded-2xl border border-[#EAE5DA] space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-bold text-slate-900 text-sm">{ticket.subject}</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        <span className="font-mono-num">{ticket.id}</span> · {ticket.category} · {ticket.createdAt}
                      </p>
                    </div>
                    <span
                      className={`text-xs font-semibold shrink-0 ${
                        ticket.status === 'Resolved'
                          ? 'text-emerald-700'
                          : ticket.status === 'In Review'
                          ? 'text-amber-700'
                          : 'text-indigo-700'
                      }`}
                    >
                      {formatTicketStatus(ticket.status)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{ticket.message}</p>
                  {ticket.transactionRef && (
                    <p className="text-xs text-slate-500 font-mono-num">
                      {fr ? 'Réf :' : 'Ref:'} {ticket.transactionRef} · {fr ? 'Délai :' : 'ETA:'}{' '}
                      {ticket.estimatedResponse}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ConciergeDesk;
