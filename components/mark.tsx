export function SokoMark({ className = "mark" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" role="img" aria-label="Soko">
      <rect width="32" height="32" rx="9" fill="#0E1F1A" />
      <path d="M6.5 14.5 16 7.5l9.5 7" fill="none" stroke="#F3FAF5" strokeWidth="1.75" strokeLinejoin="round" />
      <path d="M9 14.5V23h14v-8.5" fill="none" stroke="#F3FAF5" strokeWidth="1.75" />
      <circle cx="16" cy="7.2" r="1.7" fill="#D3F36B" />
    </svg>
  );
}

export function MarketStill() {
  return (
    <svg viewBox="0 0 640 760" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="640" height="760" fill="#12261f" />
      <path d="M40 210 320 70l280 140v36H40z" fill="#D3F36B" />
      <path d="M40 246h560v18H40z" fill="#0E1F1A" />
      <rect x="90" y="264" width="16" height="360" fill="#F3FAF5" />
      <rect x="534" y="264" width="16" height="360" fill="#F3FAF5" />
      <rect x="70" y="560" width="500" height="18" rx="4" fill="#1A3A2E" />
      <rect x="120" y="390" width="110" height="170" rx="16" fill="#F0C419" />
      <rect x="265" y="340" width="110" height="220" rx="16" fill="#D3F36B" />
      <rect x="410" y="420" width="110" height="140" rx="16" fill="#F3FAF5" />
      <rect x="148" y="430" width="54" height="8" rx="4" fill="#8A6A00" />
      <rect x="293" y="380" width="54" height="8" rx="4" fill="#0E1F1A" />
      <rect x="438" y="460" width="54" height="8" rx="4" fill="#5A6B7D" />
    </svg>
  );
}

export function FloorScene() {
  return (
    <svg className="floor-scene" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="1440" height="900" fill="#173028" />
      <rect x="0" y="620" width="1440" height="280" fill="#0A1712" />
      <g fill="none" stroke="#F3FAF5" strokeWidth="3" opacity="0.85">
        <path d="M860 430 1040 250h260L1480 430" />
        <path d="M980 430V760M1380 430V760" />
      </g>
      <g>
        <rect x="1040" y="500" width="78" height="120" rx="8" fill="#F0C419" />
        <rect x="1134" y="470" width="78" height="150" rx="8" fill="#D3F36B" />
        <rect x="1228" y="520" width="78" height="100" rx="8" fill="#F3FAF5" />
      </g>
      <g fill="#D3F36B" opacity="0.9">
        <circle cx="250" cy="250" r="6" />
        <circle cx="1100" cy="180" r="5" />
        <circle cx="1320" cy="260" r="4" />
      </g>
    </svg>
  );
}
