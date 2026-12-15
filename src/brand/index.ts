export interface BrandAssetMetadata {
  src: string
  alt: string
  width: number
  height: number
  title: string
  aspectRatio: string
}

export const BRAND_ASSETS = {
  heroGateway: {
    src: '/brand/hero-gateway.png',
    alt: 'The Human Gateway to Quiet Work — Architectural editorial illustration of practitioners in dialogue',
    width: 1672,
    height: 941,
    title: 'The Human Gateway to Quiet Work',
    aspectRatio: '16/9',
  },
  verificationInspection: {
    src: '/brand/verification-inspection.png',
    alt: 'The 4-Point Human Inspection Workbench — Registration deed with botanical wax seal, brass compass, reference notebook, and interview calendar',
    width: 1448,
    height: 1086,
    title: 'The 4-Point Human Inspection Workbench',
    aspectRatio: '4/3',
  },
  signalDossier: {
    src: '/brand/signal-dossier.png',
    alt: 'Signal Over Noise: The Three Curated Resumes — Bespoke linen dossiers on a serene desk with coffee and reading glasses',
    width: 1672,
    height: 941,
    title: 'Signal Over Noise: The Three Curated Resumes',
    aspectRatio: '16/9',
  },
  mentorshipSalon: {
    src: '/brand/mentorship-salon.png',
    alt: 'The Technical Salon: 1-on-1 Mentorship & Deep Craft — Collaborative architectural drafting studio and system design review',
    width: 1672,
    height: 941,
    title: 'The Technical Salon: 1-on-1 Mentorship & Deep Craft',
    aspectRatio: '16/9',
  },
  greenhouseObservatory: {
    src: '/brand/greenhouse-observatory.png',
    alt: 'The Architectural Observatory of Independent Craft — Classical glass conservatory sheltering independent engineering craft',
    width: 1672,
    height: 941,
    title: 'The Architectural Observatory of Independent Craft',
    aspectRatio: '16/9',
  },
} as const satisfies Record<string, BrandAssetMetadata>

export type BrandAssetKey = keyof typeof BRAND_ASSETS
