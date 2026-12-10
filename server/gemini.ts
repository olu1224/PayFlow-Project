import { GoogleGenAI, Modality, Type } from '@google/genai';
import type { LiveServerMessage } from '@google/genai';

const VALID_COUNTRIES = new Set(['Nigeria', 'Ghana', 'Senegal']);

export const normalizeCountry = (country: unknown): 'Nigeria' | 'Ghana' | 'Senegal' => {
  if (typeof country === 'string' && VALID_COUNTRIES.has(country)) {
    return country as 'Nigeria' | 'Ghana' | 'Senegal';
  }
  return 'Nigeria';
};

export const getLanguageCode = (country: 'Nigeria' | 'Ghana' | 'Senegal'): 'en' | 'fr' => {
  return country === 'Senegal' ? 'fr' : 'en';
};

const getApiKey = (): string => {
  const key = process.env.GEMINI_API_KEY;
  if (!key || key === 'PLACEHOLDER_API_KEY') {
    throw Object.assign(new Error('Gemini API key is not configured on the server.'), { status: 500 });
  }
  return key;
};

// Cached module-scope singletons so dotenv runs before first access
let cachedApiKey: string | null = null;
let cachedAi: GoogleGenAI | null = null;
let cachedLiveAi: GoogleGenAI | null = null;

const getAi = (): GoogleGenAI => {
  const key = getApiKey();
  if (cachedApiKey !== key) {
    cachedApiKey = key;
    cachedAi = null;
    cachedLiveAi = null;
  }
  if (!cachedAi) {
    cachedAi = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return cachedAi;
};

const getLiveAi = (): GoogleGenAI => {
  const key = getApiKey();
  if (cachedApiKey !== key) {
    cachedApiKey = key;
    cachedAi = null;
    cachedLiveAi = null;
  }
  if (!cachedLiveAi) {
    cachedLiveAi = new GoogleGenAI({
      apiKey: key,
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return cachedLiveAi;
};

export interface ChatTurn {
  role: 'user' | 'model';
  text: string;
}

export async function runAnalyzeCreditScore(transactions: unknown[], userProfile: Record<string, unknown>) {
  getApiKey();
  const country = normalizeCountry(userProfile?.country);
  const lang = getLanguageCode(country);

  const safeTransactions = Array.isArray(transactions) ? transactions.slice(0, 100) : [];
  const prompt = `Analyze this user's financial health for a loan application on the Zynctra Pro hub.
Transactions: ${JSON.stringify(safeTransactions)}
Profile: ${JSON.stringify(userProfile)}

CRITICAL LOGIC:
1. If this is a first-time credit request (no "Loan Repayment" in history), the risk is inherently HIGH and the credit score should be between 300-500.
2. If they have consistent "Electricity", "Data", or "TV" bill payments on time, their score should be boosted.
3. If they have prior "Loan Repayment" transactions that are successful, their risk level should be LOW or MEDIUM and score should be 650-850.

RESPONSE LANGUAGE: ${lang === 'fr' ? 'FRENCH' : 'ENGLISH'}.

Provide a JSON response with creditScore, riskLevel, keyObservations, improvementTips, and maxEligibleAmount.`;

  const response = await getAi().models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          creditScore: { type: Type.NUMBER },
          riskLevel: { type: Type.STRING },
          keyObservations: { type: Type.ARRAY, items: { type: Type.STRING } },
          improvementTips: { type: Type.ARRAY, items: { type: Type.STRING } },
          maxEligibleAmount: { type: Type.NUMBER },
        },
        required: ['creditScore', 'riskLevel', 'keyObservations', 'improvementTips', 'maxEligibleAmount'],
      },
    },
  });

  const rawText = (response.text ?? '').trim();
  if (!rawText) {
    throw new Error('Empty credit analysis response from Gemini.');
  }
  return JSON.parse(rawText);
}

export async function runGenerateBudgetStrategy(
  goals: unknown[],
  balance: number,
  currency: string,
  countryInput: unknown
) {
  getApiKey();
  const country = normalizeCountry(countryInput);
  const lang = getLanguageCode(country);
  const safeGoals = Array.isArray(goals) ? goals.slice(0, 50) : [];

  const prompt = `Create a financial saving strategy for a user in ${currency} on the Zynctra hub.
Goals: ${JSON.stringify(safeGoals)}
Current Balance: ${balance} ${currency}
RESPONSE LANGUAGE: ${lang === 'fr' ? 'FRENCH' : 'ENGLISH'}.
Suggest 3 specific actionable steps.`;

  const response = await getAi().models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: prompt,
  });

  return response.text ?? '';
}

const buildChatContents = (history: ChatTurn[], message: string) => {
  const cleanHistory = Array.isArray(history)
    ? history
        .filter(
          (item): item is ChatTurn =>
            Boolean(item) &&
            (item.role === 'user' || item.role === 'model') &&
            typeof item.text === 'string' &&
            item.text.trim().length > 0
        )
        .slice(-30)
        .map((item) => ({
          role: item.role,
          parts: [{ text: item.text }],
        }))
    : [];

  return [
    ...cleanHistory,
    {
      role: 'user' as const,
      parts: [{ text: message }],
    },
  ];
};

const getChatSystemInstruction = (country: 'Nigeria' | 'Ghana' | 'Senegal') => {
  const lang = getLanguageCode(country);
  return `You are Zynctra AI, an elite financial infrastructure assistant for users in Nigeria, Ghana, and Senegal. You help users command their money, pool transactions for lower fees, and manage crypto assets. ALWAYS RESPOND IN ${lang === 'fr' ? 'FRENCH' : 'ENGLISH'}.`;
};

