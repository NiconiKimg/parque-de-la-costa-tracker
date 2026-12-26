import { GSAP_DURATION, GSAP_EASE, gsap, prefersReducedMotion } from './gsapConfig';

export interface IntroTargets {
  readonly hud: HTMLElement | null;
  readonly dock: HTMLElement | null;
  readonly gpsButton: HTMLElement | null;
}

export function animateAppIntro(targets: IntroTargets): gsap.core.Timeline | null {
  if (prefersReducedMotion()) return null;

  const tl = gsap.timeline({ defaults: { ease: GSAP_EASE.expoOut } });

  if (targets.hud) {
    tl.fromTo(
      targets.hud,
      { y: -26, opacity: 0 },
      { y: 0, opacity: 1, duration: GSAP_DURATION.slow, clearProps: 'transform' },
      0,
    );
  }

  if (targets.gpsButton) {
    tl.fromTo(
      targets.gpsButton,
      { scale: 0.72, opacity: 0 },
      {
        scale: 1,
        opacity: 1,
        duration: GSAP_DURATION.normal,
        ease: GSAP_EASE.pop,
        clearProps: 'transform',
      },
      0.12,
    );
  }

  if (targets.dock) {
    tl.fromTo(
      targets.dock,
      { y: 32, opacity: 0 },
      { y: 0, opacity: 1, duration: GSAP_DURATION.slow, clearProps: 'transform' },
      0.08,
    );
  }

  return tl;
}
