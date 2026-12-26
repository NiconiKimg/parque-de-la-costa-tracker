import gsap from 'gsap';

export const GSAP_EASE = {
  expoOut: 'expo.out',
  powerOut: 'power3.out',
  powerIn: 'power2.in',
  pop: 'back.out(1.6)',
  softPop: 'back.out(1.3)',
} as const;

export const GSAP_DURATION = {
  micro: 0.18,
  fast: 0.28,
  normal: 0.42,
  slow: 0.65,
} as const;

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export { gsap };
