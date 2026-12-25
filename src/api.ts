/**
 * Client for the Global-Proof API. The dashboard is served on its own address and the
 * server's Nginx forwards /api/ on that address to the same API the apps use.
 */
import { load, save } from './storage';

export const API = (import.meta.env.VITE_API_URL as string | undefined) ?? '/api';

export interface User { id: number; email: string; name: string; role: 'user' | 'admin'; email_verified: boolean }
export interface AdminStats {
  users: number; deleted_users: number; pending_users: number; verified_users: number; reports: number; reports_30d: number; active_devices: number; open_tickets: number;
}
export interface CheckTimes {
  count: number; avg_seconds: number | null; per_page_seconds: number | null; fastest: number | null; slowest: number | null;
  server_avg_seconds: number | null; by_platform: Record<string, { count: number; avg_seconds: number }>;
}
export interface CheckTotals { count: number; pages: number; words: number; errors: number; by_level: Record<string, number>; by_severity: Record<string, number> }
export interface Usage {
  checks?: CheckTotals;
  check?: CheckTimes;
  feedback?: Record<string, { found: number; dismissed: number }>;
  reports: number; pages: number; words: number; errors: number; per_1000: number; avg_score: number; passed: number;
  by_level: Record<string, number>; by_severity: Record<string, number>;
  months: { month: string; reports: number; pages: number; errors: number }[];
}
export interface AdminUser extends User { reviewer_code?: string; disabled: boolean; approved: boolean; email_verified: boolean; reports: number; devices: number; created_at: string; deleted_at: string | null; avg_check_seconds?: number | null }
export interface AdminReport {
  reference: string; file_name: string; pages: number; words: number; dialect: string; reviewer_name: string;
  report_date: string; score: number; passed: boolean; created_at: string; revoked: boolean; verify_url: string;
  check_seconds?: number | null; server_seconds?: number | null; check_platform?: string | null;
  user_email: string;
}
/** logo: data URL, "" for none, null for the built-in one */
export interface Letterhead { logo: string | null; name: string; name2: string; unit: string }
export interface ReportSettings { qr: boolean; allow_user: boolean }
export interface Scoring {
  weights: { critical: number; major: number; minor: number; neutral: number };
  per: 100 | 1000; passScore: number; allow_user: boolean;
}
export interface Ticket {
  id: number; name: string; email: string; subject: string; message: string;
  status: 'open' | 'answered' | 'closed'; admin_note: string; created_at: string; user_id: number | null;
}

interface Session { access_token: string; refresh_token: string; user: User }

export class ApiError extends Error {
  constructor(public code: string, public status: number) { super(code); }
}

let session: Session | null = load<Session | null>('session', null);
const listeners = new Set<(u: User | null) => void>();
export const currentUser = () => session?.user ?? null;
export function onUser(fn: (u: User | null) => void) { listeners.add(fn); return () => { listeners.delete(fn); }; }
function setSession(s: Session | null) {
  session = s;
  save('session', s);
  listeners.forEach((fn) => fn(s?.user ?? null));
}

async function raw(path: string, init: RequestInit = {}, auth = false): Promise<Response> {
  const headers = new Headers(init.headers);
  if (init.body) headers.set('Content-Type', 'application/json');
  if (auth && session) headers.set('Authorization', `Bearer ${session.access_token}`);
  try {
    return await fetch(API + path, { ...init, headers });
  } catch {
    throw new ApiError('offline', 0);
  }
}

let refreshing: Promise<boolean> | null = null;
function refresh(): Promise<boolean> {
  if (!session) return Promise.resolve(false);
  refreshing ??= (async () => {
    const r = await raw('/auth/refresh', { method: 'POST', body: JSON.stringify({ refresh_token: session!.refresh_token }) });
    if (!r.ok) { if (r.status === 401) setSession(null); return false; }
    setSession(await r.json());
    return true;
  })().finally(() => { refreshing = null; });
  return refreshing;
}

async function call<T>(path: string, init: RequestInit = {}): Promise<T> {
  let r = await raw(path, init, true);
  if (r.status === 401 && session && (await refresh())) r = await raw(path, init, true);
  if (r.status === 401) setSession(null);
  if (!r.ok) {
    let code = `http_${r.status}`;
    try { const j = await r.json(); if (typeof j.detail === 'string') code = j.detail; } catch { /* not JSON */ }
    throw new ApiError(code, r.status);
  }
  return r.json();
}

