---
name: talora-web
description: Curated hiring community where every employer is personally verified before a single role goes live.
colors:
  canvas: "#F6F1E7"
  surface-1: "#FDFBF6"
  surface-2: "#EFE8DA"
  surface-3: "#E7DFCF"
  ink: "#1C1A17"
  ink-muted: "#6B655B"
  ink-subtle: "#8C8478"
  accent: "#C98A2E"
  accent-strong: "#8A641F"
  accent-strong-hover: "#6F5118"
  gold: "#A67C2E"
  trust: "#234E3A"
  error: "#B4472F"
  warning: "#A96A12"
  hairline: "#E3DCCD"
darkMode:
  strategy: "data-attribute"
  tokens:
    canvas: "#121110"
    surface-1: "#1C1A17"
    surface-2: "#26221D"
    surface-3: "#2F2921"
    ink: "#F3EDE1"
    ink-muted: "#A8A096"
    ink-subtle: "#7E776D"
    accent: "#E0A64B"
    accent-strong: "#E0A64B"
    accent-strong-hover: "#F0BD6A"
    gold: "#D9B36A"
    trust: "#5FA37F"
    error: "#E07A5F"
    warning: "#E0A64B"
    hairline: "#332E27"
typography:
  sans:
    fontFamily: "var(--font-inter), ui-sans-serif, system-ui, sans-serif"
    weights: [400, 500, 600, 700]
  display:
    fontFamily: "var(--font-fraunces), Georgia, serif"
    weights: [400, 600, 700]
  mono:
    fontFamily: "var(--font-jetbrains), ui-monospace, monospace"
    weights: [400, 500, 700]
layout:
  container: "mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8"
  sectionPadding: "py-14 md:py-20"
borderRadius:
  sm: "6px"
  md: "8px"
  lg: "12px"
  xl: "16px"
  2xl: "20px"
  pill: "9999px"
components:
  Button:
    variants:
      primary: "bg-ink text-canvas hover:bg-ink/90"
      secondary: "bg-surface-2 text-ink hover:bg-hairline"
      accent: "bg-accent-strong text-canvas hover:bg-accent-strong-hover"
      ghost: "bg-transparent text-ink-muted hover:bg-surface-2 hover:text-ink"
    baseStyles: "inline-flex items-center justify-center gap-2 rounded-md font-medium transition-[background-color,color,transform] duration-150 ease-standard"
  Card:
    variants:
      default: "border-hairline bg-surface-1"
      featured: "border-accent-strong/40 bg-surface-2"
      interactive: "border-hairline bg-surface-1 hover:border-accent-strong/50 hover:shadow-short hover:-translate-y-0.5"
      flat: "border-hairline bg-surface-2"
    baseStyles: "group rounded-lg border transition-[transform,box-shadow,border-color] duration-200 ease-standard"
conventions:
  fileNaming: "PascalCase components, lowercase route folders"
  exports: "Named exports for components, default export for Next.js pages/layouts"
  classComposition: "Template strings + shared styles in src/components/ui/styles.ts"
  darkMode: '[data-theme="dark"] mapped via @custom-variant dark in src/app/globals.css'
consistencyRules:
  - "All tokens flow from packages/tokens/tokens.css via @theme inline in src/app/globals.css"
  - "Interactive controls enforce min-h-11 (44px) touch target and focusRing"
  - "Motion components must guard on useReducedMotion() and include motion-reduce: utilities"
  - "Decorative WatermarkOverlay stays fixed pointer-events-none z-0 aria-hidden=true"
---

# Talora Web Design System

## Overview
Warm parchment editorial surface (`#F6F1E7`) paired with obsidian dark mode (`#121110`), Fraunces display typography, Inter body text, JetBrains Mono metadata labels, warm amber/honey accents (`#8A641F` / `#E0A64B`), and forest trust green (`#234E3A` / `#5FA37F`).

## Animation & Brand Atmosphere Rules
- **Server-First Motion:** Keep `(site)` pages as React Server Components; wrap bands and grids in `Reveal`, `MotionStagger`, and `MotionItem` (`src/components/ui/Reveal.tsx`).
- **Scroll Progress & Watermark:** `SiteLayout` mounts `ScrollProgress` and `WatermarkOverlay` (`src/components/brand/WatermarkOverlay.tsx`) across all public site pages.
- **Accessibility:** Honor `prefers-reduced-motion` in both Framer Motion (`useReducedMotion()`) and CSS (`globals.css`). Never obscure sticky-header focus targets (`scroll-mt-24`).