export async function runChatMessage(countryInput: unknown, history: ChatTurn[], message: string) {
  getApiKey();
  const country = normalizeCountry(countryInput);
  const response = await getAi().models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: buildChatContents(history, message),
    config: {
      systemInstruction: getChatSystemInstruction(country),
    },
  });
  return response.text ?? '';
}

export async function runChatMessageStream(countryInput: unknown, history: ChatTurn[], message: string) {
  getApiKey();
  const country = normalizeCountry(countryInput);
  return getAi().models.generateContentStream({
    model: 'gemini-4-hydrogen',
    contents: buildChatContents(history, message),
    config: {
      systemInstruction: getChatSystemInstruction(country),
    },
  });
}

export async function runFindNearbyBanksOrAgents(location: { lat: number; lng: number }, query: string) {
  getApiKey();
  const response = await getAi().models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: `Find ${query} near these coordinates on the Zynctra network: ${location.lat}, ${location.lng}`,
    config: {
      tools: [{ googleMaps: {} }],
      toolConfig: {
        retrievalConfig: {
          latLng: {
            latitude: location.lat,
            longitude: location.lng,
          },
        },
      },
    },
  });

  const text = response.text ?? '';
  const grounding = response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
  return { text, grounding };
}

export async function runGenerateImage(
  prompt: string,
  size: '1K' | '2K' | '4K' = '1K',
  aspectRatio: '1:1' | '16:9' | '9:16' | '4:3' | '3:4' = '1:1'
) {
  getApiKey();
  const useProSize = size === '2K' || size === '4K';
  const model = useProSize ? 'gemini-nano-banana-3' : 'gemini-3.1-flash-lite-image';
  const imageConfig: { aspectRatio: string; imageSize?: string } = { aspectRatio };
  if (useProSize) {
    imageConfig.imageSize = size;
  }

  const response = await getAi().models.generateContent({
    model,
    contents: {
      parts: [{ text: prompt }],
    },
    config: {
      imageConfig,
    },
  });

  for (const part of response.candidates?.[0]?.content?.parts ?? []) {
    if (part.thought) continue;
    if (part.inlineData?.data) {
      const mime = part.inlineData.mimeType ?? 'image/png';
      return `data:${mime};base64,${part.inlineData.data}`;
    }
  }
  throw new Error('No image data returned from Gemini.');
}

export async function runEditImage(imageDataUrl: string, prompt: string) {
  getApiKey();
  const match = /^data:(image\/(?:png|jpeg|jpg|webp));base64,([A-Za-z0-9+/=\s]+)$/.exec(imageDataUrl);
  if (!match) {
    throw Object.assign(new Error('Invalid image format. Expected a base64 PNG, JPEG, or WebP data URL.'), {
      status: 400,
    });
  }

  const mimeType = match[1] === 'image/jpg' ? 'image/jpeg' : match[1];
  const data = match[2].replace(/\s+/g, '');

  const response = await getAi().models.generateContent({
    model: 'gemini-3.1-flash-lite-image',
    contents: {
      parts: [
        {
          inlineData: {
            data,
            mimeType,
          },
        },
        {
          text: prompt,
        },
      ],
    },
  });

  for (const part of response.candidates?.[0]?.content?.parts ?? []) {
    if (part.thought) continue;
    if (part.inlineData?.data) {
      const mime = part.inlineData.mimeType ?? 'image/png';
      return `data:${mime};base64,${part.inlineData.data}`;
    }
  }
  throw new Error('No image data returned from Gemini.');
}

export async function createServerLiveSession(
  countryInput: unknown,
  handlers: {
    onAudio: (base64Audio: string) => void;
    onInterrupted: () => void;
    onError: (err: unknown) => void;
    onClose: () => void;
  }
) {
  getApiKey();
  const country = normalizeCountry(countryInput);
  const lang = getLanguageCode(country);

  return getLiveAi().live.connect({
    model: 'gemini-4-live',
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } },
      },
      systemInstruction: `You are a helpful voice assistant for Zynctra Pro. ALWAYS SPEAK IN ${
        lang === 'fr' ? 'FRENCH' : 'ENGLISH'
      }.`,
    },
    callbacks: {
      onmessage: (message: LiveServerMessage) => {
        for (const part of message.serverContent?.modelTurn?.parts ?? []) {
          if (part.inlineData?.data) {
            handlers.onAudio(part.inlineData.data);
          }
        }
        if (message.serverContent?.interrupted) {
          handlers.onInterrupted();
        }
      },
      onerror: (err: unknown) => {
        handlers.onError(err);
      },
      onclose: () => {
        handlers.onClose();
      },
    },
  });
}

export const extractErrorStatus = (err: unknown): { status: number; message: string } => {
  const anyErr = err as { status?: number; statusCode?: number; message?: string } | null;
  const rawMessage = typeof anyErr?.message === 'string' ? anyErr.message : 'Request failed.';
  const rawStatus = anyErr?.status ?? anyErr?.statusCode;

  if (rawStatus === 400 || rawMessage.includes('API_KEY_INVALID') || rawMessage.includes('INVALID_ARGUMENT')) {
    return { status: 400, message: rawMessage };
  }
  if (rawStatus === 403 || rawMessage.includes('PERMISSION_DENIED')) {
    return {
      status: 403,
      message: 'API access denied. Please verify your Gemini API key in Settings > Secrets.',
    };
  }
  if (rawStatus === 429 || rawMessage.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message: 'Gemini quota limit reached. Please try again shortly or check your API key tier in Settings > Secrets.',
    };
  }
  if (rawStatus && rawStatus >= 400 && rawStatus < 600) {
    return { status: rawStatus, message: rawMessage };
  }
  return { status: 500, message: rawMessage };
};
