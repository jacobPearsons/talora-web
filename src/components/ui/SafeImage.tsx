'use client'

import Image, { type ImageProps } from 'next/image'
import { useState, type ReactNode } from 'react'
import { safeImageSrc } from '@/lib/images'

export interface SafeImageProps extends Omit<ImageProps, 'src' | 'alt'> {
  src: string | null | undefined
  alt: string
  fallback: ReactNode
}

export function SafeImage({ src, alt, fallback, ...props }: SafeImageProps) {
  const resolvedSrc = safeImageSrc(src)
  const [failedSrc, setFailedSrc] = useState<string | null>(null)

  if (!resolvedSrc || failedSrc === resolvedSrc) {
    return <>{fallback}</>
  }

  return (
    <Image
      src={resolvedSrc}
      alt={alt}
      onError={() => setFailedSrc(resolvedSrc)}
      {...props}
    />
  )
}
