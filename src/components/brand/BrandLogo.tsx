interface BrandLogoProps {
  readonly size?: number;
  readonly className?: string;
}

export function BrandLogo({
  size = 52,
  className = '',
}: BrandLogoProps): React.JSX.Element {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 192 192"
      fill="none"
      width={size}
      height={size}
      className={className}
      aria-hidden="true"
    >
      <rect width="192" height="192" rx="46" fill="#0F172A" />
      <path
        d="M36 116C60 54 114 48 156 108"
        stroke="#F97316"
        strokeWidth="14"
        strokeLinecap="round"
      />
      <path
        d="M36 136C62 118 86 150 112 134C130 123 144 128 156 136"
        stroke="#14B8A6"
        strokeWidth="11"
        strokeLinecap="round"
      />
      <circle cx="132" cy="58" r="11" fill="#FDE68A" />
    </svg>
  );
}
