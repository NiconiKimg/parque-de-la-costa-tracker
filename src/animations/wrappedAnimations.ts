import { GSAP_DURATION, GSAP_EASE, gsap, prefersReducedMotion } from './gsapConfig';

export function animateWrappedOpen(
  backdrop: HTMLElement | null,
  stage: HTMLElement | null,
): void {
  if (!stage || prefersReducedMotion()) return;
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
    stage,
    { scale: 0.94, opacity: 0, y: 24 },
    {
      scale: 1,
      opacity: 1,
      y: 0,
      duration: GSAP_DURATION.normal,
      ease: GSAP_EASE.expoOut,
      clearProps: 'transform',
    },
    0,
  );
}

export function animateWrappedSlideIn(
  slideEl: HTMLElement | null,
  direction: 'next' | 'prev',
): void {
  if (!slideEl || prefersReducedMotion()) return;

  const items = slideEl.querySelectorAll<HTMLElement>('[data-wrapped-item]');
  const xOffset = direction === 'next' ? 24 : -24;

  gsap.fromTo(
    items,
    { x: xOffset, opacity: 0, scale: 0.97 },
    {
      x: 0,
      opacity: 1,
      scale: 1,
      duration: 0.45,
      stagger: 0.06,
      ease: GSAP_EASE.expoOut,
      clearProps: 'transform',
    },
  );

  const counters = slideEl.querySelectorAll<HTMLElement>('[data-wrapped-count]');
  counters.forEach((el) => {
    const rawTarget = el.dataset['wrappedCount'];
    const rawDecimals = el.dataset['wrappedDecimals'];
    if (!rawTarget) return;
    const target = Number(rawTarget);
    const decimals = rawDecimals ? Number(rawDecimals) : 0;
    if (!Number.isFinite(target)) return;

    const proxy = { value: 0 };
    gsap.to(proxy, {
      value: target,
      duration: 0.72,
      ease: GSAP_EASE.expoOut,
      onUpdate: () => {
        el.textContent = decimals > 0 ? proxy.value.toFixed(decimals) : String(Math.round(proxy.value));
      },
    });
  });
}

export function animateWrappedProgressBar(
  bar: HTMLElement | null,
  durationSec: number,
  onComplete: () => void,
): gsap.core.Tween | null {
  if (!bar) return null;
  gsap.killTweensOf(bar);
  if (prefersReducedMotion()) {
    gsap.set(bar, { scaleX: 1 });
    return null;
  }
  return gsap.fromTo(
    bar,
    { scaleX: 0, transformOrigin: 'left center' },
    {
      scaleX: 1,
      duration: durationSec,
      ease: 'none',
      onComplete,
    },
  );
}
