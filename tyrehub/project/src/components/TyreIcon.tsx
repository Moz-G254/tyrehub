interface TyreIconProps {
  className?: string;
  size?: number;
  spin?: boolean;
}

export function TyreIcon({ className = '', size = 160, spin = false }: TyreIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 200 200"
      className={`${className} ${spin ? 'animate-spin-slow' : ''}`}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="tyre-rubber" cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#373e47" />
          <stop offset="70%" stopColor="#1c2026" />
          <stop offset="100%" stopColor="#0f1216" />
        </radialGradient>
        <radialGradient id="tyre-rim" cx="50%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#6b747f" />
          <stop offset="60%" stopColor="#4a525d" />
          <stop offset="100%" stopColor="#2a3038" />
        </radialGradient>
      </defs>
      {/* Outer rubber */}
      <circle cx="100" cy="100" r="96" fill="url(#tyre-rubber)" />
      <circle cx="100" cy="100" r="96" fill="none" stroke="#08090b" strokeWidth="2" />
      {/* Tread blocks */}
      {Array.from({ length: 36 }).map((_, i) => {
        const angle = (i * 360) / 36;
        return (
          <rect
            key={i}
            x="97"
            y="6"
            width="6"
            height="14"
            rx="1.5"
            fill="#08090b"
            transform={`rotate(${angle} 100 100)`}
          />
        );
      })}
      {/* Sidewall ring */}
      <circle cx="100" cy="100" r="62" fill="none" stroke="#2a3038" strokeWidth="3" />
      <circle cx="100" cy="100" r="58" fill="none" stroke="#4a525d" strokeWidth="1.5" />
      {/* Rim */}
      <circle cx="100" cy="100" r="54" fill="url(#tyre-rim)" />
      {/* Spokes */}
      {Array.from({ length: 5 }).map((_, i) => {
        const angle = (i * 360) / 5;
        return (
          <path
            key={i}
            d="M100 100 L94 50 Q100 46 106 50 Z"
            fill="#1c2026"
            opacity="0.85"
            transform={`rotate(${angle} 100 100)`}
          />
        );
      })}
      {/* Hub */}
      <circle cx="100" cy="100" r="14" fill="#0f1216" />
      <circle cx="100" cy="100" r="14" fill="none" stroke="#f53434" strokeWidth="3" />
      <circle cx="100" cy="100" r="5" fill="#f53434" />
    </svg>
  );
}
