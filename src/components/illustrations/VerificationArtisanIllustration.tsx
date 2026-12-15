import type { SVGProps } from 'react'

interface IllustrationProps extends SVGProps<SVGSVGElement> {
  title?: string
}

export function VerificationArtisanIllustration({
  title = 'The 4-Point Human Inspection Workbench',
  className = 'w-full h-auto',
  ...props
}: IllustrationProps) {
  return (
    <svg
      viewBox="0 0 520 420"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={title}
      className={className}
      {...props}
    >
      <title>{title}</title>
      <defs>
        {/* Soft amber desk spotlight */}
        <radialGradient
          id="artisan-spotlight"
          cx="260"
          cy="210"
          r="220"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#C98A2E" stopOpacity="0.16" />
          <stop offset="60%" stopColor="#C98A2E" stopOpacity="0.05" />
          <stop offset="100%" stopColor="#C98A2E" stopOpacity="0" />
        </radialGradient>

        {/* Paper texture dot pattern */}
        <pattern
          id="artisan-dots"
          width="18"
          height="18"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="2" cy="2" r="0.75" fill="#1C1A17" fillOpacity="0.08" />
        </pattern>
      </defs>

      {/* Workbench Card Base */}
      <rect
        x="16"
        y="16"
        width="488"
        height="388"
        rx="16"
        fill="#FDFBF6"
        stroke="#1C1A17"
        strokeWidth="1"
        strokeOpacity="0.1"
      />
      <rect
        x="16"
        y="16"
        width="488"
        height="388"
        rx="16"
        fill="url(#artisan-dots)"
      />
      <circle cx="260" cy="210" r="190" fill="url(#artisan-spotlight)" />

      {/* Isometric/Drafting Table Guidelines */}
      <line x1="36" y1="120" x2="484" y2="120" stroke="#1C1A17" strokeWidth="0.5" strokeOpacity="0.1" strokeDasharray="4 4" />
      <line x1="36" y1="280" x2="484" y2="280" stroke="#1C1A17" strokeWidth="0.5" strokeOpacity="0.1" strokeDasharray="4 4" />
      <line x1="260" y1="36" x2="260" y2="384" stroke="#1C1A17" strokeWidth="0.5" strokeOpacity="0.1" strokeDasharray="4 4" />

      {/* ========================================================
          ITEM 1: Top-Left: Company Registration Deed & Wax Seal
         ======================================================== */}
      <g transform="translate(48, 48)">
        {/* Deed parchment shadow */}
        <rect x="4" y="4" width="180" height="130" rx="4" fill="#1C1A17" fillOpacity="0.04" />
        {/* Parchment body */}
        <rect
          x="0"
          y="0"
          width="180"
          height="130"
          rx="4"
          fill="#F6F1E7"
          stroke="#1C1A17"
          strokeWidth="1.5"
        />
        {/* Certificate Border Header */}
        <line x1="16" y1="20" x2="164" y2="20" stroke="#1C1A17" strokeWidth="1" strokeOpacity="0.3" />
        <rect x="20" y="28" width="80" height="6" rx="2" fill="#1C1A17" fillOpacity="0.75" />
        <line x1="20" y1="44" x2="150" y2="44" stroke="#1C1A17" strokeWidth="1" strokeOpacity="0.25" />
        <line x1="20" y1="56" x2="160" y2="56" stroke="#1C1A17" strokeWidth="1" strokeOpacity="0.25" />
        <line x1="20" y1="68" x2="135" y2="68" stroke="#1C1A17" strokeWidth="1" strokeOpacity="0.25" />
        <line x1="20" y1="80" x2="110" y2="80" stroke="#1C1A17" strokeWidth="1" strokeOpacity="0.25" />

        {/* Botanical Wax Seal (Forest Green #234E3A) */}
        <circle cx="140" cy="95" r="22" fill="#234E3A" />
        <circle cx="140" cy="95" r="18" fill="none" stroke="#FDFBF6" strokeWidth="1" strokeOpacity="0.6" strokeDasharray="2 2" />
        {/* Laurel / Botanical sprig */}
        <path
          d="M 140 105 C 134 100 134 90 140 85 C 146 90 146 100 140 105 Z"
          fill="#FDFBF6"
        />
        <path d="M 134 94 C 130 92 131 88 135 89" stroke="#FDFBF6" strokeWidth="1" fill="none" />
        <path d="M 146 94 C 150 92 149 88 145 89" stroke="#FDFBF6" strokeWidth="1" fill="none" />

        <text x="20" y="112" fill="#234E3A" fontSize="10" fontFamily="monospace" fontWeight="bold">
          01 · VERIFIED ENTITY
        </text>
      </g>

      {/* ========================================================
          ITEM 2: Top-Right: Brass Divider Compass & Team Blueprint
         ======================================================== */}
      <g transform="translate(288, 48)">
        {/* Blueprint Sheet */}
        <rect x="4" y="4" width="180" height="130" rx="4" fill="#1C1A17" fillOpacity="0.04" />
        <rect
          x="0"
          y="0"
          width="180"
          height="130"
          rx="4"
          fill="#F6F1E7"
          stroke="#1C1A17"
          strokeWidth="1.5"
        />
        {/* Blueprint Grid / System Architecture */}
        <circle cx="90" cy="50" r="16" fill="none" stroke="#C98A2E" strokeWidth="1.5" />
        <circle cx="90" cy="50" r="3" fill="#C98A2E" />
        <circle cx="50" cy="80" r="12" fill="none" stroke="#1C1A17" strokeWidth="1.25" strokeOpacity="0.5" />
        <circle cx="130" cy="80" r="12" fill="none" stroke="#1C1A17" strokeWidth="1.25" strokeOpacity="0.5" />
        <line x1="80" y1="60" x2="58" y2="72" stroke="#1C1A17" strokeWidth="1" strokeOpacity="0.4" />
        <line x1="100" y1="60" x2="122" y2="72" stroke="#1C1A17" strokeWidth="1" strokeOpacity="0.4" />

        {/* Brass Drafting Divider / Compass */}
        <g transform="translate(110, 15) rotate(18)">
          <path d="M 15 5 L 6 70" stroke="#C98A2E" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M 15 5 L 28 70" stroke="#C98A2E" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="15" cy="5" r="4.5" fill="#8A641F" stroke="#C98A2E" strokeWidth="1.5" />
          <path d="M 8 45 Q 15 48 24 45" stroke="#C98A2E" strokeWidth="1.5" fill="none" />
          <circle cx="15" cy="46.5" r="2" fill="#8A641F" />
        </g>

        <text x="20" y="112" fill="#8A641F" fontSize="10" fontFamily="monospace" fontWeight="bold">
          02 · ACTIVE BUDGET & ROLE
        </text>
      </g>

      {/* ========================================================
          ITEM 3: Bottom-Left: Reference Journal & Fountain Pen
         ======================================================== */}
      <g transform="translate(48, 220)">
        {/* Open Journal */}
        <rect x="4" y="4" width="180" height="140" rx="4" fill="#1C1A17" fillOpacity="0.04" />
        <rect
          x="0"
          y="0"
          width="180"
          height="140"
          rx="4"
          fill="#F6F1E7"
          stroke="#1C1A17"
          strokeWidth="1.5"
        />
        {/* Spine line */}
        <line x1="90" y1="0" x2="90" y2="140" stroke="#1C1A17" strokeWidth="1.5" strokeOpacity="0.25" />

        {/* Left page text lines */}
        <rect x="16" y="20" width="55" height="5" rx="1.5" fill="#1C1A17" fillOpacity="0.7" />
        <line x1="16" y1="36" x2="78" y2="36" stroke="#1C1A17" strokeWidth="1" strokeOpacity="0.25" />
        <line x1="16" y1="48" x2="74" y2="48" stroke="#1C1A17" strokeWidth="1" strokeOpacity="0.25" />
        <line x1="16" y1="60" x2="78" y2="60" stroke="#1C1A17" strokeWidth="1" strokeOpacity="0.25" />
        <line x1="16" y1="72" x2="65" y2="72" stroke="#1C1A17" strokeWidth="1" strokeOpacity="0.25" />

        {/* Right page notes & references checked */}
        <rect x="105" y="20" width="58" height="5" rx="1.5" fill="#1C1A17" fillOpacity="0.7" />
        <circle cx="112" cy="40" r="4" fill="#234E3A" />
        <path d="M 110 40 L 112 42 L 115 38" stroke="#FDFBF6" strokeWidth="1.2" strokeLinecap="round" />
        <line x1="122" y1="40" x2="165" y2="40" stroke="#1C1A17" strokeWidth="1" strokeOpacity="0.3" />

        <circle cx="112" cy="56" r="4" fill="#234E3A" />
        <path d="M 110 56 L 112 58 L 115 54" stroke="#FDFBF6" strokeWidth="1.2" strokeLinecap="round" />
        <line x1="122" y1="56" x2="165" y2="56" stroke="#1C1A17" strokeWidth="1" strokeOpacity="0.3" />

        {/* Fountain Pen laying across notebook */}
        <g transform="translate(130, 75) rotate(-28)">
          <rect x="0" y="0" width="60" height="7" rx="2" fill="#1C1A17" />
          <polygon points="60,0 72,3.5 60,7" fill="#C98A2E" />
          <line x1="68" y1="3.5" x2="74" y2="3.5" stroke="#1C1A17" strokeWidth="0.8" />
          <circle cx="66" cy="3.5" r="0.75" fill="#1C1A17" />
          <rect x="10" y="1" width="6" height="5" rx="1" fill="#C98A2E" />
        </g>

        <text x="20" y="122" fill="#1C1A17" fontSize="10" fontFamily="monospace" fontWeight="bold">
          03 · PEER REFERENCES
        </text>
      </g>

      {/* ========================================================
          ITEM 4: Bottom-Right: Calendar & 1-on-1 Interview Call
         ======================================================== */}
      <g transform="translate(288, 220)">
        {/* Calendar Pad */}
        <rect x="4" y="4" width="180" height="140" rx="4" fill="#1C1A17" fillOpacity="0.04" />
        <rect
          x="0"
          y="0"
          width="180"
          height="140"
          rx="4"
          fill="#F6F1E7"
          stroke="#1C1A17"
          strokeWidth="1.5"
        />
        {/* Calendar Top Binder Loops */}
        <rect x="0" y="0" width="180" height="24" rx="4" fill="#1C1A17" />
        <circle cx="30" cy="8" r="3" fill="#C98A2E" />
        <circle cx="60" cy="8" r="3" fill="#C98A2E" />
        <circle cx="90" cy="8" r="3" fill="#C98A2E" />
        <circle cx="120" cy="8" r="3" fill="#C98A2E" />
        <circle cx="150" cy="8" r="3" fill="#C98A2E" />

        {/* Calendar Month & Grid */}
        <rect x="18" y="34" width="42" height="5" rx="1.5" fill="#1C1A17" fillOpacity="0.6" />

        {/* 1-on-1 Call Scheduled Highlight Card */}
        <rect
          x="18"
          y="48"
          width="144"
          height="52"
          rx="6"
          fill="#234E3A"
          fillOpacity="0.08"
          stroke="#234E3A"
          strokeWidth="1.25"
        />
        {/* Video / Call icon */}
        <circle cx="38" cy="74" r="12" fill="#234E3A" />
        <path
          d="M 33 74 L 37 77 L 43 70"
          stroke="#FDFBF6"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <text x="58" y="68" fill="#1C1A17" fontSize="11" fontWeight="600" fontFamily="sans-serif">
          Human Verification Call
        </text>
        <text x="58" y="82" fill="#234E3A" fontSize="9" fontFamily="monospace" fontWeight="500">
          CONFIRMED · 30 MIN
        </text>

        <text x="20" y="122" fill="#234E3A" fontSize="10" fontFamily="monospace" fontWeight="bold">
          04 · 1-ON-1 INTERVIEW
        </text>
      </g>
    </svg>
  )
}
