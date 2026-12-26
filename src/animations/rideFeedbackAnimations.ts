import { GSAP_DURATION, GSAP_EASE, gsap, prefersReducedMotion } from './gsapConfig';

export function animateCounterBump(
  element: HTMLElement | null,
  direction: 'up' | 'down',
): void {
  if (!element || prefersReducedMotion()) return;
  const offset = direction === 'up' ? -10 : 10;

  gsap.killTweensOf(element);
  gsap.fromTo(
    element,
    { y: offset, scale: 0.84, opacity: 0.65 },
    {
      y: 0,
      scale: 1,
      opacity: 1,
      duration: GSAP_DURATION.fast,
      ease: GSAP_EASE.pop,
      clearProps: 'transform',
    },
  );
}

export function animateUnlockCelebration(
  imageElement: HTMLElement | null,
  pulseRing: HTMLElement | null,
): void {
  if (prefersReducedMotion()) return;

  if (imageElement) {
    gsap.killTweensOf(imageElement);
    gsap.fromTo(
      imageElement,
      { scale: 1.07, filter: 'grayscale(100%) saturate(0.2)' },
      {
        scale: 1,
        filter: 'grayscale(0%) saturate(1.08)',
        duration: 0.55,
        ease: GSAP_EASE.expoOut,
        clearProps: 'transform',
      },
    );
  }

  if (pulseRing) {
    gsap.killTweensOf(pulseRing);
    gsap.fromTo(
      pulseRing,
      { scale: 0.6, opacity: 0.9 },
      {
        scale: 1.85,
        opacity: 0,
        duration: 0.65,
        ease: GSAP_EASE.expoOut,
      },
    );
  }
}

export function animateScoreSelect(element: HTMLElement | null): void {
  if (!element || prefersReducedMotion()) return;
  gsap.killTweensOf(element);
  gsap.fromTo(
    element,
    { scale: 0.82 },
    {
      scale: 1,
      duration: GSAP_DURATION.fast,
      ease: GSAP_EASE.pop,
      clearProps: 'transform',
    },
  );
}

export function animateButtonPress(element: HTMLElement | null): void {
  if (!element || prefersReducedMotion()) return;
  gsap.fromTo(
    element,
    { scale: 0.92 },
    {
      scale: 1,
      duration: GSAP_DURATION.micro,
      ease: GSAP_EASE.softPop,
      clearProps: 'transform',
    },
  );
}

export function animateWishlistPop(element: HTMLElement | null): void {
  if (!element || prefersReducedMotion()) return;
  gsap.killTweensOf(element);
  gsap.fromTo(
    element,
    { scale: 0.7 },
    {
      scale: 1,
      duration: 0.34,
      ease: 'back.out(2.4)',
      clearProps: 'transform',
    },
  );
}

export function animatePopoverIn(element: HTMLElement | null): void {
  if (!element || prefersReducedMotion()) return;
  gsap.fromTo(
    element,
    { opacity: 0, scale: 0.92, x: 10 },
    {
      opacity: 1,
      scale: 1,
      x: 0,
      duration: 0.22,
      ease: GSAP_EASE.expoOut,
      clearProps: 'transform',
    },
  );
}

export function animateCarouselSlide(
  track: HTMLElement | null,
  index: number,
): void {
  if (!track) return;
  const xPercent = -index * 100;
  if (prefersReducedMotion()) {
    gsap.set(track, { xPercent });
    return;
  }
  gsap.to(track, {
    xPercent,
    duration: 0.38,
    ease: GSAP_EASE.expoOut,
  });
}
