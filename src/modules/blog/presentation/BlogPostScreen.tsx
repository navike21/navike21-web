import { CONTACT_ANCHOR, ScrollScenes, SITE_CONTAINER } from '@modules/site'
import { ArrowLabel, buttonStyles, Eyebrow, Glow } from '@shared/ui'
import Image from 'next/image'
import Link from 'next/link'

import {
  BLOG_PATH,
  type BlogPost,
  categoryHref,
  categoryOf,
  postHref,
  type PostSection,
} from '../domain/post'
import { parsePostBody } from '../domain/postBody'
import { sectionId } from '../domain/postLabels'
import {
  ContactClickLink,
  PdfDownloadLink,
  PostViewEvent,
} from './blogTracking'
import { Breadcrumb } from './Breadcrumb'
import { PostBlockView } from './PostBlocks'
import { PostCard } from './PostCard'
import { PostMeta } from './PostMeta'
import { PostToc } from './PostToc'
import { ShareButton } from './ShareButton'

const PostHero = ({ post }: { readonly post: BlogPost }) => {
  const category = categoryOf(post)
  return (
    <section className="relative isolate overflow-hidden pt-36 pb-16 md:pt-44 md:pb-24">
      <div aria-hidden="true" className="-z-10">
        <Glow color="violet" className="top-40 -left-60 size-[900px]" />
        <Glow className="-top-40 left-[60%] size-[700px]" />
      </div>
      <div
        className={`${SITE_CONTAINER} grid items-center gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,440px)] md:gap-16`}
      >
        <div data-hero-text="" className="flex min-w-0 flex-col gap-6">
          <Breadcrumb
            crumbs={[
              { name: 'Blog', href: BLOG_PATH },
              { name: category.name, href: categoryHref(category) },
              { name: post.title },
            ]}
          />
          <PostMeta post={post} />
          <h1 className="font-display text-h2 font-light">{post.title}</h1>
          <p className="max-w-2xl text-body text-content-secondary md:text-body-lg">
            {post.summary}
          </p>
          <div className="flex flex-wrap items-center gap-3">
            {post.pdfUrl ? (
              <PdfDownloadLink
                slug={post.slug}
                href={post.pdfUrl}
                className={buttonStyles({ variant: 'secondary', size: 'lg' })}
              >
                <ArrowLabel size={20}>Descargar la guía en PDF</ArrowLabel>
              </PdfDownloadLink>
            ) : null}
            <ShareButton title={post.title} path={postHref(post)} />
          </div>
        </div>
        <div
          data-reveal="image"
          className="relative aspect-11/14 overflow-hidden rounded-image bg-night-800 max-md:max-w-110"
        >
          <Image
            src={post.cover.url}
            alt={post.cover.alt}
            fill
            priority
            sizes="(min-width: 768px) 440px, 100vw"
            className="object-cover object-top"
          />
        </div>
      </div>
    </section>
  )
}

const SectionView = ({
  section,
  number,
}: {
  readonly section: PostSection
  readonly number: number
}) => (
  <section
    id={sectionId(section.heading)}
    aria-labelledby={`${sectionId(section.heading)}-titulo`}
    className="grid scroll-mt-28 gap-8 md:grid-cols-[minmax(0,1fr)_260px] md:gap-12"
  >
    <div className="flex min-w-0 flex-col gap-6">
      <p
        aria-hidden="true"
        className="font-mono text-label text-cyan-300 tabular-nums"
      >
        {`${String(number).padStart(2, '0')} —`}
      </p>
      <h2
        id={`${sectionId(section.heading)}-titulo`}
        data-reveal=""
        className="-mt-3 font-display text-h3 font-semibold"
      >
        {section.heading}
      </h2>
      {section.intro ? (
        <p data-reveal="" className="text-body-lg text-content-secondary">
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
          sizes="(min-width: 768px) 260px, 320px"
          className="object-cover object-top"
        />
      </div>
    ) : null}
  </section>
)

const PdfCard = ({ post }: { readonly post: BlogPost }) =>
  post.pdfUrl ? (
    <div className="flex flex-col gap-3 rounded-field border border-line-subtle bg-night-900 p-5">
      <p className="font-semibold">Llévatela en PDF</p>
      <p className="text-note text-content-secondary">
        La misma guía para imprimirla o pasarla a tu equipo.
      </p>
      <PdfDownloadLink
        slug={post.slug}
        href={post.pdfUrl}
        className="self-start text-note font-semibold text-cyan-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
      >
        <ArrowLabel size={16}>Descargar</ArrowLabel>
      </PdfDownloadLink>
    </div>
  ) : null

const Closing = ({ post }: { readonly post: BlogPost }) => (
  <section className="relative isolate flex flex-col gap-6 overflow-hidden rounded-card border border-line-base bg-night-900 p-8 md:p-12">
    <div aria-hidden="true" className="-z-10">
      <Glow className="-right-40 -bottom-60 size-[520px]" />
    </div>
    <h2 data-reveal="" className="font-display text-h3 font-semibold">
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

const RelatedPosts = ({
  post,
  posts,
}: {
  readonly post: BlogPost
  readonly posts: readonly BlogPost[]
}) => {
  const category = categoryOf(post)
  const title = `Más en ${category.name}`
  return (
    <section aria-label={title} className="pb-24 md:pb-32">
      <div className={`${SITE_CONTAINER} flex flex-col gap-8`}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-4">
            <Eyebrow>Sigue leyendo</Eyebrow>
            <h2 data-reveal="" className="font-display text-h2 font-light">
              {title}
            </h2>
          </div>
          <Link
            href={categoryHref(category)}
            className="text-note font-semibold text-cyan-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
          >
            <ArrowLabel
              size={18}
            >{`Ver todas las ${category.name.toLowerCase()}`}</ArrowLabel>
          </Link>
        </div>
        <ul
          data-reveal-items=""
          className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
        >
          {posts.map((other) => (
            <li key={other.slug}>
              <PostCard post={other} list="more_posts" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/**
 * /blog/[entry]: one guide as a page. Its head, an index that follows the
 * reading, each part with its illustration, the way to Conversemos and
 * more of the same category.
 */
export const BlogPostScreen = ({
  post,
  related,
}: {
  readonly post: BlogPost
  /** Entries of the same category to keep reading. */
  readonly related: readonly BlogPost[]
}) => {
  const sections = parsePostBody(post.body)
  return (
    <ScrollScenes>
      <PostViewEvent slug={post.slug} topic={post.topic} offer={post.offer} />
      <article>
        <PostHero post={post} />
        <div
          className={`${SITE_CONTAINER} grid gap-16 pb-24 md:pb-32 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-20`}
        >
          <aside className="flex flex-col gap-8 self-start max-lg:hidden lg:sticky lg:top-28">
            <PostToc
              entries={sections.map(({ heading }) => ({
                id: sectionId(heading),
                heading,
              }))}
            />
            <PdfCard post={post} />
          </aside>
          <div className="flex min-w-0 flex-col gap-20">
            {sections.map((section, index) => (
              <SectionView
                key={section.heading}
                section={section}
                number={index + 1}
              />
            ))}
            <Closing post={post} />
            <p className="text-note text-content-tertiary">
              Ilustraciones hechas con IA.
            </p>
          </div>
        </div>
      </article>
      {related.length > 0 ? <RelatedPosts post={post} posts={related} /> : null}
    </ScrollScenes>
  )
}
