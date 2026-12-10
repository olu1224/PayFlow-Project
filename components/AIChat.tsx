import React, { useState, useEffect, useRef } from 'react';
import { createAIChat } from '../geminiService';
import { User } from '../types';
import { getCorridorTheme, isFrench } from '../corridorTheme';

interface AIChatProps {
  user: User;
  isOpen: boolean;
  onClose: () => void;
  onOpenConcierge?: () => void;
}

const STARTER_PROMPTS_EN = [
  'Help me check a recent bill payment receipt',
  'How does the USD Inflation Shield work?',
  'Compare fees for Standard vs Elite Plan',
  'Tips to increase my Zynctra credit score',
];

const STARTER_PROMPTS_FR = [
  'Aide-moi à vérifier un reçu de facture récent',
  'Comment fonctionne le Bouclier Inflation USD ?',
  'Comparer les frais du Plan Standard et Élite Pro',
  'Conseils pour améliorer mon score de crédit Zynctra',
];

const AIChat: React.FC<AIChatProps> = ({ user, isOpen, onClose, onOpenConcierge }) => {
  const theme = getCorridorTheme(user.country);
  const fr = isFrench(user.country);

  const [messages, setMessages] = useState<{ role: 'user' | 'model'; text: string }[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const chatRef = useRef<any>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Reset AI chat session whenever corridor changes so system language switches immediately
    chatRef.current = null;
  }, [user.country]);

  useEffect(() => {
    if (isOpen && !chatRef.current) {
      chatRef.current = createAIChat(user.country);
    }
  }, [isOpen, user.country]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const sendText = async (textToSend: string) => {
    if (!textToSend.trim() || isLoading) return;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: textToSend }]);
    setIsLoading(true);

    try {
      if (!chatRef.current) chatRef.current = createAIChat(user.country);
      const response = await chatRef.current.sendMessage({ message: textToSend });
      setMessages(prev => [...prev, { role: 'model', text: response.text }]);
    } catch {
      setMessages(prev => [
        ...prev,
        {
          role: 'model',
          text: fr
            ? 'Je n’ai pas pu joindre le service d’assistance pour le moment. Vous pouvez réessayer ou cliquer sur « Conseiller » ci-dessus.'
            : 'I had trouble reaching the intelligence service just now. You can retry or tap "Human Desk" above for immediate specialist assistance.',
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  const starterPrompts = fr ? STARTER_PROMPTS_FR : STARTER_PROMPTS_EN;
  const countryLabel = fr ? theme.corridorName.fr : theme.corridorName.en;

  return (
    <div className="fixed bottom-24 right-4 md:right-8 w-[400px] max-w-[calc(100vw-32px)] h-[580px] max-h-[calc(100vh-130px)] bg-white rounded-3xl shadow-2xl border border-[#E5DFD3] flex flex-col z-50 overflow-hidden animate-in slide-in-from-bottom-4 duration-250">
      <div className={`relative bg-gradient-to-r ${theme.heroGradient} px-6 py-5 text-white flex justify-between items-center shrink-0`}>
        <div className="absolute top-0 left-0 right-0 h-1" style={{ background: theme.topStripeGradient }} />
        <div>
          <h3 className="font-display font-semibold text-xl leading-tight">
            {fr ? 'Concierge IA Zynctra' : 'Zynctra Concierge AI'}
          </h3>
          <p className={`text-xs ${theme.heroLabelText} mt-0.5`}>
            {fr ? 'Guide personnel' : 'Personal guide'} · {countryLabel} ({user.currency})
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          {onOpenConcierge && (
            <button
              onClick={onOpenConcierge}
              className="px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-semibold text-white transition-colors"
            >
              {fr ? 'Conseiller' : 'Human Desk'}
            </button>
          )}
          <button
            onClick={onClose}
            aria-label={fr ? 'Fermer le Concierge IA' : 'Close AI Concierge'}
            className="p-2 hover:bg-white/15 rounded-xl transition-colors"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </button>
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-5 space-y-4 bg-[#FAF8F4] luxury-scrollbar">
        {messages.length === 0 && (
          <div className="space-y-5 py-4">
            <div className="bg-white p-5 rounded-2xl border border-[#EAE4D8] space-y-2">
              <p className="font-display text-lg font-semibold text-slate-900">
                {fr ? `Bonjour, ${user.name.split(' ')[0]}` : `Good day, ${user.name.split(' ')[0]}`}
              </p>
              <p className="text-xs text-slate-600 leading-relaxed">
                {fr
                  ? 'Posez-moi vos questions sur vos paiements, codes électricité, taux crypto, crédits ou épargne. À tout moment, cliquez sur Conseiller pour parler à notre bureau de Dakar.'
                  : 'Ask me anything about your payments, utility tokens, crypto rates, loans, or savings plan. If you ever prefer a regional specialist, tap Human Desk anytime.'}
              </p>
            </div>
            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-500 px-1">
                {fr ? 'Questions rapides' : 'Quick ways I can help'}
              </p>
              <div className="flex flex-col gap-2">
                {starterPrompts.map(prompt => (
                  <button
                    key={prompt}
                    onClick={() => sendText(prompt)}
                    className={`text-left bg-white ${theme.softHover} border border-[#EAE4D8] px-4 py-2.5 rounded-xl text-xs font-medium text-slate-700 transition-all`}
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[85%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                m.role === 'user'
                  ? `${theme.primaryBg} text-white font-medium shadow-sm`
                  : 'bg-white border border-[#EAE4D8] text-slate-700 shadow-sm'
              }`}
            >
              {m.text}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white border border-[#EAE4D8] px-4 py-3 rounded-2xl shadow-sm flex items-center gap-2">
              <span className="text-xs text-slate-500">{fr ? 'Réflexion' : 'Thinking'}</span>
              <span className="flex gap-1">
                <span className="w-1.5 h-1.5 bg-emerald-600 rounded-full animate-bounce" />
                <span className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-bounce delay-75" />
                <span className="w-1.5 h-1.5 bg-rose-600 rounded-full animate-bounce delay-150" />
              </span>
            </div>
          </div>
        )}
      </div>

      <div className="p-4 bg-white border-t border-[#EAE4D8] flex gap-2 shrink-0">
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && sendText(input)}
          placeholder={fr ? 'Demandez à votre concierge...' : 'Ask your concierge...'}
          className={`flex-1 bg-[#FAF8F4] border border-[#E5DFD3] rounded-xl px-4 py-2.5 text-sm focus:outline-none ${theme.ringFocus} font-medium text-slate-800`}
        />
        <button
          onClick={() => sendText(input)}
          disabled={!input.trim() || isLoading}
          className={`${theme.primaryBg} ${theme.primaryHover} text-white w-11 h-11 rounded-xl flex items-center justify-center transition-all disabled:bg-slate-200 disabled:text-slate-400 shrink-0`}
          aria-label={fr ? 'Envoyer le message' : 'Send message'}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="m22 2-7 20-4-9-9-4Z" />
            <path d="M22 2 11 13" />
          </svg>
        </button>
      </div>
    </div>
  );
};

export default AIChat;
