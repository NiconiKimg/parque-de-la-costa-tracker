import { GSAP_DURATION, GSAP_EASE, gsap, prefersReducedMotion } from './gsapConfig';

export function animateAuthEntrance(container: HTMLElement | null): void {
  if (!container || prefersReducedMotion()) return;
  const items = container.querySelectorAll<HTMLElement>('[data-auth-animate]');
  if (items.length === 0) return;

  gsap.fromTo(
    items,
    { y: 20, opacity: 0 },
    {
      y: 0,
      opacity: 1,
      duration: GSAP_DURATION.normal,
      stagger: 0.06,
      ease: GSAP_EASE.expoOut,
      clearProps: 'transform',
    },
  );
}

export function animateAuthBackdrop(container: HTMLElement | null): void {
  if (!container || prefersReducedMotion()) return;

  const orbs = container.querySelectorAll<HTMLElement>('[data-auth-orb]');
  orbs.forEach((orb, index) => {
    const xDrift = index % 2 === 0 ? 28 : -24;
    const yDrift = index % 2 === 0 ? -22 : 26;
    gsap.to(orb, {
      x: xDrift,
      y: yDrift,
      scale: index === 0 ? 1.12 : 0.94,
      duration: 6 + index * 1.4,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
    });
  });

  const wheel = container.querySelector<SVGElement>('[data-auth-wheel]');
  if (wheel) {
    gsap.to(wheel, {
      rotation: 360,
      transformOrigin: '50% 50%',
      duration: 46,
      repeat: -1,
      ease: 'none',
    });
  }
}

export function animateAuthWaveLoop(
  wavePrimary: SVGElement | null,
  waveSecondary: SVGElement | null,
): void {
  if (prefersReducedMotion()) return;

  if (wavePrimary) {
    gsap.to(wavePrimary, {
      xPercent: -50,
      duration: 14,
      repeat: -1,
      ease: 'none',
    });
  }

  if (waveSecondary) {
    gsap.fromTo(
      waveSecondary,
      { xPercent: -50 },
      {
        xPercent: 0,
        duration: 19,
        repeat: -1,
        ease: 'none',
      },
    );
  }
}

export function animateAuthTabSwitch(
  panel: HTMLElement | null,
  indicator: HTMLElement | null,
  orbPrimary: HTMLElement | null,
  direction: 'left' | 'right',
): void {
  if (indicator) {
    const xPercent = direction === 'right' ? 100 : 0;
    if (prefersReducedMotion()) {
      gsap.set(indicator, { xPercent });
    } else {
      gsap.to(indicator, {
        xPercent,
        duration: 0.36,
        ease: GSAP_EASE.expoOut,
      });
    }
  }

  if (orbPrimary && !prefersReducedMotion()) {
    gsap.to(orbPrimary, {
      scale: direction === 'right' ? 1.18 : 1.0,
      opacity: direction === 'right' ? 0.62 : 0.45,
      duration: 0.6,
      ease: GSAP_EASE.powerOut,
    });
  }

  if (!panel || prefersReducedMotion()) return;
  const fromX = direction === 'right' ? 22 : -22;
  gsap.fromTo(
    panel,
    { opacity: 0, x: fromX },
    {
      opacity: 1,
      x: 0,
      duration: 0.32,
      ease: GSAP_EASE.expoOut,
      clearProps: 'transform',
    },
  );
}

export function animateExcursionsEntrance(container: HTMLElement | null): void {
  if (!container || prefersReducedMotion()) return;
  const items = container.querySelectorAll<HTMLElement>('[data-excursion-animate]');
  if (items.length === 0) return;

  gsap.fromTo(
    items,
    { y: 14, opacity: 0 },
    {
      y: 0,
      opacity: 1,
      duration: GSAP_DURATION.fast,
      stagger: 0.04,
      ease: GSAP_EASE.powerOut,
      clearProps: 'transform',
    },
  );
}
