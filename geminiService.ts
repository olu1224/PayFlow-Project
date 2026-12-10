import type { Country } from './types';

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message =
      typeof payload?.error === 'string' && payload.error.trim()
        ? payload.error
        : `Request failed with status ${response.status}`;
    throw new Error(message);
  }
  return payload as T;
}

export async function generateImage(
  prompt: string,
  size: '1K' | '2K' | '4K' = '1K',
  aspectRatio: '1:1' | '16:9' | '9:16' | '4:3' | '3:4' = '1:1'
): Promise<string> {
  const data = await postJson<{ imageUrl: string }>('/api/gemini/generate-image', {
    prompt,
    size,
    aspectRatio,
  });
  return data.imageUrl;
}

export async function editImage(imagePath: string, prompt: string): Promise<string> {
  const data = await postJson<{ imageUrl: string }>('/api/gemini/edit-image', {
    imageDataUrl: imagePath,
    prompt,
  });
  return data.imageUrl;
}

export async function analyzeCreditScore(transactions: any[], userProfile: any) {
  return postJson<{
    creditScore: number;
    riskLevel: string;
    keyObservations: string[];
    improvementTips: string[];
    maxEligibleAmount: number;
  }>('/api/gemini/credit-score', {
    transactions,
    userProfile,
  });
}

export async function generateBudgetStrategy(
  goals: any[],
  balance: number,
  currency: string,
  country: Country | string
): Promise<string> {
  const data = await postJson<{ text: string }>('/api/gemini/budget-strategy', {
    goals,
    balance,
    currency,
    country,
  });
  return data.text;
}

export const createAIChat = (country: Country | string) => {
  const history: { role: 'user' | 'model'; text: string }[] = [];

  return {
    sendMessage: async ({ message }: { message: string }) => {
      const data = await postJson<{ text: string }>('/api/gemini/chat', {
        country,
        history,
        message,
      });
      history.push({ role: 'user', text: message });
      history.push({ role: 'model', text: data.text });
      return { text: data.text };
    },
    sendMessageStream: async ({ message }: { message: string }) => {
      const response = await fetch('/api/gemini/chat/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ country, history, message }),
      });

      if (!response.ok || !response.body) {
        const errPayload = await response.json().catch(() => ({}));
        throw new Error(errPayload?.error || `Stream failed with status ${response.status}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      async function* streamGenerator() {
        let buffer = '';
        let fullText = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          const events = buffer.split('\n\n');
          buffer = events.pop() || '';

          for (const event of events) {
            const line = event.trim();
            if (!line.startsWith('data:')) continue;
            const jsonStr = line.slice(5).trim();
            if (!jsonStr) continue;
            const parsed = JSON.parse(jsonStr);
            if (parsed.error) {
              throw new Error(parsed.error);
            }
            if (parsed.text) {
              fullText += parsed.text;
              yield { text: parsed.text as string };
            }
          }
        }

        if (fullText) {
          history.push({ role: 'user', text: message });
          history.push({ role: 'model', text: fullText });
        }
      }

      return streamGenerator();
    },
  };
};

export interface VerifiedNearbyPlaceSummaryInput {
  name: string;
  address?: string;
  rating?: number;
  userRatingCount?: number;
  status?: string;
  mapsUri?: string;
}

export async function findNearbyBanksOrAgents(
  location: { lat: number; lng: number },
  query: string,
  country?: Country | string,
  verifiedPlaces?: VerifiedNearbyPlaceSummaryInput[]
) {
  return postJson<{ text: string; grounding: any[] }>('/api/gemini/nearby', {
    location,
    query,
    country,
    verifiedPlaces,
  });
}

export interface LiveSessionHandle {
  sendRealtimeInput: (payload: {
    audio?: { data: string; mimeType: string };
    media?: { data: string; mimeType: string };
  }) => void;
  close: () => void;
}

export const connectLiveAssistant = (
  callbacks: {
    onopen?: () => void;
    onmessage?: (message: any) => void;
    onerror?: (err: any) => void;
    onclose?: () => void;
  },
  country: Country | string
): Promise<LiveSessionHandle> => {
  return new Promise((resolve, reject) => {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/api/live?country=${encodeURIComponent(String(country || 'Nigeria'))}`;
    const ws = new WebSocket(wsUrl);
    let settled = false;

    const handle: LiveSessionHandle = {
      sendRealtimeInput: (payload) => {
        if (ws.readyState !== WebSocket.OPEN) return;
        const audioData = payload.audio?.data || payload.media?.data;
        if (audioData) {
          ws.send(JSON.stringify({ audio: audioData }));
        }
      },
      close: () => {
        if (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING) {
          ws.close();
        }
      },
    };

    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        if (msg.type === 'ready') {
          if (!settled) {
            settled = true;
            callbacks.onopen?.();
            resolve(handle);
          }
          return;
        }
        if (msg.error) {
          const err = new Error(msg.error);
          callbacks.onerror?.(err);
          if (!settled) {
            settled = true;
            reject(err);
          }
          return;
        }
        if (msg.audio) {
          callbacks.onmessage?.({
            audio: msg.audio,
            serverContent: {
              modelTurn: {
                parts: [{ inlineData: { data: msg.audio } }],
              },
            },
          });
          return;
        }
        if (msg.interrupted) {
          callbacks.onmessage?.({
            interrupted: true,
            serverContent: { interrupted: true },
          });
        }
      } catch (err) {
        callbacks.onerror?.(err);
      }
    };

    ws.onerror = (err) => {
      callbacks.onerror?.(err);
      if (!settled) {
        settled = true;
        reject(new Error('Voice connection error'));
      }
    };

    ws.onclose = () => {
      callbacks.onclose?.();
      if (!settled) {
        settled = true;
        reject(new Error('Voice connection closed before ready'));
      }
    };
  });
};
