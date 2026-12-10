import React, { useState, useEffect } from 'react';
import { Country, Currency } from '../types';
import { CorridorFlag, getCorridorTheme, pickLang } from '../corridorTheme';

// Comprehensive Regional Provider Mapping covering EVERY service across Nigeria, Ghana, and Senegal
const PROVIDERS: Record<string, Record<Country, string[]>> = {
  Electricity: {
    Nigeria: [
      'IKEDC (Ikeja Electric)',
      'EKEDC (Eko Electric)',
      'AEDC (Abuja Electric)',
      'KEDCO (Kano Electric)',
      'PHED (Port Harcourt)',
      'JED (Jos Electric)',
      'IBEDC (Ibadan Electric)',
      'KAEDCO (Kaduna Electric)',
      'EEDC (Enugu Electric)',
    ],
    Ghana: ['ECG Postpaid', 'ECG Prepaid', 'NEDCo', 'Enclave Power Company'],
    Senegal: ['Senelec (Postpayé)', 'Woyofal (Prépayé)', 'Akilee Compteur Intelligent'],
  },
  Airtime: {
    Nigeria: ['MTN Nigeria', 'Airtel Nigeria', 'Glo', '9mobile'],
    Ghana: ['MTN Ghana', 'Telecel Ghana (Vodafone)', 'AT Ghana (AirtelTigo)'],
    Senegal: ['Orange Sénégal', 'Free Sénégal', 'Expresso Sénégal', 'Promobile'],
  },
  Internet: {
    Nigeria: ['MTN Fiber', 'Airtel Broadband', 'Smile 4G/LTE', 'Spectranet', 'Swift 4G', 'ipNX Fiber'],
    Ghana: ['MTN Ghana Fiber', 'Telecel Broadband', 'AT Home Fiber', 'Surfline', 'Telesol'],
    Senegal: ['Orange Fibre / ADSL', 'Free Max Fibre', 'Expresso Pro Internet', 'Arc Informatique'],
  },
  TV: {
    Nigeria: ['DSTV Nigeria', 'GOTV Nigeria', 'StarTimes', 'Showmax', 'Kwese TV'],
    Ghana: ['DSTV Ghana', 'GOTV Ghana', 'StarTimes GH', 'Canal+ GH'],
    Senegal: ['Canal+ Sénégal', 'TNT Sénégal', 'Excaf Télécom'],
  },
  GiftCard: {
    Nigeria: [
      'Amazon US/UK',
      'iTunes / Apple',
      'Steam Wallet',
      'Google Play Store',
      'Razer Gold',
      'PlayStation Store',
      'Xbox Gift Card',
      'Jumia Gift Card',
    ],
    Ghana: ['Jumia GH', 'Amazon Global', 'iTunes / Apple', 'Google Play', 'PlayStation Store'],
    Senegal: ['PlayStation Store FR', 'Amazon FR', 'iTunes / Apple FR', 'Steam Wallet', 'Google Play FR'],
  },
  GiftUser: {
    Nigeria: ['Send via Zynctra ID', 'Send via Phone Number', 'Direct P2P Gift'],
    Ghana: ['Send via Zynctra ID', 'Send via Phone Number', 'Direct P2P Gift'],
    Senegal: ['Envoyer via ID Zynctra', 'Envoyer par Numéro de Téléphone', 'Cadeau Direct P2P'],
  },
  Flight: {
    Nigeria: ['Air Peace', 'Arik Air', 'United Nigeria Airlines', 'Ibom Air', 'Max Air', 'ValueJet'],
    Ghana: ['Africa World Airlines (AWA)', 'Passion Air', 'Ethiopian Airlines', 'Kenya Airways'],
    Senegal: ['Air Sénégal', 'Transair', 'Royal Air Maroc', 'Ethiopian Airlines', 'Air France'],
  },
  Food: {
    Nigeria: ['Chowdeck', 'Glovo Nigeria', 'Chicken Republic', 'The Place', "Domino's Pizza NG", 'Kilimanjaro'],
    Ghana: ['Bolt Food Ghana', 'Glovo Ghana', 'Hubtel Food', 'Papaye Fast Food', 'Pizzaman Chickenman'],
    Senegal: ['Glovo Sénégal', 'Yassir Express Dakar', 'Brioche Dorée Dakar', 'Dakar Traiteur', 'Le Ngor Express'],
  },
  Water: {
    Nigeria: [
      'Lagos Water Corporation (LWC)',
      'FCT Water Board (Abuja)',
      'Ogun State Water Corporation',
      'Rivers State Water Board',
      'Kano State Water Board',
    ],
    Ghana: ['Ghana Water Company Ltd (GWCL)', 'Community Water & Sanitation (CWSA)'],
    Senegal: ["SEN'EAU (Eau Potable)", 'OFOR Sénégal', 'SDE Facturation'],
  },
  'Gov Services': {
    Nigeria: [
      'FIRS Tax Payment',
      'Remita Federal TSA',
      'Lagos State LIRS',
      'FRSC Driver License & Plates',
      'NIMC / Passport Fees',
    ],
    Ghana: [
      'GRA (Ghana Revenue Authority)',
      'Ghana.gov Portal',
      'DVLA Vehicle Renewal',
      'NHIS Health Renewal',
      'Municipal Property Levy',
    ],
    Senegal: [
      'DGID (Impôts & Domaines)',
      'Trésor Public du Sénégal',
      'Douanes Sénégalaises',
      'Mairie de Dakar — Taxes',
      'IPRES / CSS Cotisations',
    ],
  },
  Transport: {
    Nigeria: ['Cowry Card (Lagos BRT)', 'Uber Nigeria', 'Bolt Nigeria', 'GIGM Motors', 'ABC Transport', 'NRC Rail'],
    Ghana: ['Bolt Ghana', 'Uber Ghana', 'Yango Accra', 'VIP Jeoun Transport', 'STC Intercity'],
    Senegal: [
      'TER Dakar (Train Express Régional)',
      'BRT Dakar Dem Dikk',
      'Yango Dakar',
      'Heetch Sénégal',
      "Autoroute de l'Avenir (Rapido)",
    ],
  },
  Betting: {
    Nigeria: ['SportyBet Nigeria', 'Bet9ja', 'BetKing', '1xBet NG', 'MSport', 'Betway NG'],
    Ghana: ['SportyBet Ghana', 'Betway Ghana', 'SoccaBet', '1xBet Ghana', 'BetPawa GH'],
    Senegal: ['LONASE (Loterie Nationale)', '1xBet Sénégal', 'Premier Bet Sénégal', 'Sunubet', 'BetWinner SN'],
  },
  Insurance: {
    Nigeria: ['AXA Mansard', 'Leadway Assurance', 'AIICO Insurance', 'Custodian Investment', 'Hygeia HMO'],
    Ghana: ['Enterprise Insurance GH', 'Star Assurance', 'Hollard Ghana', 'SIC Insurance', 'Glico General'],
    Senegal: ['AXA Assurances Sénégal', 'Sunu Assurances', 'Allianz Sénégal', 'NSIA Assurances', 'AMSA Assurances'],
  },
  Education: {
    Nigeria: [
      'WAEC / NECO e-PIN',
      'JAMB e-PIN',
      'UNILAG Tuition Portal',
      'Covenant University',
      'Babcock University',
      'University of Ibadan',
    ],
    Ghana: [
      'WAEC Ghana Checker',
      'University of Ghana (Legon)',
      'KNUST Fee Portal',
      'UCC Student Fees',
      'Ashesi University',
    ],
    Senegal: [
      'UCAD (Université Cheikh Anta Diop)',
      'UGB Saint-Louis',
      'ISM Dakar',
      'BEM Dakar',
      'IAM Dakar',
      'Frais Scolaires Privés',
    ],
  },
  International: {
    Nigeria: [
      'USD Wire / Domiciliary',
      'UK Faster Payments (GBP)',
      'SEPA Euro Transfer (EUR)',
      'ECOWAS Regional Corridor',
      'Global Tuition Settlement',
    ],
    Ghana: [
      'USD SWIFT Wire',
      'UK GBP Corridor',
      'SEPA Euro Transfer',
      'ECOWAS Instant Rail',
      'Global Tuition Settlement',
    ],
    Senegal: [
      'Virement UEMOA Express',
      'Virement SEPA (EUR)',
      'Transfert USD International',
      'Corridor CEDEAO (NGN / GHS)',
      'Frais d’Études Internationaux',
    ],
  },
  Transfer: {
    Nigeria: [
      'GTBank (Guaranty Trust)',
      'Zenith Bank',
      'Access Bank',
      'First Bank of Nigeria',
      'UBA',
      'OPay / PalmPay',
      'Kuda Bank',
    ],
    Ghana: [
      'GCB Bank',
      'Ecobank Ghana',
      'Fidelity Bank Ghana',
      'Absa Bank Ghana',
      'MTN MoMo',
      'Telecel Cash',
      'AT Money',
    ],
    Senegal: [
      'CBAO Groupe Attijariwafa',
      'Société Générale Sénégal',
      'Ecobank Sénégal',
      'BICIS Sénégal',
      'Wave Sénégal',
      'Orange Money',
      'Free Money',
    ],
  },
  'External Repayment': {
    Nigeria: ['Carbon (Paylater)', 'FairMoney', 'Renmoney', 'Branch International', 'PalmCredit', 'Migo', 'QuickCheck'],
    Ghana: ['Fido Loans', 'MTN Qwikloan', 'Advans Ghana', 'Izwe Loans', 'SikaPurse', 'Zidisha GH'],
    Senegal: ['Cofina Sénégal', 'Baobab Plus', 'Crédit du Sénégal', 'Microcred', 'PAMECAS', 'ACEP Sénégal'],
  },
};

