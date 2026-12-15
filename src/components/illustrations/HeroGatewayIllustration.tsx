import type { SVGProps } from 'react'

interface IllustrationProps extends SVGProps<SVGSVGElement> {
  title?: string
}

export function HeroGatewayIllustration({
  title = 'The Human Gateway to Quiet Work',
  className = 'w-full h-auto',
  ...props
}: IllustrationProps) {
  return (
    <svg
      viewBox="0 0 600 500"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={title}
      className={className}
      {...props}
    >
      <title>{title}</title>
      <defs>
        {/* Soft morning ambient amber glow */}
        <radialGradient
          id="hero-amber-glow"
          cx="300"
          cy="220"
          r="260"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#C98A2E" stopOpacity="0.22" />
          <stop offset="50%" stopColor="#C98A2E" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#C98A2E" stopOpacity="0" />
        </radialGradient>

        {/* Blueprint coordinate grid pattern */}
        <pattern
          id="hero-blueprint-grid"
          width="24"
          height="24"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M 24 0 L 0 0 0 24"
            fill="none"
            stroke="#1C1A17"
            strokeWidth="0.5"
            strokeOpacity="0.06"
          />
        </pattern>

        {/* Diagonal sunbeam clip */}
        <linearGradient
          id="sunbeam-grad"
          x1="180"
          y1="80"
          x2="460"
          y2="420"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#C98A2E" stopOpacity="0.18" />
          <stop offset="70%" stopColor="#C98A2E" stopOpacity="0.04" />
          <stop offset="100%" stopColor="#C98A2E" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Blueprint Grid Background Panel */}
      <rect
        x="20"
        y="20"
        width="560"
        height="460"
        rx="16"
        fill="#FDFBF6"
        stroke="#1C1A17"
        strokeWidth="1"
        strokeOpacity="0.1"
      />
      <rect
        x="20"
        y="20"
        width="560"
        height="460"
        rx="16"
        fill="url(#hero-blueprint-grid)"
      />

      {/* Morning Amber Sunbeam */}
      <path
        d="M 210 60 L 410 60 L 540 460 L 260 460 Z"
        fill="url(#sunbeam-grad)"
      />
      <circle cx="300" cy="200" r="190" fill="url(#hero-amber-glow)" />

      {/* Outer Classical Archway (Talora Mark Heritage) */}
      {/* Keystones and Pilasters */}
      <path
        d="M 140 450 V 220 C 140 131.6 211.6 60 300 60 C 388.4 60 460 131.6 460 220 V 450"
        stroke="#1C1A17"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      {/* Inner Recessed Arch */}
      <path
        d="M 164 450 V 224 C 164 148.9 224.9 88 300 88 C 375.1 88 436 148.9 436 224 V 450"
        stroke="#1C1A17"
        strokeWidth="1"
        strokeDasharray="3 3"
        strokeOpacity="0.45"
      />

      {/* Architectural Keystone */}
      <polygon
        points="292,54 308,54 312,74 288,74"
        fill="#FDFBF6"
        stroke="#1C1A17"
        strokeWidth="2"
      />
      <circle cx="300" cy="64" r="3" fill="#C98A2E" />

      {/* Archway Horizontal Tie Beams & Rosette */}
      <line
        x1="140"
        y1="220"
        x2="460"
        y2="220"
        stroke="#1C1A17"
        strokeWidth="1.25"
        strokeOpacity="0.35"
      />
      <line
        x1="300"
        y1="60"
        x2="300"
        y2="220"
        stroke="#1C1A17"
        strokeWidth="1.25"
        strokeOpacity="0.3"
      />

      {/* Geometric Sun / Horizon Compass in Arch Lunette */}
      <circle
        cx="300"
        cy="220"
        r="60"
        stroke="#C98A2E"
        strokeWidth="1.5"
        strokeOpacity="0.6"
      />
      <circle
        cx="300"
        cy="220"
        r="4"
        fill="#C98A2E"
      />
      {/* Radial Sun Ray Lines */}
      <line x1="300" y1="160" x2="300" y2="175" stroke="#C98A2E" strokeWidth="1.5" />
      <line x1="342" y1="178" x2="331" y2="189" stroke="#C98A2E" strokeWidth="1.5" />
      <line x1="360" y1="220" x2="345" y2="220" stroke="#C98A2E" strokeWidth="1.5" />
      <line x1="258" y1="178" x2="269" y2="189" stroke="#C98A2E" strokeWidth="1.5" />
      <line x1="240" y1="220" x2="255" y2="220" stroke="#C98A2E" strokeWidth="1.5" />

      {/* Architect's Studio Interior: Studio Drafting Desk */}
      <rect
        x="180"
        y="330"
        width="240"
        height="100"
        rx="4"
        fill="#F6F1E7"
        stroke="#1C1A17"
        strokeWidth="2"
      />
      {/* Desk Leg Supports */}
      <line x1="200" y1="430" x2="190" y2="460" stroke="#1C1A17" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="400" y1="430" x2="410" y2="460" stroke="#1C1A17" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="185" y1="450" x2="415" y2="450" stroke="#1C1A17" strokeWidth="1.5" strokeOpacity="0.5" />

      {/* Technical Blueprint on Table */}
      <rect
        x="215"
        y="345"
        width="170"
        height="70"
        rx="2"
        fill="#FFFFFF"
        stroke="#1C1A17"
        strokeWidth="1.25"
      />
      {/* Blueprint Content Lines */}
      <line x1="230" y1="360" x2="300" y2="360" stroke="#1C1A17" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="230" y1="372" x2="270" y2="372" stroke="#1C1A17" strokeWidth="1" strokeOpacity="0.6" strokeLinecap="round" />
      <line x1="230" y1="384" x2="285" y2="384" stroke="#1C1A17" strokeWidth="1" strokeOpacity="0.6" strokeLinecap="round" />
      <rect x="315" y="358" width="55" height="44" rx="2" fill="#234E3A" fillOpacity="0.08" stroke="#234E3A" strokeWidth="1" />
      <path d="M 322 380 L 338 368 L 350 376 L 362 365" stroke="#234E3A" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />

      {/* Brass Drafting Divider / Compass on Table */}
      <path
        d="M 245 402 L 255 388 L 265 402"
        stroke="#C98A2E"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="255" cy="388" r="2.5" fill="#C98A2E" />
      <path d="M 248 396 Q 255 393 262 396" stroke="#C98A2E" strokeWidth="1" fill="none" />

      {/* Potted Evergreen Spruce Plant (Growth & Trust) */}
      <path d="M 374 345 L 388 345 L 384 362 L 378 362 Z" fill="#FDFBF6" stroke="#1C1A17" strokeWidth="1.5" />
      <path
        d="M 381 345 C 372 335 370 320 378 314 C 382 324 386 332 381 345 Z"
        fill="#234E3A"
        stroke="#234E3A"
        strokeWidth="1"
      />
      <path
        d="M 381 345 C 390 335 393 322 387 316 C 383 325 380 332 381 345 Z"
        fill="#234E3A"
        fillOpacity="0.8"
        stroke="#234E3A"
        strokeWidth="1"
      />

      {/* Human Silhouette / Practitioner 1 (Left - Listening) */}
      <path
        d="M 120 440 C 120 395 138 375 165 370 C 172 368 178 364 182 355 C 178 350 176 342 176 334 C 176 320 186 310 198 310 C 210 310 220 320 220 334 C 220 342 218 350 214 355 C 218 364 224 368 231 370 C 242 372 250 380 254 390"
        stroke="#1C1A17"
        strokeWidth="2"
        strokeLinecap="round"
        fill="#FDFBF6"
      />
      <circle cx="198" cy="334" r="14" fill="#FDFBF6" stroke="#1C1A17" strokeWidth="2" />
      {/* Thoughtful glasses */}
      <circle cx="204" cy="332" r="4" stroke="#1C1A17" strokeWidth="1.25" fill="none" />
      <line x1="208" y1="332" x2="212" y2="332" stroke="#1C1A17" strokeWidth="1.25" />

      {/* Human Silhouette / Practitioner 2 (Right - Explaining / Mentoring) */}
      <path
        d="M 480 440 C 480 395 462 375 435 370 C 428 368 422 364 418 355 C 422 350 424 342 424 334 C 424 320 414 310 402 310 C 390 310 380 320 380 334 C 380 342 382 350 386 355 C 382 364 376 368 369 370 C 358 372 350 380 346 390"
        stroke="#1C1A17"
        strokeWidth="2"
        strokeLinecap="round"
        fill="#FDFBF6"
      />
      <circle cx="402" cy="334" r="14" fill="#FDFBF6" stroke="#1C1A17" strokeWidth="2" />
      {/* Hand pointing to blueprint */}
      <path
        d="M 374 382 Q 350 376 332 370"
        stroke="#1C1A17"
        strokeWidth="2"
        strokeLinecap="round"
      />

      {/* Ground Floor Plinth */}
      <line x1="80" y1="450" x2="520" y2="450" stroke="#1C1A17" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="100" y1="458" x2="500" y2="458" stroke="#1C1A17" strokeWidth="1" strokeOpacity="0.3" strokeLinecap="round" />

      {/* Floating Trust Badge Ribbon (Subtle) */}
      <g transform="translate(470, 70)">
        <circle cx="20" cy="20" r="18" fill="#234E3A" />
        <path
          d="M 14 20 L 18 24 L 26 16"
          stroke="#FDFBF6"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <text
          x="20"
          y="48"
          textAnchor="middle"
          fill="#1C1A17"
          fontSize="9"
          fontFamily="monospace"
          letterSpacing="0.08em"
          fontWeight="600"
        >
          VERIFIED
        </text>
      </g>
    </svg>
  )
}
