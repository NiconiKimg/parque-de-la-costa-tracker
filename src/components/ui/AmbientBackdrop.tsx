import { useEffect, useRef } from 'react';
import { animateAmbientBackdrop, gsap } from '../../animations';

interface AmbientBackdropProps {
  readonly tone?: 'teal' | 'rose' | 'slate';
}

export function AmbientBackdrop({
  tone = 'teal',
}: AmbientBackdropProps): React.JSX.Element {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      animateAmbientBackdrop(containerRef.current);
    });
    return () => {
      ctx.revert();
    };
  }, []);

  const primaryOrb =
    tone === 'rose'
      ? 'bg-rose-300/32'
      : tone === 'slate'
        ? 'bg-sky-300/28'
        : 'bg-teal-300/32';
  const secondaryOrb =
    tone === 'rose'
      ? 'bg-orange-200/34'
      : tone === 'slate'
        ? 'bg-teal-200/26'
        : 'bg-orange-300/28';

  return (
    <div
      ref={containerRef}
      className="pointer-events-none fixed inset-0 overflow-hidden"
      aria-hidden="true"
    >
      <div
        data-ambient-orb
        className={`absolute -top-24 -right-24 h-72 w-72 rounded-full blur-3xl ${primaryOrb}`}
      />
      <div
        data-ambient-orb
        className={`absolute -bottom-28 -left-24 h-80 w-80 rounded-full blur-3xl ${secondaryOrb}`}
      />
      <svg
        viewBox="0 0 240 240"
        fill="none"
        className="absolute -right-20 bottom-20 h-60 w-60 opacity-[0.07]"
      >
        <g data-ambient-ring>
          <circle cx="120" cy="120" r="88" stroke="#0F172A" strokeWidth="2" strokeDasharray="8 12" />
          <circle cx="120" cy="120" r="64" stroke="#0EA5A4" strokeWidth="1.5" />
        </g>
      </svg>
    </div>
  );
}
