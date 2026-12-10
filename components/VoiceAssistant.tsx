import React, { useState, useEffect, useRef } from 'react';
import { connectLiveAssistant } from '../geminiService';
import type { LiveSessionHandle } from '../geminiService';
import { User } from '../types';
import { getCorridorTheme, isFrench } from '../corridorTheme';

const VoiceAssistant: React.FC<{ user: User; isOpen: boolean; onClose: () => void }> = ({ user, isOpen, onClose }) => {
  const theme = getCorridorTheme(user.country);
  const fr = isFrench(user.country);

  const [isConnecting, setIsConnecting] = useState(false);
  const [isActive, setIsActive] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const sessionRef = useRef<Promise<LiveSessionHandle> | null>(null);
  const inputAudioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const nextStartTimeRef = useRef(0);
  const activeSourcesRef = useRef<AudioBufferSourceNode[]>([]);

  const decode = (base64: string) => {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) bytes[i] = binaryString.charCodeAt(i);
    return bytes;
  };

  const decodeAudioData = async (data: Uint8Array, ctx: AudioContext, sampleRate: number, numChannels: number) => {
    const dataInt16 = new Int16Array(data.buffer);
    const frameCount = dataInt16.length / numChannels;
    const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
    for (let channel = 0; channel < numChannels; channel++) {
      const channelData = buffer.getChannelData(channel);
      for (let i = 0; i < frameCount; i++) channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
    return buffer;
  };

  const encode = (bytes: Uint8Array) => {
    let binary = '';
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) binary += String.fromCharCode(bytes[i]);
    return btoa(binary);
  };

  const createBlob = (data: Float32Array) => {
    const l = data.length;
    const int16 = new Int16Array(l);
    for (let i = 0; i < l; i++) {
      const clamped = Math.max(-1, Math.min(1, data[i]));
      int16[i] = clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff;
    }
    return { data: encode(new Uint8Array(int16.buffer)), mimeType: 'audio/pcm;rate=16000' };
  };

  const stopQueuedAudio = () => {
    for (const src of activeSourcesRef.current) {
      try {
        src.stop();
      } catch {
        // already stopped
      }
    }
    activeSourcesRef.current = [];
    nextStartTimeRef.current = 0;
  };

  useEffect(() => {
    if (isOpen && !sessionRef.current) {
      startSession();
    }
    return () => stopSession();
  }, [isOpen, user.country]);

  const startSession = async () => {
    setIsConnecting(true);
    setErrorMessage(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const inputCtx: AudioContext = new AudioCtx({ sampleRate: 16000 });
      const outputCtx: AudioContext = new AudioCtx({ sampleRate: 24000 });
      inputAudioContextRef.current = inputCtx;
      outputAudioContextRef.current = outputCtx;
      nextStartTimeRef.current = 0;

      const sessionPromise = connectLiveAssistant(
        {
          onopen: () => {
            setIsActive(true);
            setIsConnecting(false);
            const source = inputCtx.createMediaStreamSource(stream);
            const scriptProcessor = inputCtx.createScriptProcessor(4096, 1, 1);
            processorRef.current = scriptProcessor;
            scriptProcessor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const pcmBlob = createBlob(inputData);
              sessionPromise
                .then((session) => session.sendRealtimeInput({ audio: pcmBlob }))
                .catch(() => {});
            };
            source.connect(scriptProcessor);
            scriptProcessor.connect(inputCtx.destination);
          },
          onmessage: async (message: any) => {
            if (message.interrupted || message.serverContent?.interrupted) {
              stopQueuedAudio();
              return;
            }
            const base64Audio =
              message.audio || message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (base64Audio && outputAudioContextRef.current) {
              const ctx = outputAudioContextRef.current;
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
              const audioBuffer = await decodeAudioData(decode(base64Audio), ctx, 24000, 1);
              const source = ctx.createBufferSource();
              source.buffer = audioBuffer;
              source.connect(ctx.destination);
              source.onended = () => {
                activeSourcesRef.current = activeSourcesRef.current.filter((s) => s !== source);
              };
              activeSourcesRef.current.push(source);
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += audioBuffer.duration;
            }
          },
          onerror: (err: any) => {
            console.error('Live error', err);
            setIsConnecting(false);
            setIsActive(false);
            setErrorMessage(
              err?.message ||
                (fr
                  ? 'Impossible de démarrer la session vocale.'
                  : 'Unable to connect to the voice service.')
            );
          },
          onclose: () => {
            setIsActive(false);
            setIsConnecting(false);
          },
        },
        user.country
      );

      sessionRef.current = sessionPromise;
      await sessionPromise;
    } catch (e: any) {
      console.error(e);
      setIsConnecting(false);
      setIsActive(false);
      setErrorMessage(
        e?.message ||
          (fr
            ? 'Accès au microphone ou connexion vocale indisponible.'
            : 'Microphone access or voice connection unavailable.')
      );
    }
  };

  const stopSession = () => {
    stopQueuedAudio();
    if (processorRef.current) {
      try {
        processorRef.current.disconnect();
      } catch {
        // ignore
      }
      processorRef.current = null;
    }
    if (sessionRef.current) {
      sessionRef.current.then((s) => s.close()).catch(() => {});
      sessionRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (inputAudioContextRef.current) {
      inputAudioContextRef.current.close().catch(() => {});
      inputAudioContextRef.current = null;
    }
    if (outputAudioContextRef.current) {
      outputAudioContextRef.current.close().catch(() => {});
      outputAudioContextRef.current = null;
    }
    setIsActive(false);
    setIsConnecting(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-300">
      <div className="relative overflow-hidden bg-white w-full max-w-md rounded-3xl p-10 text-center space-y-7 shadow-2xl border border-[#EAE4D8] animate-in zoom-in-95 duration-300">
        <div className="absolute top-0 left-0 right-0 h-1.5" style={{ background: theme.topStripeGradient }} />
        <div className="relative w-32 h-32 mx-auto">
          <div className={`w-32 h-32 ${theme.softBg} border ${theme.softBorder} rounded-full flex items-center justify-center mx-auto ${isActive ? 'animate-pulse' : ''}`}>
            <svg width="46" height="46" viewBox="0 0 24 24" fill="none" stroke={theme.qrAccent} strokeWidth="2.3">
              <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
              <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
              <line x1="12" x2="12" y1="19" y2="22" />
            </svg>
          </div>
          {isActive && (
            <div className={`absolute inset-0 border-4 ${theme.softBorder} rounded-full animate-ping opacity-40`} />
          )}
        </div>

        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900">
            {isConnecting
              ? fr
                ? 'Initialisation...'
                : 'Initializing...'
              : isActive
              ? fr
                ? 'À l’écoute...'
                : 'Listening...'
              : fr
              ? 'Concierge Vocal'
              : 'Voice Assistant'}
          </h2>
          <p className={`text-xs font-semibold ${theme.primaryText} mt-1.5`}>
            {fr ? 'Concierge Vocal Zynctra · Français' : `Zynctra Voice Concierge · ${user.country}`}
          </p>
        </div>

        {errorMessage ? (
          <p className="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 px-4 py-3 rounded-xl">
            {errorMessage}
          </p>
        ) : (
          <p className="text-sm text-slate-500 italic">
            {fr
              ? '« Quel est mon solde actuel ? » ou « Combien ai-je dépensé en internet ce mois-ci ? »'
              : '"What is my current balance?" or "How much have I spent on data this month?"'}
          </p>
        )}

        <div className="flex justify-center gap-4">
          <button
            onClick={onClose}
            className={`${theme.primaryBg} ${theme.primaryHover} text-white px-8 py-3.5 rounded-xl font-bold text-sm shadow-md transition-all`}
          >
            {fr ? 'Terminer la Session' : 'End Session'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default VoiceAssistant;
