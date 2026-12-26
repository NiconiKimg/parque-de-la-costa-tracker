import { GSAP_DURATION, GSAP_EASE, gsap, prefersReducedMotion } from './gsapConfig';

export function animateViewEnter(container: HTMLElement | null): void {
  if (!container || prefersReducedMotion()) return;
  gsap.fromTo(
    container,
    { opacity: 0, y: 12 },
    {
      opacity: 1,
      y: 0,
      duration: GSAP_DURATION.fast,
      ease: GSAP_EASE.powerOut,
      clearProps: 'transform',
    },
  );
}

export function animateStaggerRows(container: HTMLElement | null): void {
  if (!container || prefersReducedMotion()) return;
  const rows = container.querySelectorAll<HTMLElement>('[data-row-animate]');
  if (rows.length === 0) return;

  gsap.fromTo(
    rows,
    { y: 10, opacity: 0 },
    {
      y: 0,
      opacity: 1,
      duration: GSAP_DURATION.fast,
      stagger: 0.025,
      ease: GSAP_EASE.powerOut,
      clearProps: 'transform',
    },
  );
}

export function animateSummaryCounters(container: HTMLElement | null): void {
  if (!container || prefersReducedMotion()) return;
  const counters = container.querySelectorAll<HTMLElement>('[data-count-target]');

  counters.forEach((el) => {
    const rawTarget = el.dataset['countTarget'];
    const rawDecimals = el.dataset['countDecimals'];
    if (!rawTarget) return;
    const target = Number(rawTarget);
    const decimals = rawDecimals ? Number(rawDecimals) : 0;
    if (!Number.isFinite(target)) return;

    const proxy = { value: 0 };
    gsap.to(proxy, {
      value: target,
      duration: GSAP_DURATION.slow,
      ease: GSAP_EASE.expoOut,
      onUpdate: () => {
        el.textContent = decimals > 0 ? proxy.value.toFixed(decimals) : String(Math.round(proxy.value));
      },
    });
  });

  const bars = container.querySelectorAll<HTMLElement>('[data-progress-width]');
  bars.forEach((bar) => {
    const width = bar.dataset['progressWidth'] ?? '0%';
    gsap.fromTo(
      bar,
      { width: '0%' },
      {
        width,
        duration: 0.72,
        ease: GSAP_EASE.expoOut,
      },
    );
  });
}

export function animateProgressRing(
  circle: SVGCircleElement | null,
  circumference: number,
  ratio: number,
): void {
  if (!circle) return;
  const clamped = Math.max(0, Math.min(1, ratio));
  const offset = circumference * (1 - clamped);
  if (prefersReducedMotion()) {
    gsap.set(circle, { strokeDashoffset: offset });
    return;
  }
  gsap.to(circle, {
    strokeDashoffset: offset,
    duration: GSAP_DURATION.slow,
    ease: GSAP_EASE.expoOut,
  });
}