const SERVICE_TITLES_FR: Record<string, string> = {
  Electricity: 'Électricité',
  Internet: 'Internet & Fibre',
  TV: 'TV & Câble',
  Airtime: 'Crédit Téléphone',
  GiftCard: 'Cartes Cadeaux',
  GiftUser: 'Offrir à un Membre',
  Flight: 'Réserver un Vol',
  Food: 'Commander un Repas',
  Water: 'Facture d’Eau',
  'Gov Services': 'Services Publics & Impôts',
  Transport: 'Transport & Mobilité',
  Betting: 'Paris & Jeux',
  Insurance: 'Assurance',
  Education: 'Éducation & Scolarité',
  International: 'Transfert International',
  Transfer: 'Virement & Transfert',
  'External Repayment': 'Remboursement de Prêt',
};

interface ServiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  serviceName: string;
  country: Country;
  currency: Currency;
  onComplete: (amount: number, name: string, isRecurring: boolean, schedule?: { freq: string; date: string }) => void;
}

const ServiceModal: React.FC<ServiceModalProps> = ({ isOpen, onClose, serviceName, country, currency, onComplete }) => {
  const [step, setStep] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    provider: '',
    account: '',
    origin: '',
    destination: '',
    amount: '',
  });

  useEffect(() => {
    setStep(1);
    setError(null);
    setFormData({ provider: '', account: '', origin: '', destination: '', amount: '' });
  }, [serviceName, country]);

  if (!isOpen) return null;

  const theme = getCorridorTheme(country);
  const fr = (en: string, frText: string) => pickLang(country, en, frText);
  const currencySymbol = currency === 'NGN' ? '₦' : currency === 'GHS' ? 'GH₵' : 'CFA';
  const getFee = (amt: number) => Math.max(100, Math.round(amt * 0.015));

  const getProviderKey = (display: string): string => {
    const d = display.toLowerCase();
    if (d.includes('elect')) return 'Electricity';
    if (d.includes('airtime')) return 'Airtime';
    if (d.includes('giftcard') || d.includes('gift card')) return 'GiftCard';
    if (d.includes('giftuser') || d.includes('gift user')) return 'GiftUser';
    if (d.includes('flight')) return 'Flight';
    if (d.includes('internet') || d.includes('data')) return 'Internet';
    if (d.includes('tv') || d.includes('cable')) return 'TV';
    if (d.includes('food')) return 'Food';
    if (d.includes('water')) return 'Water';
    if (d.includes('gov')) return 'Gov Services';
    if (d.includes('transport')) return 'Transport';
    if (d.includes('bet')) return 'Betting';
    if (d.includes('insur')) return 'Insurance';
    if (d.includes('edu')) return 'Education';
    if (d.includes('inter') || d.includes('global')) return 'International';
    if (d.includes('repay')) return 'External Repayment';
    return 'Transfer';
  };

  const providerKey = getProviderKey(serviceName);
  const providers = PROVIDERS[providerKey]?.[country] || PROVIDERS[providerKey]?.Nigeria || PROVIDERS.Transfer[country];
  const displayServiceTitle = country === 'Senegal' ? SERVICE_TITLES_FR[providerKey] || serviceName : serviceName;

  const handleNext = async () => {
    if (step === 1 && !formData.provider) {
      return setError(fr('Please select a provider', 'Veuillez sélectionner un prestataire'));
    }
    if (step === 2) {
      if (providerKey === 'Flight' && (!formData.origin || !formData.destination)) {
        return setError(fr('Origin and Destination are required', 'La ville de départ et la destination sont requises'));
      }
      if (!formData.amount || isNaN(Number(formData.amount)) || Number(formData.amount) <= 0) {
        return setError(fr('Enter a valid amount', 'Veuillez saisir un montant valide'));
      }
      if (providerKey !== 'Flight' && !formData.account.trim()) {
        return setError(fr('Account reference required', 'Référence du compte ou identifiant requis'));
      }
    }
    setError(null);
    if (step < 3) {
      setStep(step + 1);
    } else {
      setIsProcessing(true);
      await new Promise(resolve => setTimeout(resolve, 1400));
      const txName =
        providerKey === 'Flight'
          ? `${fr('Flight', 'Vol')}: ${formData.origin} → ${formData.destination} (${formData.provider})`
          : `${displayServiceTitle}: ${formData.provider}`;
      onComplete(Number(formData.amount), txName, false);
      setIsProcessing(false);
      setStep(4);
    }
  };

  const currentAmt = Number(formData.amount) || 0;
  const currentFee = getFee(currentAmt);

  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center p-2 sm:p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in duration-200"
      onClick={() => !isProcessing && onClose()}
    >
      <div
        className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden animate-in slide-in-from-bottom-6 duration-200 flex flex-col h-[82dvh] sm:h-auto sm:max-h-[86dvh] border border-[#EAE4D8] relative"
        onClick={e => e.stopPropagation()}
      >
        <div className="h-1.5 w-full shrink-0" style={{ background: theme.topStripeGradient }} />

        {/* Header */}
        <div className="px-7 pt-6 pb-4 shrink-0 border-b border-[#F0ECE2] bg-white">
          <div className="flex justify-between items-start gap-3">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-950 leading-tight">
                {displayServiceTitle}
              </h2>
              <p className={`text-xs font-semibold mt-1 inline-flex items-center gap-2 ${theme.primaryText}`}>
                <CorridorFlag country={country} className="w-4 h-3 rounded-[2px]" />
                <span>
                  {country === 'Senegal' ? theme.corridorName.fr : theme.corridorName.en} ·{' '}
                  {fr('Regional Service Rail', 'Réseau Régional')}
                </span>
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={fr('Close', 'Fermer')}
              className="p-2 bg-[#FAF8F4] text-slate-400 hover:text-slate-900 rounded-xl transition-all"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 min-h-0 overflow-y-auto px-7 py-6 bg-white luxury-scrollbar">
          {isProcessing ? (
            <div className="py-16 text-center space-y-5">
              <div className="w-14 h-14 border-4 border-slate-100 border-t-emerald-700 rounded-full animate-spin mx-auto" />
              <p className="text-xs font-bold text-slate-800">
                {fr('Processing Regional Settlement...', 'Traitement du règlement en cours...')}
              </p>
            </div>
          ) : step === 1 ? (
            <div className="space-y-4">
              <p className="text-xs font-semibold text-slate-500">
                {fr(`Select a Provider (${providers.length})`, `Sélectionnez un prestataire (${providers.length})`)}
              </p>
              <div className="grid grid-cols-1 gap-2.5">
                {providers.map(p => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => {
                      setFormData({ ...formData, provider: p });
                      setError(null);
                    }}
                    className={`w-full text-left px-5 py-3.5 rounded-2xl border-2 transition-all flex items-center justify-between ${
                      formData.provider === p
                        ? `${theme.softBg} ${theme.softBorder} ${theme.primaryText} shadow-sm`
                        : 'border-[#F0ECE2] bg-[#FAF8F4] text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <span className="font-bold text-sm">{p}</span>
                    {formData.provider === p && (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                        <path d="M20 6 9 17l-5-5" />
                      </svg>
                    )}
                  </button>
                ))}
              </div>
            </div>
          ) : step === 2 ? (
            <div className="space-y-6 animate-in slide-in-from-right-4">
              <div className="bg-[#FAF8F4] border border-[#EAE4D8] rounded-2xl px-4 py-3 flex items-center justify-between">
                <div>
                  <p className="text-[11px] text-slate-500">{fr('Selected Provider', 'Prestataire choisi')}</p>
                  <p className="text-sm font-bold text-slate-900">{formData.provider}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className={`text-xs font-bold ${theme.primaryText} hover:underline`}
                >
                  {fr('Change', 'Modifier')}
                </button>
              </div>

              {providerKey === 'Flight' ? (
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-600">
                      {fr('Origin City', 'Ville de départ')}
                    </label>
                    <input
                      className={`w-full bg-[#FAF8F4] border border-[#E5DFD3] rounded-xl px-4 py-3.5 font-semibold text-slate-800 outline-none ${theme.ringFocus}`}
                      placeholder={country === 'Senegal' ? 'ex. Dakar' : country === 'Ghana' ? 'e.g. Accra' : 'e.g. Lagos'}
                      value={formData.origin}
                      onChange={e => setFormData({ ...formData, origin: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-600">
                      {fr('Destination', 'Destination')}
                    </label>
                    <input
                      className={`w-full bg-[#FAF8F4] border border-[#E5DFD3] rounded-xl px-4 py-3.5 font-semibold text-slate-800 outline-none ${theme.ringFocus}`}
                      placeholder={country === 'Senegal' ? 'ex. Abidjan' : 'e.g. Accra'}
                      value={formData.destination}
                      onChange={e => setFormData({ ...formData, destination: e.target.value })}
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-600">
                    {providerKey === 'GiftUser'
                      ? fr('Recipient Zynctra ID or Phone', 'ID Zynctra ou téléphone du destinataire')
                      : fr('Account Number / Meter / Reference ID', 'Numéro de compte / Compteur / Référence')}
                  </label>
                  <input
                    className={`w-full bg-[#FAF8F4] border border-[#E5DFD3] rounded-xl px-5 py-3.5 font-semibold text-slate-900 outline-none ${theme.ringFocus}`}
                    placeholder={fr('Enter reference...', 'Saisissez la référence...')}
                    value={formData.account}
                    onChange={e => setFormData({ ...formData, account: e.target.value })}
                  />
                </div>
              )}

              <div className="space-y-2.5">
                <label className="text-xs font-semibold text-slate-600">
                  {fr(`Amount (${currencySymbol})`, `Montant (${currencySymbol})`)}
                </label>
                <input
                  type="number"
                  className={`w-full bg-[#FAF8F4] border border-[#E5DFD3] rounded-2xl px-5 py-4 font-mono-num font-bold text-3xl text-slate-900 outline-none transition-all ${theme.ringFocus}`}
                  placeholder="0.00"
                  value={formData.amount}
                  onChange={e => setFormData({ ...formData, amount: e.target.value })}
                />

                <div className="flex flex-wrap gap-2 pt-1">
                  {['5000', '10000', '25000', '50000'].map(val => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setFormData({ ...formData, amount: val })}
                      className="px-3.5 py-1.5 bg-[#FAF8F4] border border-[#EAE4D8] rounded-lg text-xs font-mono-num font-bold text-slate-700 hover:bg-slate-900 hover:text-white transition-all"
                    >
                      {currencySymbol}
                      {Number(val).toLocaleString()}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : step === 3 ? (
            <div className="space-y-4 animate-in slide-in-from-right-4">
              <div className={`bg-gradient-to-br ${theme.heroGradient} p-7 rounded-2xl text-white space-y-4 shadow-xl`}>
                <div className="flex justify-between border-b border-white/10 pb-3 text-xs">
                  <span className="text-white/70">{fr('Service Provider', 'Prestataire')}</span>
                  <span className="font-bold">{formData.provider}</span>
                </div>
                {providerKey === 'Flight' ? (
                  <div className="flex justify-between border-b border-white/10 pb-3 text-xs">
                    <span className="text-white/70">{fr('Route', 'Itinéraire')}</span>
                    <span className="font-bold">
                      {formData.origin} → {formData.destination}
                    </span>
                  </div>
                ) : (
                  <div className="flex justify-between border-b border-white/10 pb-3 text-xs">
                    <span className="text-white/70">{fr('Reference', 'Référence')}</span>
                    <span className="font-mono-num font-bold">{formData.account}</span>
                  </div>
                )}
                <div className="flex justify-between border-b border-white/10 pb-3 text-xs">
                  <span className="text-white/70">{fr('Principal', 'Montant')}</span>
                  <span className="font-mono-num font-bold">
                    {currencySymbol}
                    {currentAmt.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between border-b border-white/10 pb-3 text-xs">
                  <span className={theme.heroLabelText}>{fr('Service Fee', 'Frais de traitement')}</span>
                  <span className={`font-mono-num font-bold ${theme.heroLabelText}`}>
                    {currencySymbol}
                    {currentFee.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between items-baseline pt-2">
                  <span className="text-xs font-semibold text-white/80">{fr('Total Settlement', 'Total à régler')}</span>
                  <span className="font-mono-num text-2xl font-bold">
                    {currencySymbol}
                    {(currentAmt + currentFee).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="py-10 text-center space-y-6 animate-in zoom-in-95">
              <div className="w-18 h-18 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5">
                  <path d="M20 6 9 17l-5-5" />
                </svg>
              </div>
              <div className="space-y-1.5">
                <h3 className="font-display text-2xl font-bold text-slate-950">
                  {fr('Payment Completed', 'Paiement Confirmé')}
                </h3>
                <p className="text-sm text-slate-500">
                  {fr(
                    'Your receipt is saved in History with instant concierge protection.',
                    'Votre reçu est enregistré dans l’Historique avec protection conciergerie.'
                  )}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className={`w-full ${theme.primaryBg} ${theme.primaryHover} text-white py-3.5 rounded-xl font-bold text-sm shadow-md transition-all`}
              >
                {fr('Back to Dashboard', 'Retour au tableau de bord')}
              </button>
            </div>
          )}
        </div>

        {/* Footer Navigation */}
        {step < 4 && !isProcessing && (
          <div className="px-7 pb-7 pt-4 bg-white border-t border-[#F0ECE2] shrink-0 space-y-3">
            {error && <p className="text-rose-600 text-xs font-semibold text-center">{error}</p>}
            <div className="flex gap-3">
              {step > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setStep(step - 1);
                  }}
                  className="px-5 py-3.5 bg-[#FAF8F4] border border-[#E5DFD3] text-slate-700 rounded-xl font-bold text-xs hover:bg-slate-100 transition-all"
                >
                  {fr('Back', 'Retour')}
                </button>
              )}
              <button
                type="button"
                onClick={handleNext}
                className={`flex-1 ${theme.primaryBg} ${theme.primaryHover} text-white py-3.5 rounded-xl font-bold text-sm shadow-md transition-all active:scale-[0.99] flex items-center justify-center gap-2`}
              >
                <span>
                  {step === 3 ? fr('Confirm & Pay', 'Confirmer et Payer') : fr('Continue', 'Continuer')}
                </span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                  <path d="m9 18 6-6-6-6" />
                </svg>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ServiceModal;