const json = (method: string, body: unknown): RequestInit => ({ method, body: JSON.stringify(body) });

export const api = {
  async login(email: string, password: string): Promise<User> {
    const ua = navigator.userAgent;
    const browser = /Edg\//.test(ua) ? 'Edge' : /Chrome\//.test(ua) ? 'Chrome' : /Firefox\//.test(ua) ? 'Firefox' : /Safari\//.test(ua) ? 'Safari' : 'Browser';
    const r = await raw('/auth/login', json('POST', { email, password, device_name: `${browser} · Admin`, platform: 'admin' }));
    if (!r.ok) {
      let code = 'other';
      try { const j = await r.json(); if (typeof j.detail === 'string') code = j.detail; } catch { /* not JSON */ }
      throw new ApiError(code, r.status);
    }
    const s: Session = await r.json();
    if (s.user.role !== 'admin') {
      // not an admin: end that session at once so it does not linger as a device
      await fetch(API + '/auth/logout', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${s.access_token}` },
        body: JSON.stringify({ refresh_token: s.refresh_token }) }).catch(() => {});
      throw new ApiError('admin_only', 403);
    }
    setSession(s);
    return s.user;
  },
  async logout() {
    if (session) await raw('/auth/logout', json('POST', { refresh_token: session.refresh_token }), true).catch(() => {});
    setSession(null);
  },
  stats: () => call<AdminStats>('/admin/stats'),
  usage: () => call<Usage>('/admin/usage'),
  users: (q = '') => call<AdminUser[]>(`/admin/users?q=${encodeURIComponent(q)}`),
  createUser: (b: { name: string; email: string; mode: 'invite' | 'password'; password?: string; role: 'user' | 'admin'; language: string; notify: boolean }) =>
    call<AdminUser>('/admin/users', json('POST', b)),
  appSession: () => call<{ access_token: string; refresh_token: string; user: User }>('/admin/app-session', { method: 'POST' }),
  impersonate: (id: number) => call<{ access_token: string; refresh_token: string; user: User }>(`/admin/users/${id}/impersonate`, { method: 'POST' }),
  updateUser: (id: number, body: { disabled?: boolean; role?: 'user' | 'admin'; restore?: boolean; approved?: boolean; reject?: boolean; reviewer_code?: string }) => call<User>(`/admin/users/${id}`, json('PATCH', body)),
  reports: (q = '') => call<AdminReport[]>(`/admin/reports?q=${encodeURIComponent(q)}`),
  setRevoked: (reference: string, revoked: boolean) => call<AdminReport>(`/admin/reports/${encodeURIComponent(reference)}`, json('PATCH', { revoked })),
  scoring: () => call<Scoring>('/settings/scoring'),
  setScoring: (s: Scoring) => call<Scoring>('/admin/settings/scoring', json('PUT', s)),
  scoringHistory: () => call<{ id: number; action: 'set' | 'reset'; value: Omit<Scoring, 'allow_user'> & { allow_user?: boolean } | null; created_at: string; by: string }[]>('/admin/settings/scoring/history'),
  resetScoring: () => call<Scoring>('/admin/settings/scoring', { method: 'DELETE' }),
  report: () => call<ReportSettings>('/settings/report'),
  accounts: () => call<{ approval: boolean }>('/settings/accounts'),
  contact: () => call<{ email: string; whatsapp: string }>('/settings/contact'),
  setContact: (c: { email: string; whatsapp: string }) => call<{ email: string; whatsapp: string }>('/admin/settings/contact', json('PUT', c)),
  letterhead: () => call<{ letterhead: Letterhead | null }>('/settings/letterhead'),
  setLetterhead: (l: Letterhead) => call<{ letterhead: Letterhead | null }>('/admin/settings/letterhead', json('PUT', l)),
  resetLetterhead: () => call<{ letterhead: Letterhead | null }>('/admin/settings/letterhead', { method: 'DELETE' }),
  setAccounts: (a: { approval: boolean }) => call<{ approval: boolean }>('/admin/settings/accounts', json('PUT', a)),
  setReport: (r: ReportSettings) => call<ReportSettings>('/admin/settings/report', json('PUT', r)),
  tickets: () => call<Ticket[]>('/admin/tickets'),
  updateTicket: (id: number, body: { status?: Ticket['status']; admin_note?: string }) => call<{ ok: true }>(`/admin/tickets/${id}`, json('PATCH', body)),
};
