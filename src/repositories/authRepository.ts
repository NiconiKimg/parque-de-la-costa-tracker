import type { SupabaseClient, User } from '@supabase/supabase-js';
import { MEMBER_PALETTE } from '../data/rides';
import type { AuthProvider, AuthResult, AuthUser } from '../types';
import type { StorageMode } from './tripRepository';

export type AuthListener = (user: AuthUser | null) => void;

export interface AuthRepository {
  readonly mode: StorageMode;
  getSession(): Promise<AuthUser | null>;
  signInWithEmail(email: string, password: string): Promise<AuthResult>;
  signUpWithEmail(name: string, email: string, password: string): Promise<AuthResult>;
  signInWithGoogle(): Promise<AuthResult>;
  signOut(): Promise<void>;
  onAuthStateChange(listener: AuthListener): () => void;
}

interface StoredLocalAccount {
  readonly id: string;
  readonly email: string;
  readonly name: string;
  readonly password: string;
  readonly avatarColor: string;
  readonly provider: AuthProvider;
}

const LOCAL_ACCOUNTS_KEY = 'pdc_auth_accounts_v1';
const LOCAL_SESSION_KEY = 'pdc_auth_session_v1';

function pickColor(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) % MEMBER_PALETTE.length;
  }
  return MEMBER_PALETTE[Math.abs(hash)] ?? '#0EA5A4';
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isLocalAccount(value: unknown): value is StoredLocalAccount {
  if (!isRecord(value)) return false;
  return (
    typeof value['id'] === 'string' &&
    typeof value['email'] === 'string' &&
    typeof value['name'] === 'string' &&
    typeof value['password'] === 'string' &&
    typeof value['avatarColor'] === 'string' &&
    (value['provider'] === 'email' || value['provider'] === 'google')
  );
}

function isAuthUser(value: unknown): value is AuthUser {
  if (!isRecord(value)) return false;
  return (
    typeof value['id'] === 'string' &&
    typeof value['email'] === 'string' &&
    typeof value['name'] === 'string' &&
    typeof value['avatarColor'] === 'string' &&
    (value['provider'] === 'email' || value['provider'] === 'google')
  );
}

function readLocalAccounts(): StoredLocalAccount[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_ACCOUNTS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isLocalAccount);
  } catch {
    return [];
  }
}

function writeLocalAccounts(accounts: readonly StoredLocalAccount[]): void {
  window.localStorage.setItem(LOCAL_ACCOUNTS_KEY, JSON.stringify(accounts));
}

function toAuthUser(account: StoredLocalAccount): AuthUser {
  return {
    id: account.id,
    email: account.email,
    name: account.name,
    avatarColor: account.avatarColor,
    provider: account.provider,
  };
}

