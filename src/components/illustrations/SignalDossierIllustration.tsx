import type { SVGProps } from 'react'

interface IllustrationProps extends SVGProps<SVGSVGElement> {
  title?: string
}

export function SignalDossierIllustration({
  title = 'Signal Over Noise: The Three Curated Resumes',
  className = 'w-full h-auto',
  ...props
}: IllustrationProps) {
  return (
    <svg
      viewBox="0 0 560 400"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={title}
      className={className}
      {...props}
    >
      <title>{title}</title>
      <defs>
        {/* Soft amber desk lamp glow */}
        <radialGradient
          id="dossier-lamp-glow"
          cx="310"
          cy="180"
          r="230"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#C98A2E" stopOpacity="0.18" />
          <stop offset="65%" stopColor="#C98A2E" stopOpacity="0.04" />
          <stop offset="100%" stopColor="#C98A2E" stopOpacity="0" />
        </radialGradient>

        {/* Paper texture dot pattern */}
        <pattern
          id="dossier-grid"
          width="20"
          height="20"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M 20 0 L 0 0 0 20"
            fill="none"
            stroke="#1C1A17"
            strokeWidth="0.5"
            strokeOpacity="0.05"
          />
        </pattern>
      </defs>

      {/* Frame Container Card */}
      <rect
        x="16"
        y="16"
        width="528"
        height="368"
        rx="16"
        fill="#FDFBF6"
        stroke="#1C1A17"
        strokeWidth="1"
        strokeOpacity="0.1"
      />
      <rect
        x="16"
        y="16"
        width="528"
        height="368"
        rx="16"
        fill="url(#dossier-grid)"
      />
      <circle cx="310" cy="180" r="210" fill="url(#dossier-lamp-glow)" />

      {/* Background Noise: Faded Crumpled Resume Clouds Swept Away */}
      <g stroke="#6B655B" strokeWidth="1" strokeOpacity="0.25" fill="none">
        {/* Floating rejected generic bot resumes */}
        <g transform="translate(60, 48) rotate(-14)">
          <rect x="0" y="0" width="36" height="48" rx="2" strokeDasharray="3 3" />
          <line x1="6" y1="12" x2="28" y2="12" />
          <line x1="6" y1="20" x2="30" y2="20" />
          <line x1="6" y1="28" x2="22" y2="28" />
        </g>
        <g transform="translate(100, 32) rotate(8)">
          <rect x="0" y="0" width="32" height="44" rx="2" strokeDasharray="3 3" />
          <line x1="5" y1="10" x2="26" y2="10" />
          <line x1="5" y1="18" x2="24" y2="18" />
        </g>
        <g transform="translate(40, 110) rotate(-22)">
          <rect x="0" y="0" width="38" height="48" rx="2" strokeDasharray="3 3" />
        </g>
        <g transform="translate(85, 120) rotate(15)">
          <rect x="0" y="0" width="34" height="42" rx="2" strokeDasharray="3 3" />
        </g>
        {/* Stream of wind / noise clearing out */}
        <path d="M 40 85 C 90 70 120 100 160 80" strokeDasharray="4 4" stroke="#6B655B" strokeOpacity="0.2" />
        <path d="M 50 140 C 100 130 130 160 170 140" strokeDasharray="4 4" stroke="#6B655B" strokeOpacity="0.2" />
      </g>

      {/* Recycling / Noise Rejection Bin Indicator (Subtle Left Edge) */}
      <g transform="translate(44, 230)">
        <path
          d="M 10 20 L 18 100 L 72 100 L 80 20 Z"
          fill="#F6F1E7"
          stroke="#1C1A17"
          strokeWidth="1.5"
          strokeOpacity="0.4"
        />
        <line x1="28" y1="35" x2="32" y2="85" stroke="#1C1A17" strokeWidth="1" strokeOpacity="0.3" />
        <line x1="45" y1="35" x2="45" y2="85" stroke="#1C1A17" strokeWidth="1" strokeOpacity="0.3" />
        <line x1="62" y1="35" x2="58" y2="85" stroke="#1C1A17" strokeWidth="1" strokeOpacity="0.3" />
        <text x="45" y="120" textAnchor="middle" fill="#6B655B" fontSize="9" fontFamily="monospace">
          300+ SCRAPED BOTS
        </text>
      </g>

      {/* Desk Surface / Horizon Plinth */}
      <line x1="36" y1="320" x2="524" y2="320" stroke="#1C1A17" strokeWidth="2" strokeLinecap="round" />
      <line x1="44" y1="326" x2="516" y2="326" stroke="#1C1A17" strokeWidth="1" strokeOpacity="0.3" strokeLinecap="round" />

      {/* ========================================================
          THE 3 CURATED DOSSIERS (Center Stage Clarity)
         ======================================================== */}

      {/* Dossier 3 (Bottom Layer) */}
      <g transform="translate(230, 80) rotate(-6)">
        <rect
          x="0"
          y="0"
          width="180"
          height="225"
          rx="6"
          fill="#FDFBF6"
          stroke="#1C1A17"
          strokeWidth="1.5"
        />
        {/* Amber Tag */}
        <rect x="135" y="-6" width="32" height="14" rx="2" fill="#C98A2E" />
        <text x="151" y="4" textAnchor="middle" fill="#FDFBF6" fontSize="8" fontFamily="monospace" fontWeight="bold">
          03
        </text>
        <line x1="20" y1="30" x2="110" y2="30" stroke="#1C1A17" strokeWidth="1.5" strokeOpacity="0.5" />
        <line x1="20" y1="44" x2="155" y2="44" stroke="#1C1A17" strokeWidth="1" strokeOpacity="0.2" />
        <line x1="20" y1="56" x2="140" y2="56" stroke="#1C1A17" strokeWidth="1" strokeOpacity="0.2" />
      </g>

      {/* Dossier 2 (Middle Layer) */}
      <g transform="translate(245, 75) rotate(4)">
        <rect
          x="0"
          y="0"
          width="180"
          height="225"
          rx="6"
          fill="#FDFBF6"
          stroke="#1C1A17"
          strokeWidth="1.5"
        />
        {/* Amber Tag */}
        <rect x="135" y="-6" width="32" height="14" rx="2" fill="#C98A2E" />
        <text x="151" y="4" textAnchor="middle" fill="#FDFBF6" fontSize="8" fontFamily="monospace" fontWeight="bold">
          02
        </text>
        <line x1="20" y1="30" x2="110" y2="30" stroke="#1C1A17" strokeWidth="1.5" strokeOpacity="0.5" />
        <line x1="20" y1="44" x2="155" y2="44" stroke="#1C1A17" strokeWidth="1" strokeOpacity="0.2" />
        <line x1="20" y1="56" x2="140" y2="56" stroke="#1C1A17" strokeWidth="1" strokeOpacity="0.2" />
      </g>

      {/* Dossier 1 (Top Pristine Focus) */}
      <g transform="translate(235, 70)">
        {/* Drop shadow */}
        <rect x="6" y="6" width="186" height="230" rx="6" fill="#1C1A17" fillOpacity="0.06" />
        {/* Dossier Card */}
        <rect
          x="0"
          y="0"
          width="186"
          height="230"
          rx="6"
          fill="#F6F1E7"
          stroke="#1C1A17"
          strokeWidth="2"
        />
        {/* Top Spruce-Green Ribbon / Header Clip */}
        <rect x="0" y="0" width="186" height="16" rx="6" fill="#234E3A" />
        <rect x="0" y="8" width="186" height="8" fill="#234E3A" />

        {/* Amber Lead Tag */}
        <rect x="138" y="-6" width="36" height="16" rx="2" fill="#C98A2E" />
        <text x="156" y="5" textAnchor="middle" fill="#FDFBF6" fontSize="9" fontFamily="monospace" fontWeight="bold">
          01 · TOP
        </text>

        {/* Candidate Avatar Linework */}
        <circle cx="36" cy="46" r="14" fill="#FDFBF6" stroke="#1C1A17" strokeWidth="1.5" />
        <circle cx="36" cy="42" r="5.5" fill="#1C1A17" />
        <path d="M 26 55 C 26 49 31 48 36 48 C 41 48 46 49 46 55" stroke="#1C1A17" strokeWidth="1.5" fill="#1C1A17" />

        {/* Candidate Headline & Verification Stamp */}
        <rect x="58" y="38" width="80" height="7" rx="2" fill="#1C1A17" />
        <rect x="58" y="49" width="55" height="5" rx="1.5" fill="#1C1A17" fillOpacity="0.5" />

        <g transform="translate(148, 36)">
          <circle cx="10" cy="10" r="9" fill="#234E3A" />
          <path d="M 7 10 L 9 12 L 13 8" stroke="#FDFBF6" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </g>

        {/* Divider */}
        <line x1="20" y1="72" x2="166" y2="72" stroke="#1C1A17" strokeWidth="1" strokeOpacity="0.15" />

        {/* Human Interview Verified Signals */}
        <text x="20" y="90" fill="#234E3A" fontSize="9" fontFamily="monospace" fontWeight="bold">
          CURATED STRENGTHS
        </text>
        <rect x="20" y="98" width="146" height="3" rx="1" fill="#1C1A17" fillOpacity="0.75" />
        <rect x="20" y="106" width="128" height="3" rx="1" fill="#1C1A17" fillOpacity="0.75" />
        <rect x="20" y="114" width="138" height="3" rx="1" fill="#1C1A17" fillOpacity="0.75" />

        {/* Verified Tech Stack Pills */}
        <g transform="translate(20, 130)">
          <rect x="0" y="0" width="44" height="15" rx="3" fill="#FDFBF6" stroke="#1C1A17" strokeWidth="1" />
          <text x="22" y="10" textAnchor="middle" fill="#1C1A17" fontSize="8" fontFamily="monospace">
            Go / K8s
          </text>

          <rect x="50" y="0" width="54" height="15" rx="3" fill="#FDFBF6" stroke="#1C1A17" strokeWidth="1" />
          <text x="77" y="10" textAnchor="middle" fill="#1C1A17" fontSize="8" fontFamily="monospace">
            Distributed
          </text>
        </g>

        {/* Editorial Inspection Stamp */}
        <g transform="translate(20, 162)">
          <rect
            x="0"
            y="0"
            width="146"
            height="50"
            rx="4"
            fill="#234E3A"
            fillOpacity="0.06"
            stroke="#234E3A"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
          <text x="12" y="20" fill="#234E3A" fontSize="10" fontWeight="bold" fontFamily="sans-serif">
            Human Curation Pass
          </text>
          <text x="12" y="36" fill="#1C1A17" fontSize="8.5" fontFamily="sans-serif">
            Verified salary alignment & active intent
          </text>
        </g>
      </g>

      {/* ========================================================
          DESK ACCESSORIES: Coffee Mug & Reading Glasses
         ======================================================== */}

      {/* Ceramic Coffee Mug with Steam */}
      <g transform="translate(440, 240)">
        {/* Steam wisps */}
        <path d="M 22 8 C 20 0 24 -10 22 -18" stroke="#C98A2E" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.7" fill="none" />
        <path d="M 32 6 C 30 -2 34 -12 30 -20" stroke="#C98A2E" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.5" fill="none" />

        {/* Mug Body */}
        <rect x="8" y="16" width="38" height="42" rx="4" fill="#FDFBF6" stroke="#1C1A17" strokeWidth="2" />
        {/* Handle */}
        <path d="M 46 24 C 58 24 58 46 46 46" stroke="#1C1A17" strokeWidth="2" fill="none" />
        {/* Coffee dark fill line */}
        <ellipse cx="27" cy="22" rx="14" ry="4" fill="#8A641F" />
      </g>

      {/* Tortoiseshell / Charcoal Reading Glasses on Desk */}
      <g transform="translate(130, 290)">
        {/* Left lens */}
        <circle cx="20" cy="12" r="11" stroke="#1C1A17" strokeWidth="1.5" fill="none" />
        {/* Right lens */}
        <circle cx="50" cy="12" r="11" stroke="#1C1A17" strokeWidth="1.5" fill="none" />
        {/* Bridge */}
        <path d="M 31 10 Q 35 7 39 10" stroke="#1C1A17" strokeWidth="1.5" fill="none" />
        {/* Temples */}
        <line x1="9" y1="11" x2="0" y2="4" stroke="#1C1A17" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="61" y1="11" x2="70" y2="4" stroke="#1C1A17" strokeWidth="1.5" strokeLinecap="round" />
      </g>

      {/* Editorial Label Banner */}
      <text
        x="280"
        y="360"
        textAnchor="middle"
        fill="#234E3A"
        fontSize="11"
        fontFamily="monospace"
        fontWeight="bold"
        letterSpacing="0.08em"
      >
        3 HAND-PICKED CANDIDATES &gt; 300 BOT RESUMES
      </text>
    </svg>
  )
}
