'use client'

/*
 * GA4 events of the blog, each with the guide's slug. gtag exists only once
 * the visitor accepts cookies, so without consent nothing is sent.
 */

import { trackEvent } from '@shared/infrastructure/analytics'
import Link from 'next/link'
import { type ReactNode, useEffect } from 'react'

/** blog_post_view: an entry was opened. Renders nothing. */
export const PostViewEvent = ({
  slug,
  topic,
  offer,
}: {
  readonly slug: string
  readonly topic: string
  readonly offer: string
}) => {
  useEffect(() => {
    trackEvent('blog_post_view', {
      post_slug: slug,
      post_topic: topic,
      offer,
    })
  }, [slug, topic, offer])
  return null
}

/**
 * The lists a guide can be chosen from: the index's grid or its featured
 * card, a category's page, or "Más en …" at the end of an entry.
 */
export type PostList =
  | 'blog_index'
  | 'blog_featured'
  | 'category'
  | 'more_posts'

/** blog_post_select: a guide was chosen from a list. */
export const PostSelectLink = ({
  slug,
  list,
  href,
  className,
  children,
}: {
  readonly slug: string
  readonly list: PostList
  readonly href: `/blog/${string}`
  readonly className: string
  readonly children: ReactNode
}) => (
  <Link
    href={href}
    className={className}
    onClick={() => trackEvent('blog_post_select', { post_slug: slug, list })}
  >
    {children}
  </Link>
)

/**
 * blog_contact_click: the entry's button to Conversemos. The offer says
 * which service it leads to, such as diagnostico-web.
 */
export const ContactClickLink = ({
  slug,
  offer,
  href,
  className,
  children,
}: {
  readonly slug: string
  readonly offer: string
  readonly href: string
  readonly className: string
  readonly children: ReactNode
}) => (
  <a
    data-reveal=""
    href={href}
    className={className}
    onClick={() => trackEvent('blog_contact_click', { post_slug: slug, offer })}
  >
    {children}
  </a>
)

/** blog_pdf_download: the guide was downloaded as a PDF. */
export const PdfDownloadLink = ({
  slug,
  href,
  className,
  children,
}: {
  readonly slug: string
  readonly href: string
  readonly className: string
  readonly children: ReactNode
}) => (
  <a
    href={href}
    download=""
    className={className}
    onClick={() => trackEvent('blog_pdf_download', { post_slug: slug })}
  >
    {children}
  </a>
)
