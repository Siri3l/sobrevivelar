import { Platform } from 'react-native';
import { File } from 'expo-file-system';
import { supabase } from './supabase';

const BASE = (process.env.EXPO_PUBLIC_API_URL ?? '').replace(/\/$/, '');

export type Risk = 'low' | 'medium' | 'high' | 'emergency';
export type Rating = 'useful' | 'not_useful' | 'unsafe';
export interface SearchResult { guide_id: string; title: string; section: string; snippet: string; risk_level: Risk }
export interface SearchResponse { results: SearchResult[]; low_confidence: boolean }
export interface Guide { id: string; title: string; summary: string | null; body: string; risk_level: Risk; version: number }
export type GuidePreview = Omit<Guide, 'body' | 'version'> & { category: string | null };
export interface Citation { n: number; guide_id: string; chunk_id: string; title: string }
export interface ChatResult {
  session_id: string; message_id: string; answer: string; citations: Citation[]; confidence: 'high' | 'medium';
  risk_level: Risk; needs_professional: boolean;
}
export interface SessionItem { id: string; created_at: string; title: string | null }
export interface StoredMessage { id: string; role: 'user' | 'assistant'; content: string; citations: Citation[]; risk_level: Risk | null; feedback: Rating | null }

export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

const MESSAGES: Record<number, string> = {
  0: 'Não foi possível conectar. Confira sua internet e tente novamente. A primeira abertura pode demorar cerca de um minuto.',
  400: 'Não foi possível processar o texto enviado.',
  401: 'Sua sessão expirou. Entre novamente.',
  403: 'Este recurso faz parte do Premium.',
  404: 'Conteúdo não encontrado.',
  429: 'Limite de uso atingido. Tente novamente mais tarde.',
};

async function req<T>(path: string, init: { method?: string; body?: unknown; form?: FormData } = {}): Promise<T> {
  const headers: Record<string, string> = init.form ? {} : { 'content-type': 'application/json' };
  const { data } = await supabase.auth.getSession();
  if (data.session) headers.authorization = `Bearer ${data.session.access_token}`;
  let res: Response;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 90_000);
  try {
    res = await fetch(`${BASE}${path}`, {
      method: init.method ?? 'GET', headers, body: init.form ?? (init.body ? JSON.stringify(init.body) : undefined),
      signal: controller.signal,
    });
  } catch {
    throw new ApiError(0, MESSAGES[0]);
  } finally {
    clearTimeout(timeout);
  }
  if (!res.ok) {
    const error = await res.json().catch(() => null);
    const specific = [400, 409, 413, 503].includes(res.status) && typeof error?.message === 'string';
    throw new ApiError(res.status, specific ? error.message : MESSAGES[res.status] ?? 'Algo deu errado. Tente novamente.');
  }
  return res.json() as Promise<T>;
}

export const api = {
  search: (query: string) => req<SearchResponse>('/api/search', { method: 'POST', body: { query } }),
  async transcribe(uri: string) {
    if (Platform.OS !== 'web') {
      const file = new File(uri);
      if (!file.exists || !file.size) throw new Error('A gravação está vazia. Tente falar novamente.');
      if (file.size > 1024 * 1024) throw new Error('A gravação é muito grande. Tente uma frase mais curta.');
      return req<{ text: string }>('/api/search/transcribe/recording', {
        method: 'POST', body: { audio: await file.base64(), mimeType: 'audio/m4a' },
      });
    }
    const form = new FormData();
    const blob = await fetch(uri).then((response) => response.blob());
    form.append('audio', blob, 'busca.webm');
    return req<{ text: string }>('/api/search/transcribe', { method: 'POST', form });
  },
  guides: () => req<GuidePreview[]>('/api/guides'),
  guide: (id: string) => req<Guide>(`/api/guides/${id}`),
  chat: (message: string, sessionId?: string) =>
    req<ChatResult>('/api/chat/messages', { method: 'POST', body: { message, session_id: sessionId } }),
  sessions: () => req<SessionItem[]>('/api/chat/sessions'),
  session: (id: string) => req<StoredMessage[]>(`/api/chat/sessions/${id}`),
  feedback: (messageId: string, rating: Rating) =>
    req<{ saved: boolean }>(`/api/chat/messages/${messageId}/feedback`, { method: 'POST', body: { rating } }),
  deleteSession: (id: string) => req<{ deleted: boolean }>(`/api/chat/sessions/${id}`, { method: 'DELETE' }),
};

export type HomeKind = 'shopping' | 'stock' | 'task' | 'expense';
export type Frequency = 'none' | 'weekly' | 'monthly' | 'quarterly' | 'yearly';
export interface HomeInput {
  kind: HomeKind;
  title: string;
  category: string | null;
  quantity: string | null;
  dueOn: string | null;
  amountCents: number | null;
  recurring: Frequency;
  notify: boolean;
  guideId: string | null;
}
export interface HomeItem extends HomeInput {
  id: string;
  revision: number;
  done: boolean;
  lastCompletedAt: string | null;
}
export interface HomeData {
  active: boolean;
  preview: boolean;
  billingAvailable: boolean;
  serviceUrl: string | null;
  subscription: { endsAt: string; cancelAtPeriodEnd: boolean } | null;
  items: HomeItem[];
}
export const homeApi = {
  list: () => req<HomeData>('/api/home'),
  activatePrototype: () => req<HomeData>('/api/home/premium/prototype', { method: 'POST' }),
  save: (item: HomeInput, current?: HomeItem) => current
    ? req<HomeItem>(`/api/home/items/${current.id}`, { method: 'PUT', body: { ...item, revision: current.revision } })
    : req<HomeItem>('/api/home/items', { method: 'POST', body: item }),
  toggle: (item: HomeItem, today: string) =>
    req<HomeItem>(`/api/home/items/${item.id}/toggle`, { method: 'POST', body: { revision: item.revision, today } }),
  remove: (id: string) => req<{ deleted: boolean }>(`/api/home/items/${id}`, { method: 'DELETE' }),
  addMaterials: (titles: string[]) => req<{ added: number }>('/api/home/shopping/materials', { method: 'POST', body: { titles } }),
  checkout: (plan: 'monthly' | 'annual') => req<{ url: string }>('/api/billing/checkout', { method: 'POST', body: { plan } }),
  portal: () => req<{ url: string }>('/api/billing/portal', { method: 'POST' }),
};
