import Image from 'next/image'
import type { CSSProperties } from 'react'

import type { PublicImage } from './publicProjectView'

/* The covers are drawn 1920 wide in Figma: a logo keeps its share of that. */
const DESIGN_WIDTH = 1920
const MAX_SHARE = 60

/** How wide the logo sits on the cover, as a share of the cover's width. */
export const logoShare = (logo: Pick<PublicImage, 'width'>): number =>
  Math.min(MAX_SHARE, Math.round((logo.width / DESIGN_WIDTH) * 1000) / 10)

/**
 * The client's logo, sharp at any size, centred on its cover as in the
 * design. Narrow covers give it a little more room.
 */
export const CoverLogo = ({
  logo,
  className = '',
}: {
  readonly logo: PublicImage | null
  readonly className?: string
}) => {
  if (!logo) return null
  const style: CSSProperties & Record<'--logo-w', string> = {
    '--logo-w': `${logoShare(logo)}%`,
  }
  return (
    <Image
      src={logo.url}
      alt={logo.alt}
      width={logo.width}
      height={logo.height}
      unoptimized
      style={style}
      className={`pointer-events-none absolute top-1/2 left-1/2 h-auto w-[min(calc(var(--logo-w)*1.8),78%)] -translate-x-1/2 -translate-y-1/2 sm:w-(--logo-w) ${className}`}
    />
  )
}
