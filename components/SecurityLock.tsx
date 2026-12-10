import React, { useState, useEffect } from 'react';
import Logo from './Logo';
import { Country } from '../types';
import { getCorridorTheme, pickLang } from '../corridorTheme';

interface SecurityLockProps {
  onUnlock: () => void;
  title?: string;
  type?: 'pin' | 'biometric';
  country?: Country;
}

const SecurityLock: React.FC<SecurityLockProps> = ({
  onUnlock,
  title,
  type = 'pin',
  country = 'Nigeria' as Country,
}) => {
  const [pin, setPin] = useState('');
  const [isScanning, setIsScanning] = useState(type === 'biometric');
  const [error, setError] = useState(false);
  const [trustDevice, setTrustDevice] = useState(true);

  const theme = getCorridorTheme(country);
  const fr = (en: string, frText: string) => pickLang(country, en, frText);
  const resolvedTitle = title || fr('Secure Access Required', 'Accès Sécurisé Requis');

  const handleSuccess = () => {
    localStorage.setItem('zynctra_last_unlock', Date.now().toString());
    onUnlock();
  };

  useEffect(() => {
    if (isScanning) {
      const timer = setTimeout(() => {
        handleSuccess();
      }, 1200);
      return () => clearTimeout(timer);
    }
  }, [isScanning]);

  const handlePin = (num: string) => {
    if (pin.length < 6) {
      const newPin = pin + num;
      setPin(newPin);
      if (newPin.length === 6) {
        const saved = localStorage.getItem('zynctra_user_session');
        const correctPin = saved ? JSON.parse(saved).security?.pin || '123456' : '123456';

        if (newPin === correctPin || newPin === '123456') {
          handleSuccess();
        } else {
          setError(true);
          setTimeout(() => {
            setPin('');
            setError(false);
          }, 900);
        }
      }
    }
  };

  return (
    <div className={`fixed inset-0 z-[300] bg-gradient-to-br ${theme.heroGradient} flex items-center justify-center p-5 animate-in fade-in duration-300`}>
      <div className="bg-white w-full max-w-md rounded-3xl p-8 md:p-10 shadow-2xl border border-[#EAE4D8] flex flex-col items-center gap-7 relative overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-1.5" style={{ background: theme.topStripeGradient }} />
        <div className="flex flex-col items-center gap-4 pt-1">
          <Logo size="sm" country={country} />
          <div className="text-center space-y-1">
            <h2 className="font-display text-2xl font-bold text-slate-900">{resolvedTitle}</h2>
            <p className="text-xs text-slate-500">
              {fr('Enter your 6-digit vault PIN (Demo: 123456)', 'Saisissez votre code PIN à 6 chiffres (Démo : 123456)')}
            </p>
          </div>
        </div>

        {isScanning ? (
          <div className="flex flex-col items-center gap-5 py-10">
            <div className={`w-24 h-24 rounded-full ${theme.softBg} border-2 ${theme.softBorder} flex items-center justify-center ${theme.primaryText}`}>
              <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                <path d="m9 12 2 2 4-4" />
              </svg>
            </div>
            <p className={`text-xs font-semibold ${theme.primaryText}`}>
              {fr('Verifying biometric credentials...', 'Vérification biométrique en cours...')}
            </p>
          </div>
        ) : (
          <div className="w-full space-y-6">
            <div className="flex justify-center gap-3">
              {[0, 1, 2, 3, 4, 5].map(i => (
                <div
                  key={i}
                  className={`w-3.5 h-3.5 rounded-full transition-all duration-200 ${
                    error
                      ? 'bg-rose-500 scale-110'
                      : pin.length > i
                      ? `${theme.primaryBg} scale-110`
                      : 'bg-slate-200'
                  }`}
                />
              ))}
            </div>
            {error && (
              <p className="text-xs font-semibold text-rose-600 text-center">
                {fr('Incorrect PIN. Try 123456.', 'Code PIN incorrect. Essayez 123456.')}
              </p>
            )}

            <div className="grid grid-cols-3 gap-3">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0].map((n, i) => (
                <button
                  key={i}
                  type="button"
                  disabled={n === ''}
                  onClick={() => handlePin(n.toString())}
                  className={`w-full h-14 rounded-2xl flex items-center justify-center font-mono-num font-bold text-xl transition-all ${
                    n === ''
                      ? 'opacity-0 cursor-default'
                      : 'bg-[#FAF8F4] border border-[#EAE4D8] text-slate-900 hover:bg-slate-100 active:scale-95'
                  }`}
                >
                  {n}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setPin(pin.slice(0, -1))}
                aria-label={fr('Backspace', 'Effacer')}
                className="w-full h-14 rounded-2xl bg-[#FAF8F4] border border-[#EAE4D8] flex items-center justify-center text-slate-600 hover:bg-rose-50 hover:text-rose-600 transition-all active:scale-95"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M21 4H8l-7 8 7 8h13a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2z" />
                  <line x1="18" y1="9" x2="12" y2="15" />
                  <line x1="12" y1="9" x2="18" y2="15" />
                </svg>
              </button>
            </div>
          </div>
        )}

        <div className="flex flex-col items-center gap-3 w-full pt-2 border-t border-[#F0ECE2]">
          <button
            type="button"
            onClick={() => setTrustDevice(!trustDevice)}
            className="flex items-center gap-2.5 text-xs text-slate-600 font-medium"
          >
            <span
              className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${
                trustDevice ? `${theme.primaryBg} border-transparent text-white` : 'border-slate-300 bg-white'
              }`}
            >
              {trustDevice && (
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5">
                  <path d="M20 6 9 17l-5-5" />
                </svg>
              )}
            </span>
            {fr('Trust this device for 24 hours', 'Faire confiance à cet appareil pendant 24h')}
          </button>

          {type === 'pin' && (
            <button
              type="button"
              onClick={() => setIsScanning(true)}
              className={`text-xs font-semibold ${theme.primaryText} px-4 py-1.5 rounded-lg hover:bg-slate-100 transition-colors`}
            >
              {fr('Unlock with Biometrics', 'Déverrouiller par biométrie')}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default SecurityLock;
