const DEFAULT_RIDE_SVG = `
<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
  <circle cx="24" cy="24" r="18" fill="#E2E8F0" />
  <circle cx="24" cy="24" r="10" stroke="#475569" stroke-width="3" />
</svg>
`;

export const RIDE_SVG_ICONS: Readonly<Record<string, string>> = {
  'el-desafio': `
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="48" height="48" rx="24" fill="#FEF2F2" />
      <path d="M9 36V22M17 36V13M24 36V20M31 36V12M39 36V24" stroke="#94A3B8" stroke-width="1.8" stroke-linecap="round" />
      <circle cx="17" cy="21" r="8.5" stroke="#DC2626" stroke-width="3.6" />
      <circle cx="31" cy="19.5" r="7.5" stroke="#EF4444" stroke-width="3.4" />
      <path d="M5 33c4 0 6-6 9-12M37 22c3 5 4 11 7 11" stroke="#F59E0B" stroke-width="3.4" stroke-linecap="round" />
      <rect x="20" y="13" width="6" height="3.5" rx="1.5" transform="rotate(-18 23 14.7)" fill="#FACC15" stroke="#991B1B" stroke-width="1.2" />
      <path d="M6 36h36" stroke="#334155" stroke-width="2.4" stroke-linecap="round" />
    </svg>`,

  boomerang: `
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="48" height="48" rx="24" fill="#ECFEFF" />
      <path d="M12 36V16M36 36V16M24 36V19" stroke="#64748B" stroke-width="2" stroke-linecap="round" />
      <path d="M7 13L15 32h18l8-19" stroke="#0284C7" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" />
      <circle cx="24" cy="21" r="7.5" stroke="#0D9488" stroke-width="3.5" />
      <path d="M17.5 14.5l4-2.5M30.5 14.5l-4-2.5" stroke="#FACC15" stroke-width="2.6" stroke-linecap="round" />
      <rect x="20.5" y="29" width="7" height="4" rx="1.5" fill="#F97316" stroke="#0F172A" stroke-width="1" />
      <path d="M6 36h36" stroke="#334155" stroke-width="2.4" stroke-linecap="round" />
    </svg>`,

  torbellino: `
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="48" height="48" rx="24" fill="#FFF7ED" />
      <path d="M11 36V18M24 36V10M37 36V20" stroke="#94A3B8" stroke-width="1.9" stroke-linecap="round" />
      <path d="M8 28c0-9 7-17 16-17s16 7 16 14c0 6-6 9-14 8s-12-7-10-12c1.8-4.5 7-6 12-4s6.5 6.5 4 9.5" stroke="#EA580C" stroke-width="3.4" stroke-linecap="round" />
      <circle cx="24" cy="22" r="4" fill="#FACC15" stroke="#9A3412" stroke-width="1.8" />
      <path d="M10 36h28" stroke="#334155" stroke-width="2.4" stroke-linecap="round" />
    </svg>`,

  'saltos-del-delta': `
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="48" height="48" rx="24" fill="#EFF6FF" />
      <path d="M7 14h10l12 19H7V14z" fill="#78350F" opacity="0.22" />
      <path d="M6 15h11l13 18h10" stroke="#0284C7" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round" />
      <path d="M19 19l5 6-3.5 3-5-6L19 19z" fill="#92400E" stroke="#451A03" stroke-width="1.4" />
      <path d="M29 27c1-3.5 3-5.5 5.5-5.5-1 2.2-1 4 0 5.5" fill="#38BDF8" />
      <path d="M35 28c1.5-2.5 3-4 5-4-.5 2-1 3.5-1 4.5" fill="#BAE6FD" />
      <path d="M5 35c3-2.5 6-2.5 9 0s6 2.5 9 0 6-2.5 9 0 6 2.5 11 0" stroke="#0EA5E9" stroke-width="3" stroke-linecap="round" />
    </svg>`,

  'el-vigia': `
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="48" height="48" rx="24" fill="#F0F9FF" />
      <path d="M24 7l-9 9h18L24 7z" fill="#DC2626" stroke="#7F1D1D" stroke-width="1.6" stroke-linejoin="round" />
      <rect x="17" y="16" width="14" height="5" rx="1.5" fill="#F8FAFC" stroke="#334155" stroke-width="1.6" />
      <path d="M19 21l-3 16M29 21l3 16" stroke="#0284C7" stroke-width="3" stroke-linecap="round" />
      <path d="M17.5 27h13M16.5 32h15" stroke="#38BDF8" stroke-width="2" />
      <path d="M8 28c3-7 9-10 16-3s11 10 16 11" stroke="#F59E0B" stroke-width="3" stroke-linecap="round" />
      <path d="M11 37h26" stroke="#334155" stroke-width="2.4" stroke-linecap="round" />
    </svg>`,

  desorbitados: `
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="48" height="48" rx="24" fill="#F5F3FF" />
      <path d="M16 37l8-15 8 15" stroke="#475569" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
      <ellipse cx="24" cy="21" rx="15" ry="6.5" transform="rotate(-24 24 21)" stroke="#7C3AED" stroke-width="3" />
      <ellipse cx="24" cy="21" rx="15" ry="6.5" transform="rotate(24 24 21)" stroke="#06B6D4" stroke-width="3" />
      <circle cx="24" cy="21" r="6" fill="#6366F1" stroke="#FFFFFF" stroke-width="1.8" />
      <circle cx="37" cy="15" r="2.8" fill="#FACC15" />
      <circle cx="11" cy="27" r="2.4" fill="#F43F5E" />
    </svg>`,

  'capitan-pirana': `
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="48" height="48" rx="24" fill="#FEF3C7" />
      <path d="M12 37l12-26 12 26" stroke="#78350F" stroke-width="2.5" stroke-linecap="round" />
      <path d="M24 11v13" stroke="#451A03" stroke-width="2.6" stroke-linecap="round" />
      <path d="M24 12l10 6-10 3V12z" fill="#DC2626" />
      <path d="M10 23c5 4 23 4 28 0l-4 10H14l-4-10z" fill="#92400E" stroke="#451A03" stroke-width="1.8" stroke-linejoin="round" />
      <path d="M15 28h18" stroke="#FBBF24" stroke-width="2" stroke-dasharray="3 3" />
      <path d="M7 36c3-2 6 2 9 0s6 2 9 0 6 2 9 0 5 2 7 0" stroke="#0EA5E9" stroke-width="2.8" stroke-linecap="round" />
    </svg>`,

  pendulum: `
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="48" height="48" rx="24" fill="#FEE2E2" />
      <path d="M10 37l14-27 14 27" stroke="#1E293B" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" />
      <circle cx="24" cy="10" r="3.4" fill="#DC2626" />
      <path d="M24 10l9 18" stroke="#EF4444" stroke-width="3.2" stroke-linecap="round" />
      <ellipse cx="33" cy="28" rx="7" ry="4" transform="rotate(-24 33 28)" fill="#F97316" stroke="#7C2D12" stroke-width="1.6" />
      <path d="M11 29c4 5 11 7 18 5" stroke="#94A3B8" stroke-width="2" stroke-dasharray="3 3" stroke-linecap="round" />
    </svg>`,

  'el-infierno': `
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="48" height="48" rx="24" fill="#1E1B2E" />
      <path d="M24 6c3 7 11 10 11 20a11 11 0 1 1-22 0c0-4.5 2-8.5 5-11.5 0 4 2 6.5 4 7-1.2-5-.6-10.5 2-15.5z" fill="#EA580C" />
      <path d="M24 15c1.8 4.5 6.5 6.5 6.5 12.5a6.5 6.5 0 1 1-13 0c0-3 1.4-5.5 3.4-7.5 0 2.5 1.1 3.8 2.1 4-.6-3-.2-6 1-9z" fill="#FACC15" />
      <circle cx="21" cy="28" r="1.8" fill="#1E1B2E" />
      <circle cx="27" cy="28" r="1.8" fill="#1E1B2E" />
      <path d="M19.5 33c1.5 1.8 7.5 1.8 9 0" stroke="#1E1B2E" stroke-width="2" stroke-linecap="round" />
    </svg>`,

  'vuelta-al-mundo': `
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="48" height="48" rx="24" fill="#E0F2FE" />
      <path d="M14 40l10-18 10 18M11 40h26" stroke="#334155" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
      <circle cx="24" cy="21" r="13.5" stroke="#0284C7" stroke-width="2.6" fill="#FFFFFF" fill-opacity="0.55" />
      <path d="M24 7.5v27M10.5 21h27M14.5 11.5l19 19M33.5 11.5l-19 19" stroke="#64748B" stroke-width="1.5" />
      <circle cx="24" cy="7.5" r="3" fill="#EF4444" />
      <circle cx="37.5" cy="21" r="3" fill="#F59E0B" />
      <circle cx="24" cy="34.5" r="3" fill="#10B981" />
      <circle cx="10.5" cy="21" r="3" fill="#8B5CF6" />
      <circle cx="33.5" cy="11.5" r="2.6" fill="#EC4899" />
      <circle cx="14.5" cy="11.5" r="2.6" fill="#06B6D4" />
      <circle cx="24" cy="21" r="3.4" fill="#0F172A" />
    </svg>`,

  samba: `
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="48" height="48" rx="24" fill="#FCE7F3" />
      <path d="M14 36l4-8M34 36l-4-8M11 36h26" stroke="#334155" stroke-width="2.6" stroke-linecap="round" />
      <g transform="rotate(-12 24 23)">
        <ellipse cx="24" cy="24" rx="16" ry="7.5" fill="#EC4899" stroke="#831843" stroke-width="2" />
        <ellipse cx="24" cy="23" rx="12" ry="4.5" fill="#FDE047" />
        <ellipse cx="24" cy="22.5" rx="6.5" ry="2.5" fill="#0EA5E9" />
        <circle cx="12" cy="24" r="1.6" fill="#FFFFFF" />
        <circle cx="36" cy="24" r="1.6" fill="#FFFFFF" />
      </g>
    </svg>`,

  'autos-chocadores': `
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="48" height="48" rx="24" fill="#FEE2E2" />
      <path d="M35 23V8" stroke="#475569" stroke-width="2" stroke-linecap="round" />
      <path d="M33 8l2 2 2-2" stroke="#FACC15" stroke-width="2" stroke-linecap="round" />
      <path d="M10 27c0-7 5.5-11 14-11h6c5 0 8 4 8 11H10z" fill="#EF4444" stroke="#7F1D1D" stroke-width="1.8" />
      <path d="M17 16l3-6h8l2 6" fill="#93C5FD" stroke="#1E3A8A" stroke-width="1.4" />
      <rect x="7" y="27" width="34" height="7" rx="3.5" fill="#1E293B" />
      <circle cx="15" cy="34" r="3" fill="#475569" />
      <circle cx="33" cy="34" r="3" fill="#475569" />
      <circle cx="13" cy="23" r="2.2" fill="#FDE047" />
    </svg>`,

  'sillas-voladoras': `
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="48" height="48" rx="24" fill="#FEF9C3" />
      <rect x="21.5" y="16" width="5" height="22" rx="1.5" fill="#EAB308" stroke="#854D0E" stroke-width="1.4" />
      <path d="M15 38h18" stroke="#334155" stroke-width="3" stroke-linecap="round" />
      <path d="M7 18L24 8l17 10H7z" fill="#EF4444" stroke="#991B1B" stroke-width="1.8" stroke-linejoin="round" />
      <path d="M14 18l10-10 10 10H14z" fill="#FFFFFF" />
      <path d="M10 18l-3 10M15 18l-1 11M33 18l1 11M38 18l3 10" stroke="#475569" stroke-width="1.5" />
      <rect x="4.5" y="27.5" width="4.5" height="3" rx="1" fill="#0EA5E9" />
      <rect x="11.5" y="28.5" width="4.5" height="3" rx="1" fill="#F97316" />
      <rect x="32" y="28.5" width="4.5" height="3" rx="1" fill="#10B981" />
      <rect x="39" y="27.5" width="4.5" height="3" rx="1" fill="#8B5CF6" />
    </svg>`,

  pulpo: `
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="48" height="48" rx="24" fill="#F3E8FF" />
      <path d="M17 24c-5 2-9 5-10 10" stroke="#7E22CE" stroke-width="4" stroke-linecap="round" />
      <path d="M21 26c-2 4-4 7-5 11" stroke="#9333EA" stroke-width="4" stroke-linecap="round" />
      <path d="M27 26c2 4 4 7 5 11" stroke="#9333EA" stroke-width="4" stroke-linecap="round" />
      <path d="M31 24c5 2 9 5 10 10" stroke="#7E22CE" stroke-width="4" stroke-linecap="round" />
      <circle cx="7" cy="34" r="3.4" fill="#FACC15" stroke="#854D0E" stroke-width="1.2" />
      <circle cx="41" cy="34" r="3.4" fill="#FACC15" stroke="#854D0E" stroke-width="1.2" />
      <circle cx="16" cy="37" r="3" fill="#FB923C" stroke="#7C2D12" stroke-width="1.2" />
      <circle cx="32" cy="37" r="3" fill="#FB923C" stroke="#7C2D12" stroke-width="1.2" />
      <path d="M15 20a9 9 0 1 1 18 0c0 3.5-2.5 6-9 6s-9-2.5-9-6z" fill="#A855F7" stroke="#581C87" stroke-width="1.8" />
      <circle cx="20.5" cy="19.5" r="2" fill="#FFFFFF" />
      <circle cx="27.5" cy="19.5" r="2" fill="#FFFFFF" />
      <circle cx="20.5" cy="19.5" r="1" fill="#0F172A" />
      <circle cx="27.5" cy="19.5" r="1" fill="#0F172A" />
    </svg>`,

  'baile-de-las-tazas': `
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="48" height="48" rx="24" fill="#CCFBF1" />
      <ellipse cx="24" cy="35" rx="15" ry="4.5" fill="#F59E0B" stroke="#92400E" stroke-width="1.6" />
      <path d="M33 21h4a4 4 0 0 1 0 8h-4.5" stroke="#DB2777" stroke-width="3.4" stroke-linecap="round" />
      <path d="M11 19h23v6c0 5.5-5 10-11.5 10S11 30.5 11 25v-6z" fill="#14B8A6" stroke="#115E59" stroke-width="1.8" />
      <path d="M11 24h23" stroke="#FDE047" stroke-width="2.4" />
      <ellipse cx="22.5" cy="19" rx="11.5" ry="2.8" fill="#5EEAD4" stroke="#115E59" stroke-width="1.5" />
      <path d="M18 13c0-2 1.5-3 1.5-4.5M25 13c0-2 1.5-3 1.5-4.5" stroke="#0F766E" stroke-width="2" stroke-linecap="round" opacity="0.65" />
    </svg>`,

  'orcas-voladoras': `
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="48" height="48" rx="24" fill="#E0F2FE" />
      <path d="M22 17l3.5-8 3 8.5" fill="#0F172A" />
      <path d="M9 27c4-8 12-12 21-9 4 1.2 7 4 9 7-4 2-8 2.5-12 2-5-.6-9 2.5-11 5.5-3-1.5-5.5-3.2-7-5.5z" fill="#0F172A" />
      <path d="M16 27c4-1.5 8-1.5 12-.5 3 .8 5.5.2 7.5-.8-2 2.5-6 3.5-10 3-3.5-.4-6.5.2-9.5-1.7z" fill="#FFFFFF" />
      <ellipse cx="30" cy="21" rx="2.6" ry="1.3" transform="rotate(-12 30 21)" fill="#FFFFFF" />
      <path d="M6 36c3-2.5 6 2.5 9 0s6 2.5 9 0 6 2.5 9 0 6 2.5 9 0" stroke="#0284C7" stroke-width="3.2" stroke-linecap="round" />
    </svg>`,

  carrousel: `
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="48" height="48" rx="24" fill="#FFF1F2" />
      <path d="M24 6v4" stroke="#EAB308" stroke-width="3" stroke-linecap="round" />
      <path d="M7 20L24 9l17 11H7z" fill="#DC2626" stroke="#881337" stroke-width="1.8" stroke-linejoin="round" />
      <path d="M14 20l10-11 10 11H14z" fill="#FEF3C7" />
      <path d="M19 20l5-11 5 11H19z" fill="#DC2626" />
      <path d="M12 20v15M24 20v15M36 20v15" stroke="#EAB308" stroke-width="2.4" />
      <circle cx="18" cy="28" r="2.6" fill="#FFFFFF" stroke="#B45309" stroke-width="1.5" />
      <circle cx="30" cy="27" r="2.6" fill="#FFFFFF" stroke="#B45309" stroke-width="1.5" />
      <rect x="8" y="34" width="32" height="5" rx="2.5" fill="#1E293B" />
    </svg>`,

  'la-cueva-de-los-dinos': `
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="48" height="48" rx="24" fill="#ECFCCB" />
      <path d="M6 37c0-14 6-24 14-24s12 8 12 24H6z" fill="#78716C" />
      <path d="M11 37c0-10 4-17 9-17s8 7 8 17H11z" fill="#292524" />
      <path d="M17 37c2-5 5-8 8-12 2-3 4-9 9-9h4a3.5 3.5 0 0 1 3.5 3.5V22h-6l-1.5 5.5-5.5 2L26 37h-9z" fill="#16A34A" stroke="#14532D" stroke-width="1.6" stroke-linejoin="round" />
      <circle cx="36.5" cy="18.5" r="1.3" fill="#0F172A" />
      <path d="M29 19l-1-3M32 17l-1-2.5" stroke="#15803D" stroke-width="1.8" stroke-linecap="round" />
      <path d="M5 37h38" stroke="#4D7C0F" stroke-width="2.6" stroke-linecap="round" />
    </svg>`,

  'botes-del-pantano': `
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="48" height="48" rx="24" fill="#DCFCE7" />
      <circle cx="14" cy="21" r="6" fill="#334155" stroke="#0F172A" stroke-width="1.5" />
      <path d="M14 16v10M9 21h10" stroke="#94A3B8" stroke-width="2" />
      <path d="M9 25h30l-4 8H13l-4-8z" fill="#15803D" stroke="#14532D" stroke-width="1.8" stroke-linejoin="round" />
      <rect x="20" y="19" width="11" height="6" rx="1.5" fill="#FDE047" stroke="#713F12" stroke-width="1.2" />
      <path d="M5 36c3-2 6 2 9 0s6 2 9 0 6 2 9 0 6 2 11 0" stroke="#059669" stroke-width="3" stroke-linecap="round" />
    </svg>`,

  'botes-en-el-nilo': `
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="48" height="48" rx="24" fill="#CFFAFE" />
      <path d="M24 27V11" stroke="#78350F" stroke-width="2.6" stroke-linecap="round" />
      <path d="M24 12l11 10H24V12z" fill="#FDE68A" stroke="#92400E" stroke-width="1.6" stroke-linejoin="round" />
      <path d="M7 26c6 3 28 3 34 0l-5 8H12l-5-8z" fill="#B45309" stroke="#78350F" stroke-width="1.8" stroke-linejoin="round" />
      <path d="M5 37c3-2 6 2 9 0s6 2 9 0 6 2 9 0 6 2 11 0" stroke="#0891B2" stroke-width="3" stroke-linecap="round" />
    </svg>`,

  'la-maldicion-de-anubis': `
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="48" height="48" rx="24" fill="#FEF3C7" />
      <path d="M24 9L6 37h36L24 9z" fill="#D97706" stroke="#78350F" stroke-width="1.8" stroke-linejoin="round" />
      <path d="M24 9l18 28H24V9z" fill="#B45309" />
      <path d="M16 28c2.2-3.5 13.8-3.5 16 0-2.2 3.5-13.8 3.5-16 0z" fill="#FEF08A" stroke="#78350F" stroke-width="1.4" />
      <circle cx="24" cy="28" r="3" fill="#0F172A" />
      <circle cx="24.8" cy="27.2" r="1" fill="#FACC15" />
    </svg>`,

  'la-mansion-del-terror': `
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="48" height="48" rx="24" fill="#EDE9FE" />
      <circle cx="35" cy="12" r="4" fill="#FDE68A" />
      <path d="M11 37V21l13-11 13 11v16H11z" fill="#312E81" stroke="#1E1B4B" stroke-width="1.8" stroke-linejoin="round" />
      <path d="M14 19V11M34 19V11" stroke="#1E1B4B" stroke-width="3" stroke-linecap="round" />
      <rect x="16" y="22" width="4.5" height="5" rx="0.8" fill="#FACC15" />
      <rect x="27.5" y="22" width="4.5" height="5" rx="0.8" fill="#FACC15" />
      <path d="M21 37v-6a3 3 0 0 1 6 0v6h-6z" fill="#0F172A" />
      <path d="M7 37h34" stroke="#4C1D95" stroke-width="2.6" stroke-linecap="round" />
    </svg>`,

  'vuelo-todo-terreno': `
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="48" height="48" rx="24" fill="#DBEAFE" />
      <g transform="rotate(-14 24 24)">
        <path d="M8 24h28c3 0 5 1 5 2s-2 2-5 2H11l-3-4z" fill="#DC2626" stroke="#7F1D1D" stroke-width="1.5" />
        <path d="M18 24l6-10h5l-4 10H18z" fill="#FACC15" stroke="#854D0E" stroke-width="1.4" />
        <path d="M19 28l3 7h4l-2-7h-5z" fill="#FACC15" stroke="#854D0E" stroke-width="1.4" />
        <path d="M9 24l-2-6h4l3 6H9z" fill="#EF4444" stroke="#7F1D1D" stroke-width="1.4" />
        <path d="M41 21v10" stroke="#1E293B" stroke-width="2.4" stroke-linecap="round" />
        <circle cx="29" cy="24" r="1.5" fill="#93C5FD" />
      </g>
      <path d="M10 35h10M14 39h8" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" opacity="0.9" />
    </svg>`,
};

export function getRideSvg(rideId: string): string {
  return RIDE_SVG_ICONS[rideId] ?? DEFAULT_RIDE_SVG;
}
