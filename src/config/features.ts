export const FEATURES = {
  emailAuthEnabled: import.meta.env.VITE_ENABLE_EMAIL_AUTH === 'true',
} as const;
