import { useEffect, useRef, useState } from 'react';
import {
  animateAuthBackdrop,
  animateAuthEntrance,
  animateAuthTabSwitch,
  animateAuthWaveLoop,
  gsap,
} from '../../animations';
import { FEATURES } from '../../config/features';
import { BrandLogo } from '../brand/BrandLogo';

interface AuthViewProps {
  readonly isSubmitting: boolean;
  readonly error: string | null;
  readonly onClearError: () => void;
  readonly onSignIn: (email: string, password: string) => Promise<boolean>;
  readonly onSignUp: (name: string, email: string, password: string) => Promise<boolean>;
  readonly onSignInWithGoogle: () => Promise<boolean>;
}

type AuthTab = 'login' | 'register';

function GoogleLogo(): React.JSX.Element {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

export function AuthView({
  isSubmitting,
  error,
  onClearError,
  onSignIn,
  onSignUp,
  onSignInWithGoogle,
}: AuthViewProps): React.JSX.Element {
  const [tab, setTab] = useState<AuthTab>('login');
  const [name, setName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');

  const pageRef = useRef<HTMLElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const wavePrimaryRef = useRef<SVGSVGElement | null>(null);
  const waveSecondaryRef = useRef<SVGSVGElement | null>(null);
  const formPanelRef = useRef<HTMLFormElement | null>(null);
  const indicatorRef = useRef<HTMLSpanElement | null>(null);
  const orbPrimaryRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      animateAuthBackdrop(pageRef.current);
      animateAuthEntrance(contentRef.current);
      animateAuthWaveLoop(wavePrimaryRef.current, waveSecondaryRef.current);
    });
    return () => {
      ctx.revert();
    };
  }, []);

  const handleTabSwitch = (nextTab: AuthTab): void => {
    if (nextTab === tab) return;
    onClearError();
    const direction = nextTab === 'register' ? 'right' : 'left';
    setTab(nextTab);
    requestAnimationFrame(() => {
      animateAuthTabSwitch(
        formPanelRef.current,
        indicatorRef.current,
        orbPrimaryRef.current,
        direction,
      );
    });
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (tab === 'login') {
      void onSignIn(email, password);
    } else {
      void onSignUp(name, email, password);
    }
  };

  return (
    <main
      ref={pageRef}
      className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#f4f7f5] px-6 pt-[max(2.5rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))]"
    >
      <div
        ref={orbPrimaryRef}
        data-auth-orb
        className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-teal-300/45 blur-3xl"
      />
      <div
        data-auth-orb
        className="pointer-events-none absolute -bottom-28 -left-24 h-96 w-96 rounded-full bg-orange-300/35 blur-3xl"
      />
      <div
        data-auth-orb
        className="pointer-events-none absolute top-1/3 -left-16 h-56 w-56 rounded-full bg-sky-200/42 blur-3xl"
      />

      <svg
        viewBox="0 0 260 260"
        fill="none"
        className="pointer-events-none absolute -top-10 -right-14 h-72 w-72 opacity-[0.12]"
        aria-hidden="true"
      >
        <g data-auth-wheel>
          <circle cx="130" cy="130" r="92" stroke="#0F172A" strokeWidth="2.5" />
          <circle cx="130" cy="130" r="78" stroke="#0EA5A4" strokeWidth="1.5" strokeDasharray="6 8" />
          <path
            d="M130 38v184M38 130h184M65 65l130 130M195 65L65 195"
            stroke="#0F172A"
            strokeWidth="1.6"
          />
          <circle cx="130" cy="38" r="6" fill="#F97316" />
          <circle cx="222" cy="130" r="6" fill="#0EA5A4" />
          <circle cx="130" cy="222" r="6" fill="#F97316" />
          <circle cx="38" cy="130" r="6" fill="#0EA5A4" />
        </g>
      </svg>

      {/* Ondas continuas animadas en loop con GSAP */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 h-36 overflow-hidden">
        <svg
          ref={waveSecondaryRef}
          viewBox="0 0 1440 160"
          preserveAspectRatio="none"
          fill="none"
          className="absolute bottom-0 left-0 h-full w-[200%] opacity-[0.22]"
          aria-hidden="true"
        >
          <path
            d="M0 90 C180 30, 360 150, 540 90 C630 60, 690 70, 720 90 C900 30, 1080 150, 1260 90 C1350 60, 1410 70, 1440 90 L1440 160 L0 160 Z"
            fill="#F97316"
          />
        </svg>
        <svg
          ref={wavePrimaryRef}
          viewBox="0 0 1440 160"
          preserveAspectRatio="none"
          fill="none"
          className="absolute bottom-0 left-0 h-full w-[200%] opacity-[0.24]"
          aria-hidden="true"
        >
          <path
            d="M0 102 C180 152, 360 44, 540 102 C630 130, 690 120, 720 102 C900 152, 1080 44, 1260 102 C1350 130, 1410 120, 1440 102 L1440 160 L0 160 Z"
            fill="#0EA5A4"
          />
        </svg>
      </div>

      <div
        ref={contentRef}
        className="relative z-10 mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-7"
      >
        <header data-auth-animate className="flex flex-col items-center space-y-3 text-center">
          <BrandLogo
            size={FEATURES.emailAuthEnabled ? 62 : 76}
            className="rounded-[18px] shadow-[0_12px_28px_rgba(15,23,42,0.18)]"
          />
          <h1 className="text-[28px] font-extrabold tracking-tight text-slate-900">
            Parque de la Costa
          </h1>
        </header>

        {FEATURES.emailAuthEnabled && (
          <>
            <div
              data-auth-animate
              className="relative grid grid-cols-2 rounded-full bg-white/80 p-1 shadow-sm backdrop-blur-md"
              role="tablist"
            >
              <span
                ref={indicatorRef}
                className="pointer-events-none absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-full bg-slate-900 shadow-sm"
              />
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'login'}
                onClick={() => handleTabSwitch('login')}
                className={`relative z-10 rounded-full py-2.5 text-xs font-bold transition-colors ${
                  tab === 'login' ? 'text-white' : 'text-slate-600'
                }`}
              >
                Ingresar
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'register'}
                onClick={() => handleTabSwitch('register')}
                className={`relative z-10 rounded-full py-2.5 text-xs font-bold transition-colors ${
                  tab === 'register' ? 'text-white' : 'text-slate-600'
                }`}
              >
                Crear cuenta
              </button>
            </div>

            <form
              ref={formPanelRef}
              data-auth-animate
              onSubmit={handleSubmit}
              className="space-y-3"
            >
              {tab === 'register' && (
                <input
                  type="text"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Tu nombre"
                  autoComplete="name"
                  required
                  maxLength={24}
                  className="w-full rounded-2xl border border-white/80 bg-white/88 px-4 py-3.5 text-sm text-slate-900 shadow-xs backdrop-blur-md placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
                />
              )}

              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Email"
                autoComplete="email"
                required
                className="w-full rounded-2xl border border-white/80 bg-white/88 px-4 py-3.5 text-sm text-slate-900 shadow-xs backdrop-blur-md placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
              />

              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Contraseña"
                autoComplete={tab === 'login' ? 'current-password' : 'new-password'}
                required
                minLength={6}
                className="w-full rounded-2xl border border-white/80 bg-white/88 px-4 py-3.5 text-sm text-slate-900 shadow-xs backdrop-blur-md placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
              />

              {error && (
                <p className="rounded-xl bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full rounded-full bg-slate-900 py-3.5 text-sm font-bold text-white shadow-[0_10px_24px_rgba(15,23,42,0.22)] transition active:scale-[0.98] disabled:opacity-60"
              >
                {isSubmitting
                  ? 'Ingresando...'
                  : tab === 'login'
                    ? 'Iniciar sesión'
                    : 'Registrarme'}
              </button>
            </form>
          </>
        )}

        <div data-auth-animate className="space-y-3">
          {FEATURES.emailAuthEnabled && (
            <div className="flex items-center gap-3 text-[11px] font-semibold text-slate-400 uppercase">
              <span className="h-px flex-1 bg-slate-300/70" />
              <span>o</span>
              <span className="h-px flex-1 bg-slate-300/70" />
            </div>
          )}

          {!FEATURES.emailAuthEnabled && error && (
            <p className="rounded-xl bg-red-50 px-3 py-2 text-center text-xs font-semibold text-red-700">
              {error}
            </p>
          )}

          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => void onSignInWithGoogle()}
            className={`flex w-full items-center justify-center gap-2.5 rounded-full py-3.5 text-sm font-bold transition active:scale-[0.98] disabled:opacity-60 ${
              FEATURES.emailAuthEnabled
                ? 'border border-white/90 bg-white/90 text-slate-800 shadow-sm backdrop-blur-md'
                : 'bg-slate-900 text-white shadow-[0_12px_28px_rgba(15,23,42,0.24)]'
            }`}
          >
            <GoogleLogo />
            <span>Continuar con Google</span>
          </button>
        </div>
      </div>
    </main>
  );
}
