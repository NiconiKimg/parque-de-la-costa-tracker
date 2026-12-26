import { GSAP_DURATION, GSAP_EASE, gsap, prefersReducedMotion } from './gsapConfig';

export function animateSheetOpen(
  backdrop: HTMLElement | null,
  sheet: HTMLElement | null,
): gsap.core.Timeline | null {
  if (!sheet) return null;
  if (prefersReducedMotion()) {
    if (backdrop) gsap.set(backdrop, { opacity: 1 });
    gsap.set(sheet, { y: 0, opacity: 1 });
    return null;
  }

  const tl = gsap.timeline();
  if (backdrop) {
    tl.fromTo(
      backdrop,
      { opacity: 0 },
      { opacity: 1, duration: GSAP_DURATION.fast, ease: 'power2.out' },
      0,
    );
  }

  tl.fromTo(
    sheet,
    { y: '100%', opacity: 0.92 },
    {
      y: 0,
      opacity: 1,
      duration: GSAP_DURATION.normal,
      ease: GSAP_EASE.expoOut,
      clearProps: 'transform',
    },
    0,
  );

  const staggerItems = sheet.querySelectorAll<HTMLElement>('[data-sheet-stagger]');
  if (staggerItems.length > 0) {
    tl.fromTo(
      staggerItems,
      { y: 12, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: GSAP_DURATION.fast,
        stagger: 0.04,
        ease: GSAP_EASE.powerOut,
        clearProps: 'transform',
      },
      0.12,
    );
  }

  return tl;
}

export function animateSheetClose(
  backdrop: HTMLElement | null,
  sheet: HTMLElement | null,
  onComplete: () => void,
): void {
  if (!sheet || prefersReducedMotion()) {
    onComplete();
    return;
  }

  const tl = gsap.timeline({ onComplete });
  if (backdrop) {
    tl.to(backdrop, { opacity: 0, duration: GSAP_DURATION.micro, ease: GSAP_EASE.powerIn }, 0);
  }
  tl.to(
    sheet,
    { y: '100%', duration: 0.24, ease: GSAP_EASE.powerIn },
    0,
  );
}
