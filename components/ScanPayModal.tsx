import React, { useState, useEffect, useRef } from 'react';
import { Country } from '../types';
import { getCorridorTheme, isFrench } from '../corridorTheme';

interface ScanPayModalProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete: (amount: number, merchant: string) => void;
  country?: Country;
}

const ScanPayModal: React.FC<ScanPayModalProps> = ({ isOpen, onClose, onComplete, country = 'Nigeria' as Country }) => {
  const theme = getCorridorTheme(country);
  const fr = isFrench(country);

  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [isScanning, setIsScanning] = useState(true);
  const [status, setStatus] = useState<'idle' | 'detecting' | 'parsing'>('idle');
  const [scannedMerchant, setScannedMerchant] = useState<string | null>(null);
  const [amount, setAmount] = useState('');
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (isOpen) {
      startCamera();
    } else {
      stopCamera();
    }
  }, [isOpen]);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setHasPermission(true);
      }
    } catch {
      setHasPermission(false);
    }
  };

  const stopCamera = () => {
    if (videoRef.current?.srcObject) {
      const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
      tracks.forEach(track => track.stop());
    }
  };

  const simulateScan = async (isDemo: boolean = false) => {
    setStatus('detecting');
    await new Promise(r => setTimeout(r, 1200));
    setStatus('parsing');
    await new Promise(r => setTimeout(r, 800));

    setIsScanning(false);

    if (isDemo) {
      setScannedMerchant(fr ? 'Marchand Démo Zynctra (Dakar)' : 'Zynctra Demo Node (Alpha)');
      setAmount('25000');
    } else {
      const merchants = fr
        ? ['Marchand Zynctra #402', 'Terminal Plateau Dakar', 'Boutique Almadies Express', 'Station Liberté 6']
        : ['PayFlow Merchant #402', 'Lagos Grid Terminal', 'Accra Central Hub', 'Dakar Retail Node'];
      setScannedMerchant(merchants[Math.floor(Math.random() * merchants.length)]);
      setAmount('');
    }

    setStatus('idle');
  };

  const handlePay = () => {
    if (!amount || parseFloat(amount) <= 0) return;
    onComplete(parseFloat(amount), scannedMerchant || (fr ? 'Marchand Zynctra' : 'PayFlow Store'));
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[250] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-xl animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl flex flex-col h-[85dvh] border border-[#EAE4D8]">
        <div className="h-1.5 w-full shrink-0" style={{ background: theme.topStripeGradient }} />
        <div className="px-7 py-5 flex justify-between items-center shrink-0">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900">
              {fr ? 'Scanner & Payer' : 'Scan to Pay'}
            </h2>
            <p className={`text-xs font-semibold ${theme.primaryText} mt-0.5`}>
              {fr ? 'Terminal Agréé Zynctra' : 'Authorized Zynctra Terminal'}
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

        <div className="flex-1 relative bg-slate-900 overflow-hidden">
          {isScanning ? (
            <>
              <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover grayscale brightness-75" />
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div
                  className={`w-64 h-64 border-4 transition-all duration-500 rounded-3xl relative ${
                    status !== 'idle' ? 'border-emerald-400 scale-105' : 'border-white/70'
                  }`}
                >
                  <div className="absolute inset-0 border-2 border-white/15 rounded-3xl animate-pulse" />
                  <div
                    className={`absolute top-1/2 left-0 right-0 h-0.5 animate-scan-line ${
                      status !== 'idle' ? 'bg-emerald-400' : 'bg-amber-300'
                    }`}
                  />
                </div>
              </div>
              <div className="absolute bottom-8 left-0 right-0 px-8 flex flex-col gap-3 text-center">
                <p className="text-white font-bold text-xs tracking-wide animate-pulse mb-1">
                  {status === 'detecting'
                    ? fr
                      ? 'Analyse du QR Code...'
                      : 'Analyzing Protocol...'
                    : status === 'parsing'
                    ? fr
                      ? 'Vérification du marchand...'
                      : 'Extracting Identity...'
                    : hasPermission === false
                    ? fr
                      ? 'Caméra indisponible — utilisez un scan de démonstration'
                      : 'Camera unavailable — use a quick demo scan below'
                    : fr
                    ? 'Placez le QR Code dans le cadre'
                    : 'Align QR within Grid'}
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => simulateScan(false)}
                    disabled={status !== 'idle'}
                    className="bg-white/15 backdrop-blur-md text-white px-5 py-3.5 rounded-xl font-bold text-xs hover:bg-white/25 transition-all disabled:opacity-50 border border-white/15"
                  >
                    {fr ? 'Scan Aléatoire' : 'Random Scan'}
                  </button>
                  <button
                    onClick={() => simulateScan(true)}
                    disabled={status !== 'idle'}
                    className={`${theme.primaryBg} ${theme.primaryHover} text-white px-5 py-3.5 rounded-xl font-bold text-xs transition-all disabled:opacity-50 shadow-xl`}
                  >
                    {fr ? 'Scanner QR Démo' : 'Scan Demo QR'}
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="h-full flex flex-col items-center justify-center p-8 bg-[#FAF8F4] animate-in zoom-in-95">
              <div className={`w-20 h-20 bg-white ${theme.primaryText} rounded-3xl shadow-md border border-[#EAE4D8] flex items-center justify-center mb-6 relative`}>
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                </svg>
              </div>
              <h3 className="font-display text-2xl font-bold text-slate-900 text-center px-4">{scannedMerchant}</h3>
              <p className={`${theme.primaryText} font-semibold text-xs mt-1`}>
                {fr ? 'Marchand Vérifié Zynctra' : 'Verified Settle Node'}
              </p>

              <div className="w-full mt-8 space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-600 ml-1">
                    {fr ? `Montant à Régler (${theme.symbol})` : `Settlement Value (${theme.symbol})`}
                  </label>
                  <input
                    autoFocus
                    type="number"
                    className={`w-full bg-white border-2 border-[#EAE4D8] rounded-2xl px-6 py-5 font-mono-num font-bold text-3xl text-slate-900 ${theme.ringFocus} outline-none transition-all text-center shadow-inner`}
                    placeholder="0.00"
                    value={amount}
                    onChange={e => setAmount(e.target.value)}
                  />
                </div>
                <button
                  onClick={handlePay}
                  className={`w-full ${theme.primaryBg} ${theme.primaryHover} text-white py-4 rounded-2xl font-bold text-sm shadow-lg active:scale-[0.98] transition-all mt-2`}
                >
                  {fr ? 'Autoriser le Paiement' : 'Authorize Payout'}
                </button>
                <button
                  onClick={() => setIsScanning(true)}
                  className="w-full text-slate-500 hover:text-slate-900 font-semibold text-xs pt-2"
                >
                  {fr ? 'Scanner à nouveau' : 'Rescan Grid'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
      <style>{`
        @keyframes scan-line {
          0% { top: 0; }
          50% { top: 100%; }
          100% { top: 0; }
        }
        .animate-scan-line {
          position: absolute;
          animation: scan-line 3s linear infinite;
        }
      `}</style>
    </div>
  );
};

export default ScanPayModal;
