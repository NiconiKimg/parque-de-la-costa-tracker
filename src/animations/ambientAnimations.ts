import { gsap, prefersReducedMotion } from './gsapConfig';

export function animateAmbientBackdrop(container: HTMLElement | null): void {
  if (!container || prefersReducedMotion()) return;
  const orbs = container.querySelectorAll<HTMLElement>('[data-ambient-orb]');
  orbs.forEach((orb, index) => {
    const xDrift = index % 2 === 0 ? 22 : -26;
    const yDrift = index % 2 === 0 ? -18 : 22;
    gsap.to(orb, {
      x: xDrift,
      y: yDrift,
      scale: index === 0 ? 1.12 : 0.92,
      duration: 7.5 + index * 1.8,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
    });
  });

  const rings = container.querySelectorAll<SVGElement>('[data-ambient-ring]');
  rings.forEach((ring, index) => {
    gsap.to(ring, {
      rotation: index % 2 === 0 ? 360 : -360,
      transformOrigin: '50% 50%',
      duration: 54 + index * 16,
      repeat: -1,
      ease: 'none',
    });
  });
}

export function animateDockPulse(element: HTMLElement | null): void {
  if (!element || prefersReducedMotion()) return;
  gsap.fromTo(
    element,
    { scale: 0.9 },
    {
      scale: 1,
      duration: 0.28,
      ease: 'back.out(2)',
      clearProps: 'transform',
    },
  );
}
