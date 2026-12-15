import type { SVGProps } from 'react'

interface IllustrationProps extends SVGProps<SVGSVGElement> {
  title?: string
}

export function GreenhouseObservatoryIllustration({
  title = 'The Architectural Observatory of Independent Craft',
  className = 'w-full h-auto',
  ...props
}: IllustrationProps) {
  return (
    <svg
      viewBox="0 0 640 400"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={title}
      className={className}
      {...props}
    >
      <title>{title}</title>
      <defs>
        {/* Interior Conservatory Amber Radiance */}
        <radialGradient
          id="dome-glow"
          cx="320"
          cy="200"
          r="240"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#C98A2E" stopOpacity="0.28" />
          <stop offset="60%" stopColor="#C98A2E" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#C98A2E" stopOpacity="0" />
        </radialGradient>

        {/* Outer Storm / Algorithmic Noise Hatching */}
        <pattern
          id="storm-hatch"
          width="16"
          height="16"
          patternTransform="rotate(45 0 0)"
          patternUnits="userSpaceOnUse"
        >
          <line x1="0" y1="0" x2="0" y2="16" stroke="#6B655B" strokeWidth="0.8" strokeOpacity="0.12" />
        </pattern>
      </defs>

      {/* Outer Sky with Algorithmic Noise Hatch */}
      <rect
        x="16"
        y="16"
        width="608"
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
        width="608"
        height="368"
        rx="16"
        fill="url(#storm-hatch)"
      />

      {/* Atmospheric Storm Cloud Linework (Left & Right Flanks) */}
      <g stroke="#6B655B" strokeWidth="1" strokeOpacity="0.3" fill="none">
        {/* Left storm wisps */}
        <path d="M 30 100 Q 70 80 110 95 T 160 85" />
        <path d="M 40 140 Q 85 125 125 135" />
        <text x="50" y="70" fill="#6B655B" fontSize="9" fontFamily="monospace" stroke="none">
          ALGORITHMIC NOISE
        </text>
        {/* Right storm wisps */}
        <path d="M 480 85 Q 530 95 570 80 T 610 100" />
        <path d="M 515 135 Q 555 125 600 140" />
        <text x="500" y="70" fill="#6B655B" fontSize="9" fontFamily="monospace" stroke="none">
          SCRAPED RECRUITER SPAM
        </text>
      </g>

      {/* ========================================================
          THE ARCHITECTURAL OBSERVATORY CONSERVATORY DOME
         ======================================================== */}

      {/* Dome Interior Warm Backing */}
      <path
        d="M 180 340 V 220 C 180 131.6 242.7 60 320 60 C 397.3 60 460 131.6 460 220 V 340 Z"
        fill="#F6F1E7"
      />
      <path
        d="M 180 340 V 220 C 180 131.6 242.7 60 320 60 C 397.3 60 460 131.6 460 220 V 340 Z"
        fill="url(#dome-glow)"
      />

      {/* Conservatory Glass Framework Ribs */}
      {/* Outer Dome Arc */}
      <path
        d="M 180 340 V 220 C 180 131.6 242.7 60 320 60 C 397.3 60 460 131.6 460 220 V 340"
        stroke="#1C1A17"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      {/* Inner Dome Arcs */}
      <path
        d="M 230 340 V 220 C 230 155 270 96 320 96 C 370 96 410 155 410 220 V 340"
        stroke="#1C1A17"
        strokeWidth="1.25"
        strokeOpacity="0.4"
      />
      <path
        d="M 280 340 V 220 C 280 180 298 130 320 130 C 342 130 360 180 360 220 V 340"
        stroke="#1C1A17"
        strokeWidth="1.25"
        strokeOpacity="0.3"
      />

      {/* Horizontal Conservatory Mullion Rings */}
      <path
        d="M 185 220 Q 320 200 455 220"
        stroke="#1C1A17"
        strokeWidth="1.5"
        strokeOpacity="0.4"
      />
      <path
        d="M 205 150 Q 320 135 435 150"
        stroke="#1C1A17"
        strokeWidth="1.5"
        strokeOpacity="0.35"
      />

      {/* Dome Top Finial & Lantern */}
      <line x1="320" y1="60" x2="320" y2="40" stroke="#1C1A17" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="320" cy="36" r="6" fill="#C98A2E" stroke="#8A641F" strokeWidth="1.5" />
      <polygon points="314,60 326,60 322,46 318,46" fill="#C98A2E" stroke="#1C1A17" strokeWidth="1" />

      {/* ========================================================
          SHELTERED INDEPENDENT CRAFT: Flourishing Flora & Math Polyhedra
         ======================================================== */}

      {/* Geometric Polyhedron (Platonic Solid of Technical Craft) */}
      <g transform="translate(320, 175)">
        <polygon
          points="0,-24 20,-8 20,16 0,28 -20,16 -20,-8"
          fill="#FDFBF6"
          stroke="#C98A2E"
          strokeWidth="1.5"
        />
        <line x1="0" y1="-24" x2="0" y2="28" stroke="#C98A2E" strokeWidth="1" strokeDasharray="2 2" />
        <line x1="-20" y1="-8" x2="20" y2="16" stroke="#C98A2E" strokeWidth="1" />
        <line x1="-20" y1="16" x2="20" y2="-8" stroke="#C98A2E" strokeWidth="1" />
        <circle cx="0" cy="2" r="3" fill="#C98A2E" />
      </g>

      {/* Thriving Evergreen Plants & Botanical Fronds Inside */}
      {/* Center Plant Cluster */}
      <g transform="translate(320, 290)">
        {/* Plant Stem & Fronds (Forest Green #234E3A) */}
        <path
          d="M 0 30 Q -15 0 -45 -10 Q -15 15 0 30"
          fill="#234E3A"
          stroke="#234E3A"
          strokeWidth="1"
        />
        <path
          d="M 0 30 Q 15 0 45 -10 Q 15 15 0 30"
          fill="#234E3A"
          stroke="#234E3A"
          strokeWidth="1"
        />
        <path
          d="M 0 30 Q -8 -20 -15 -40 Q 0 -15 0 30"
          fill="#234E3A"
          stroke="#234E3A"
          strokeWidth="1"
        />
        <path
          d="M 0 30 Q 8 -20 15 -40 Q 0 -15 0 30"
          fill="#234E3A"
          fillOpacity="0.8"
          stroke="#234E3A"
          strokeWidth="1"
        />
      </g>

      {/* Left Botanical Planter */}
      <g transform="translate(225, 290)">
        <rect x="0" y="20" width="30" height="25" rx="3" fill="#FDFBF6" stroke="#1C1A17" strokeWidth="1.5" />
        <path d="M 15 20 C 5 5 2 -10 10 -20 C 15 -5 18 10 15 20 Z" fill="#234E3A" stroke="#234E3A" strokeWidth="1" />
        <path d="M 15 20 C 22 8 32 -4 28 -16 C 22 -4 18 10 15 20 Z" fill="#234E3A" fillOpacity="0.75" stroke="#234E3A" strokeWidth="1" />
      </g>

      {/* Right Botanical Planter */}
      <g transform="translate(385, 290)">
        <rect x="0" y="20" width="30" height="25" rx="3" fill="#FDFBF6" stroke="#1C1A17" strokeWidth="1.5" />
        <path d="M 15 20 C 5 5 2 -10 10 -20 C 15 -5 18 10 15 20 Z" fill="#234E3A" fillOpacity="0.75" stroke="#234E3A" strokeWidth="1" />
        <path d="M 15 20 C 22 8 32 -4 28 -16 C 22 -4 18 10 15 20 Z" fill="#234E3A" stroke="#234E3A" strokeWidth="1" />
      </g>

      {/* Arched Welcoming Open Portal & Stone Pathway */}
      <path
        d="M 285 340 V 270 C 285 248 355 248 355 270 V 340"
        stroke="#1C1A17"
        strokeWidth="2"
        fill="none"
      />
      {/* Stone pathway inviting inside */}
      <polygon points="295,340 345,340 375,370 265,370" fill="#F6F1E7" stroke="#1C1A17" strokeWidth="1.5" />
      <line x1="285" y1="355" x2="355" y2="355" stroke="#1C1A17" strokeWidth="1" strokeOpacity="0.3" />

      {/* Foundation Base Plinth */}
      <line x1="100" y1="340" x2="540" y2="340" stroke="#1C1A17" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="120" y1="348" x2="520" y2="348" stroke="#1C1A17" strokeWidth="1" strokeOpacity="0.3" strokeLinecap="round" />

      {/* Stewardship / Sponsorship Pillar Ribbon */}
      <g transform="translate(320, 360)">
        <text
          x="0"
          y="0"
          textAnchor="middle"
          fill="#234E3A"
          fontSize="10"
          fontFamily="monospace"
          fontWeight="bold"
          letterSpacing="0.08em"
        >
          SHELTERING INDEPENDENT CRAFT FROM ALGORITHMIC COMMODITIZATION
        </text>
      </g>
    </svg>
  )
}
