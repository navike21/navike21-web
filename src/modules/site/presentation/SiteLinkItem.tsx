import Link from 'next/link'
import type { ReactNode } from 'react'

import type { SiteLink } from './siteLayout'

type SiteLinkItemProps = {
  readonly link: SiteLink
  readonly className?: string
  readonly onClick?: () => void
  readonly children?: ReactNode
}

/** Page links go through Next.js; anchors to a section stay plain links. */
export const SiteLinkItem = ({ link, children, ...props }: SiteLinkItemProps) =>
  link.kind === 'section' ? (
    <a href={link.href} {...props}>
      {children ?? link.label}
    </a>
  ) : (
    <Link href={link.href} {...props}>
      {children ?? link.label}
    </Link>
  )
