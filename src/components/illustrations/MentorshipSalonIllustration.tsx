import type { SVGProps } from 'react'

interface IllustrationProps extends SVGProps<SVGSVGElement> {
  title?: string
}

export function MentorshipSalonIllustration({
  title = 'The Technical Salon: 1-on-1 Mentorship & Deep Craft',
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
        {/* Overhead Brass Reading Lamp Light Cone */}
        <radialGradient
          id="salon-lamp-glow"
          cx="320"
          cy="120"
          r="260"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#C98A2E" stopOpacity="0.25" />
          <stop offset="55%" stopColor="#C98A2E" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#C98A2E" stopOpacity="0" />
        </radialGradient>

        <linearGradient
          id="salon-beam"
          x1="320"
          y1="80"
          x2="320"
          y2="340"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#C98A2E" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#C98A2E" stopOpacity="0.02" />
        </linearGradient>

        <pattern
          id="salon-bookshelf"
          width="40"
          height="50"
          patternUnits="userSpaceOnUse"
        >
          <line x1="0" y1="48" x2="40" y2="48" stroke="#1C1A17" strokeWidth="0.75" strokeOpacity="0.15" />
          <rect x="4" y="16" width="6" height="32" rx="1" fill="#1C1A17" fillOpacity="0.04" stroke="#1C1A17" strokeWidth="0.5" strokeOpacity="0.1" />
          <rect x="12" y="10" width="7" height="38" rx="1" fill="#1C1A17" fillOpacity="0.04" stroke="#1C1A17" strokeWidth="0.5" strokeOpacity="0.1" />
          <rect x="21" y="20" width="8" height="28" rx="1" fill="#1C1A17" fillOpacity="0.04" stroke="#1C1A17" strokeWidth="0.5" strokeOpacity="0.1" />
          <rect x="31" y="14" width="6" height="34" rx="1" fill="#1C1A17" fillOpacity="0.04" stroke="#1C1A17" strokeWidth="0.5" strokeOpacity="0.1" />
        </pattern>
      </defs>

      {/* Outer Studio Frame */}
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

      {/* Library Bookshelf Backdrop */}
      <rect
        x="36"
        y="36"
        width="568"
        height="180"
        fill="url(#salon-bookshelf)"
      />

      {/* Overhead Brass Lamp Light Cone */}
      <polygon
        points="320,60 160,340 480,340"
        fill="url(#salon-beam)"
      />
      <circle cx="320" cy="180" r="200" fill="url(#salon-lamp-glow)" />

      {/* Overhead Brass Reading Lamp */}
      <line x1="320" y1="16" x2="320" y2="55" stroke="#1C1A17" strokeWidth="2" />
      {/* Lamp Hood */}
      <path
        d="M 296 68 C 296 56 344 56 344 68 Z"
        fill="#C98A2E"
        stroke="#8A641F"
        strokeWidth="1.5"
      />
      <circle cx="320" cy="68" r="4" fill="#FFFFFF" />

      {/* Low Wooden Collaboration Drafting Table */}
      <rect
        x="120"
        y="250"
        width="400"
        height="90"
        rx="6"
        fill="#F6F1E7"
        stroke="#1C1A17"
        strokeWidth="2"
      />
      {/* Table Legs */}
      <line x1="140" y1="340" x2="135" y2="370" stroke="#1C1A17" strokeWidth="3" strokeLinecap="round" />
      <line x1="500" y1="340" x2="505" y2="370" stroke="#1C1A17" strokeWidth="3" strokeLinecap="round" />
      <line x1="130" y1="365" x2="510" y2="365" stroke="#1C1A17" strokeWidth="1.5" strokeOpacity="0.3" strokeLinecap="round" />

      {/* System Architecture Blueprint / Schematics on Table */}
      <rect
        x="210"
        y="262"
        width="220"
        height="66"
        rx="4"
        fill="#FFFFFF"
        stroke="#1C1A17"
        strokeWidth="1.25"
      />
      {/* Distributed Architecture Diagram Sketches on Blueprint */}
      {/* Node A (Ingress Gateway) */}
      <rect x="226" y="278" width="32" height="18" rx="2" fill="#234E3A" fillOpacity="0.1" stroke="#234E3A" strokeWidth="1" />
      <text x="242" y="290" textAnchor="middle" fill="#234E3A" fontSize="7" fontFamily="monospace" fontWeight="bold">
        API
      </text>
      {/* Arrow to Event Queue */}
      <line x1="258" y1="287" x2="278" y2="287" stroke="#1C1A17" strokeWidth="1.2" strokeLinecap="round" />
      {/* Node B (Kafka / Queue) */}
      <circle cx="292" cy="287" r="11" fill="#C98A2E" fillOpacity="0.1" stroke="#C98A2E" strokeWidth="1" />
      <text x="292" y="290" textAnchor="middle" fill="#8A641F" fontSize="6.5" fontFamily="monospace" fontWeight="bold">
        MSG
      </text>
      {/* Arrows to Workers */}
      <path d="M 303 287 L 322 278" stroke="#1C1A17" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M 303 287 L 322 296" stroke="#1C1A17" strokeWidth="1.2" strokeLinecap="round" />
      {/* Node C (Worker) & Node D (DB) */}
      <rect x="322" y="270" width="38" height="15" rx="2" fill="#FDFBF6" stroke="#1C1A17" strokeWidth="1" />
      <text x="341" y="281" textAnchor="middle" fill="#1C1A17" fontSize="7" fontFamily="monospace">
        Worker
      </text>
      <rect x="322" y="290" width="38" height="15" rx="2" fill="#FDFBF6" stroke="#1C1A17" strokeWidth="1" />
      <text x="341" y="301" textAnchor="middle" fill="#1C1A17" fontSize="7" fontFamily="monospace">
        DB Shard
      </text>
      {/* Annotation scribble */}
      <line x1="375" y1="276" x2="415" y2="276" stroke="#1C1A17" strokeWidth="0.8" strokeOpacity="0.4" strokeDasharray="2 2" />
      <line x1="375" y1="284" x2="405" y2="284" stroke="#1C1A17" strokeWidth="0.8" strokeOpacity="0.4" strokeDasharray="2 2" />

      {/* Terracotta Pot with Spruce Desk Plant */}
      <polygon points="172,274 186,274 183,292 175,292" fill="#8A641F" stroke="#1C1A17" strokeWidth="1.25" />
      <path
        d="M 179 274 C 172 265 170 252 176 246 C 180 255 184 262 179 274 Z"
        fill="#234E3A"
        stroke="#234E3A"
        strokeWidth="1"
      />
      <path
        d="M 179 274 C 187 265 190 254 185 248 C 181 256 178 263 179 274 Z"
        fill="#234E3A"
        fillOpacity="0.75"
        stroke="#234E3A"
        strokeWidth="1"
      />

      {/* Ceramic Coffee Mugs (2 Mugs: 1 for Mentor, 1 for Mentee) */}
      <g transform="translate(196, 276)">
        <rect x="0" y="0" width="10" height="13" rx="2" fill="#FDFBF6" stroke="#1C1A17" strokeWidth="1.2" />
        <path d="M 0 3 C -4 3 -4 9 0 9" stroke="#1C1A17" strokeWidth="1" fill="none" />
      </g>
      <g transform="translate(436, 276)">
        <rect x="0" y="0" width="10" height="13" rx="2" fill="#FDFBF6" stroke="#1C1A17" strokeWidth="1.2" />
        <path d="M 10 3 C 14 3 14 9 10 9" stroke="#1C1A17" strokeWidth="1" fill="none" />
      </g>

      {/* ========================================================
          MENTOR (Left: Senior Staff Architect)
         ======================================================== */}
      <g transform="translate(60, 180)">
        {/* Torso & Shoulders */}
        <path
          d="M 30 180 C 30 135 55 125 80 120 C 86 118 90 114 94 105 C 88 100 86 92 86 82 C 86 66 98 54 112 54 C 126 54 138 66 138 82 C 138 92 136 100 130 105 C 134 114 138 118 144 120 C 160 123 178 132 188 148"
          stroke="#1C1A17"
          strokeWidth="2"
          strokeLinecap="round"
          fill="#FDFBF6"
        />
        {/* Head & Silver-haired Temples */}
        <circle cx="112" cy="82" r="16" fill="#FDFBF6" stroke="#1C1A17" strokeWidth="2" />
        {/* Hair line detail */}
        <path d="M 98 78 C 104 68 120 68 126 78" stroke="#1C1A17" strokeWidth="1.5" strokeLinecap="round" fill="none" />
        {/* Architect's Round Glasses */}
        <circle cx="120" cy="82" r="4.5" stroke="#1C1A17" strokeWidth="1.25" fill="none" />
        <line x1="125" y1="82" x2="128" y2="80" stroke="#1C1A17" strokeWidth="1.25" />

        {/* Arm extending to draw with pencil on schematic */}
        <path
          d="M 160 135 Q 185 150 205 138"
          stroke="#1C1A17"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        {/* Pencil in hand */}
        <line x1="202" y1="133" x2="216" y2="124" stroke="#C98A2E" strokeWidth="2" strokeLinecap="round" />
      </g>

      {/* ========================================================
          MENTEE (Right: Curious Engineer Listening)
         ======================================================== */}
      <g transform="translate(430, 180)">
        {/* Torso & Shoulders */}
        <path
          d="M 120 180 C 120 135 95 125 70 120 C 64 118 60 114 56 105 C 62 100 64 92 64 82 C 64 66 52 54 38 54 C 24 54 12 66 12 82 C 12 92 14 100 20 105 C 16 114 12 118 6 120 C -10 123 -28 132 -38 148"
          stroke="#1C1A17"
          strokeWidth="2"
          strokeLinecap="round"
          fill="#FDFBF6"
        />
        {/* Head */}
        <circle cx="38" cy="82" r="16" fill="#FDFBF6" stroke="#1C1A17" strokeWidth="2" />
        {/* Hair line */}
        <path d="M 24 74 C 30 64 46 64 52 74" stroke="#1C1A17" strokeWidth="1.5" strokeLinecap="round" fill="none" />

        {/* Notebook in hand */}
        <g transform="translate(-25, 120) rotate(-10)">
          <rect x="0" y="0" width="30" height="40" rx="3" fill="#F6F1E7" stroke="#1C1A17" strokeWidth="1.5" />
          <line x1="5" y1="10" x2="24" y2="10" stroke="#1C1A17" strokeWidth="1" strokeOpacity="0.4" />
          <line x1="5" y1="16" x2="20" y2="16" stroke="#1C1A17" strokeWidth="1" strokeOpacity="0.4" />
          <line x1="5" y1="22" x2="22" y2="22" stroke="#1C1A17" strokeWidth="1" strokeOpacity="0.4" />
        </g>
      </g>

      {/* Floating Trust Label Banner */}
      <g transform="translate(320, 360)">
        <text
          x="0"
          y="0"
          textAnchor="middle"
          fill="#234E3A"
          fontSize="10"
          fontFamily="monospace"
          fontWeight="bold"
          letterSpacing="0.1em"
        >
          DIRECT 1-ON-1 SESSIONS · NO GATEKEEPING · REAL CRAFT
        </text>
      </g>
    </svg>
  )
}
