export type AuthProvider = 'email' | 'google';

export interface AuthUser {
  readonly id: string;
  readonly email: string;
  readonly name: string;
  readonly avatarColor: string;
  readonly provider: AuthProvider;
}

export type AuthResult =
  | { readonly ok: true; readonly user: AuthUser }
  | { readonly ok: false; readonly error: string };
