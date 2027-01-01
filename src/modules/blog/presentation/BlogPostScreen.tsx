import { CONTACT_ANCHOR, ScrollScenes, SITE_CONTAINER } from '@modules/site'
import { ArrowLabel, buttonStyles, Eyebrow, Glow } from '@shared/ui'
import Image from 'next/image'
import Link from 'next/link'

import { BLOG_PATH, type BlogPost, type PostSection } from '../domain/post'
import { parsePostBody } from '../domain/postBody'
import {
  ContactClickLink,
  PdfDownloadLink,
  PostViewEvent,
} from './blogTracking'
import { PostBlockView } from './PostBlocks'
import { PostCard } from './PostCard'

const PdfLink = ({
  slug,
  href,
}: {
  readonly slug: string
  readonly href: string
}) => (
  <PdfDownloadLink
    slug={slug}
    href={href}
    className={`${buttonStyles({ variant: 'secondary', size: 'lg' })} self-start`}
  >
    <ArrowLabel size={20}>Descargar la guía en PDF</ArrowLabel>
  </PdfDownloadLink>
)

const PostHero = ({ post }: { readonly post: BlogPost }) => (
  <section className="relative isolate overflow-hidden pt-36 pb-16 md:pt-44 md:pb-24">
    <div aria-hidden="true" className="-z-10">
      <Glow color="violet" className="top-40 -left-60 size-[900px]" />
      <Glow className="-top-40 left-[60%] size-[700px]" />
    </div>
    <div
      className={`${SITE_CONTAINER} grid items-center gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)] md:gap-16`}
    >
      <div data-hero-text="" className="flex flex-col gap-6">
        <nav aria-label="Ruta" className="font-mono text-label">
          <Link
            href={BLOG_PATH}
            className="text-content-tertiary hover:text-content-primary"
          >
            Blog
          </Link>
          <span aria-hidden="true" className="px-2 text-content-tertiary">
            /
          </span>
          <span className="text-content-secondary">{post.category}</span>
        </nav>
        <Eyebrow>{`Guía · ${post.topic}`}</Eyebrow>
        <h1 className="font-display text-h2 font-light md:text-h1">
          {post.title}
        </h1>
        <p className="max-w-2xl text-body text-content-secondary md:text-body-lg">
          {post.summary}
        </p>
        {post.pdfUrl ? <PdfLink slug={post.slug} href={post.pdfUrl} /> : null}
      </div>
      <div
        data-reveal="image"
        className="relative aspect-3/4 overflow-hidden rounded-image bg-night-800 md:max-h-[640px]"
      >
        <Image
          src={post.cover.url}
          alt={post.cover.alt}
          fill
          priority
          sizes="(min-width: 768px) 40vw, 100vw"
          className="object-cover object-top"
        />
      </div>
    </div>
  </section>
)

const SectionView = ({ section }: { readonly section: PostSection }) => (
  <section className="grid gap-8 border-t border-line-strong pt-12 md:grid-cols-[minmax(0,1fr)_280px] md:gap-14">
    <div className="flex flex-col gap-6">
      <h2 data-reveal="" className="font-display text-h3 font-light">
        {section.heading}
      </h2>
      {section.intro ? (
        <p data-reveal="" className="text-body-lg text-content-primary">
          {section.intro}
        </p>
      ) : null}
      {section.blocks.map((block, index) => (
        <PostBlockView key={`${block.kind}-${index}`} block={block} />
      ))}
    </div>
    {section.image ? (
      <div
        data-reveal="image"
        className="relative aspect-3/4 overflow-hidden rounded-image bg-night-800 max-md:max-w-80 md:sticky md:top-28 md:self-start"
      >
        <Image
          src={section.image.url}
          alt={section.image.alt}
          fill
          sizes="(min-width: 768px) 280px, 320px"
          className="object-cover object-top"
        />
      </div>
    ) : null}
  </section>
)

const Closing = ({ post }: { readonly post: BlogPost }) => (
  <section className="flex flex-col gap-6 rounded-card border border-line-subtle bg-night-900 p-8 md:p-12">
    <h2 data-reveal="" className="font-display text-h3 font-light">
      {post.closing.heading}
    </h2>
    <p data-reveal="" className="max-w-2xl text-body-lg text-content-secondary">
      {post.closing.text}
    </p>
    <ContactClickLink
      href={`#${CONTACT_ANCHOR}`}
      slug={post.slug}
      offer={post.offer}
      className={`${buttonStyles({ size: 'lg' })} self-start`}
    >
      <ArrowLabel size={20}>Escríbenos</ArrowLabel>
    </ContactClickLink>
  </section>
)

const MorePosts = ({ posts }: { readonly posts: readonly BlogPost[] }) => (
  <section aria-labelledby="mas-guias" className="pb-24 md:pb-32">
    <div className={`${SITE_CONTAINER} flex flex-col gap-8`}>
      <h2
        id="mas-guias"
        data-reveal=""
        className="font-display text-h3 font-light"
      >
        Más guías
      </h2>
      <ul
        data-reveal-items=""
        className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
      >
        {posts.map((post) => (
          <li key={post.slug}>
            <PostCard post={post} list="more_posts" />
          </li>
        ))}
      </ul>
    </div>
  </section>
)

/**
 * /blog/[entry]: one guide as a page. The steps, an illustration
 * beside each part, the way to Conversemos and the other guides.
 */
export const BlogPostScreen = ({
  post,
  others,
}: {
  readonly post: BlogPost
  /** The rest of the guides, to keep reading. */
  readonly others: readonly BlogPost[]
}) => (
  <ScrollScenes>
    <PostViewEvent slug={post.slug} topic={post.topic} offer={post.offer} />
    <article>
      <PostHero post={post} />
      <div className={`${SITE_CONTAINER} flex flex-col gap-16 pb-24 md:pb-32`}>
        {parsePostBody(post.body).map((section) => (
          <SectionView key={section.heading} section={section} />
        ))}
        <Closing post={post} />
        <p className="text-note text-content-tertiary">
          Ilustraciones hechas con IA.
        </p>
      </div>
    </article>
    {others.length > 0 ? <MorePosts posts={others} /> : null}
  </ScrollScenes>
)