function createUserId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `usr-${crypto.randomUUID()}`;
  }
  return `usr-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export class LocalAuthRepository implements AuthRepository {
  public readonly mode = 'local' as const;
  private readonly listeners = new Set<AuthListener>();

  private notify(user: AuthUser | null): void {
    for (const listener of this.listeners) {
      listener(user);
    }
  }

  private saveSession(user: AuthUser | null): void {
    if (user) {
      window.localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(user));
    } else {
      window.localStorage.removeItem(LOCAL_SESSION_KEY);
    }
    this.notify(user);
  }

  public async getSession(): Promise<AuthUser | null> {
    try {
      const raw = window.localStorage.getItem(LOCAL_SESSION_KEY);
      if (!raw) return null;
      const parsed: unknown = JSON.parse(raw);
      return isAuthUser(parsed) ? parsed : null;
    } catch {
      return null;
    }
  }

  public async signInWithEmail(email: string, password: string): Promise<AuthResult> {
    const normalized = email.trim().toLowerCase();
    const accounts = readLocalAccounts();
    const found = accounts.find((acc) => acc.email === normalized);
    if (!found) {
      return { ok: false, error: 'No existe una cuenta con ese email.' };
    }
    if (found.password !== password) {
      return { ok: false, error: 'Contraseña incorrecta.' };
    }
    const user = toAuthUser(found);
    this.saveSession(user);
    return { ok: true, user };
  }

  public async signUpWithEmail(
    name: string,
    email: string,
    password: string,
  ): Promise<AuthResult> {
    const trimmedName = name.trim();
    const normalized = email.trim().toLowerCase();
    if (!trimmedName) {
      return { ok: false, error: 'Ingresá tu nombre.' };
    }
    if (!normalized.includes('@')) {
      return { ok: false, error: 'Ingresá un email válido.' };
    }
    if (password.length < 6) {
      return { ok: false, error: 'La contraseña debe tener al menos 6 caracteres.' };
    }
    const accounts = readLocalAccounts();
    if (accounts.some((acc) => acc.email === normalized)) {
      return { ok: false, error: 'Ese email ya está registrado.' };
    }
    const account: StoredLocalAccount = {
      id: createUserId(),
      email: normalized,
      name: trimmedName.slice(0, 24),
      password,
      avatarColor: pickColor(normalized),
      provider: 'email',
    };
    writeLocalAccounts([...accounts, account]);
    const user = toAuthUser(account);
    this.saveSession(user);
    return { ok: true, user };
  }

  public async signInWithGoogle(): Promise<AuthResult> {
    const googleEmail = 'demo.google@parquecosta.local';
    const accounts = readLocalAccounts();
    const existing = accounts.find((acc) => acc.email === googleEmail);
    if (existing) {
      const user = toAuthUser(existing);
      this.saveSession(user);
      return { ok: true, user };
    }
    const account: StoredLocalAccount = {
      id: 'usr-google-local',
      email: googleEmail,
      name: 'Invitado Google',
      password: '',
      avatarColor: '#4285F4',
      provider: 'google',
    };
    writeLocalAccounts([...accounts, account]);
    const user = toAuthUser(account);
    this.saveSession(user);
    return { ok: true, user };
  }

  public async signOut(): Promise<void> {
    this.saveSession(null);
  }

  public onAuthStateChange(listener: AuthListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }
}

function mapSupabaseUser(user: User): AuthUser {
  const metadata = user.user_metadata;
  const fullNameRaw = metadata['full_name'] ?? metadata['name'];
  const email = user.email ?? 'usuario@local';
  const fallbackName = email.split('@')[0] ?? 'Visitante';
  const name =
    typeof fullNameRaw === 'string' && fullNameRaw.trim().length > 0
      ? fullNameRaw.trim()
      : fallbackName;
  const providerRaw = user.app_metadata['provider'];
  const provider: AuthProvider = providerRaw === 'google' ? 'google' : 'email';

  return {
    id: user.id,
    email,
    name: name.slice(0, 24),
    avatarColor: pickColor(user.id),
    provider,
  };
}

export class SupabaseAuthRepository implements AuthRepository {
  public readonly mode = 'supabase' as const;
  private readonly client: SupabaseClient;

  constructor(client: SupabaseClient) {
    this.client = client;
  }

  public async getSession(): Promise<AuthUser | null> {
    const { data, error } = await this.client.auth.getSession();
    if (error || !data.session?.user) return null;
    return mapSupabaseUser(data.session.user);
  }

  public async signInWithEmail(email: string, password: string): Promise<AuthResult> {
    const { data, error } = await this.client.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error || !data.user) {
      return { ok: false, error: error?.message ?? 'No se pudo iniciar sesión.' };
    }
    return { ok: true, user: mapSupabaseUser(data.user) };
  }

  public async signUpWithEmail(
    name: string,
    email: string,
    password: string,
  ): Promise<AuthResult> {
    const { data, error } = await this.client.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: { name: name.trim(), full_name: name.trim() },
      },
    });
    if (error || !data.user) {
      return { ok: false, error: error?.message ?? 'No se pudo crear la cuenta.' };
    }
    if (!data.session) {
      return {
        ok: false,
        error: 'Te enviamos un email para confirmar tu cuenta antes de ingresar.',
      };
    }
    return { ok: true, user: mapSupabaseUser(data.user) };
  }

  public async signInWithGoogle(): Promise<AuthResult> {
    const { error } = await this.client.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin,
      },
    });
    if (error) {
      return { ok: false, error: error.message };
    }
    const user = await this.getSession();
    if (user) {
      return { ok: true, user };
    }
    return { ok: false, error: 'Redirigiendo a Google...' };
  }

  public async signOut(): Promise<void> {
    await this.client.auth.signOut();
  }

  public onAuthStateChange(listener: AuthListener): () => void {
    const { data } = this.client.auth.onAuthStateChange((_event, session) => {
      listener(session?.user ? mapSupabaseUser(session.user) : null);
    });
    return () => {
      data.subscription.unsubscribe();
    };
  }
}
