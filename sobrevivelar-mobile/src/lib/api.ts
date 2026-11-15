import { supabase } from './supabase';

const BASE = (process.env.EXPO_PUBLIC_API_URL ?? '').replace(/\/$/, '');

export type Risk = 'low' | 'medium' | 'high' | 'emergency';
export type Rating = 'useful' | 'not_useful' | 'unsafe';
export interface SearchResult { guide_id: string; title: string; section: string; snippet: string; risk_level: Risk }
export interface SearchResponse { results: SearchResult[]; low_confidence: boolean }
export interface Guide { id: string; title: string; summary: string | null; body: string; risk_level: Risk }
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
  0: 'Sem conexão com o servidor. Verifique sua internet.',
  400: 'Não foi possível processar o texto enviado.',
  401: 'Sua sessão expirou. Entre novamente.',
  404: 'Conteúdo não encontrado.',
  429: 'Limite de uso atingido. Tente novamente mais tarde.',
};

async function req<T>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  const headers: Record<string, string> = { 'content-type': 'application/json' };
  const { data } = await supabase.auth.getSession();
  if (data.session) headers.authorization = `Bearer ${data.session.access_token}`;
  let res: Response;
  try {
    res = await fetch(`${BASE}${path}`, {
      method: init.method ?? 'GET', headers, body: init.body ? JSON.stringify(init.body) : undefined,
    });
  } catch {
    throw new ApiError(0, MESSAGES[0]);
  }
  if (!res.ok) throw new ApiError(res.status, MESSAGES[res.status] ?? 'Algo deu errado. Tente novamente.');
  return res.json() as Promise<T>;
}

export const api = {
  search: (query: string) => req<SearchResponse>('/api/search', { method: 'POST', body: { query } }),
  guide: (id: string) => req<Guide>(`/api/guides/${id}`),
  chat: (message: string, sessionId?: string) =>
    req<ChatResult>('/api/chat/messages', { method: 'POST', body: { message, session_id: sessionId } }),
  sessions: () => req<SessionItem[]>('/api/chat/sessions'),
  session: (id: string) => req<StoredMessage[]>(`/api/chat/sessions/${id}`),
  feedback: (messageId: string, rating: Rating) =>
    req<{ saved: boolean }>(`/api/chat/messages/${messageId}/feedback`, { method: 'POST', body: { rating } }),
  deleteSession: (id: string) => req<{ deleted: boolean }>(`/api/chat/sessions/${id}`, { method: 'DELETE' }),
};
