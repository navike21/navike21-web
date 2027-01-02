import { ScrollScenes, SITE_CONTAINER } from '@modules/site'
import { ArrowLabel, chipStyles, Eyebrow, Glow } from '@shared/ui'
import Link from 'next/link'

import {
  BLOG_CATEGORIES,
  BLOG_PATH,
  type BlogPost,
  categoryHref,
  featuredPost,
  postsInCategory,
} from '../domain/post'
import { PostCard } from './PostCard'

/** Todo, then one chip per category, to move between the blog's pages. */
const CategoryChips = ({
  current,
}: {
  /** The category page being shown; none on the index. */
  readonly current?: string
}) => (
  <nav aria-label="Categorías del blog">
    <ul className="flex flex-wrap gap-3">
      <li>
        <Link
          href={BLOG_PATH}
          aria-current={current ? undefined : 'page'}
          className={chipStyles({ selected: !current })}
        >
          Todo
        </Link>
      </li>
      {BLOG_CATEGORIES.map((category) => (
        <li key={category.slug}>
          <Link
            href={categoryHref(category)}
            aria-current={current === category.slug ? 'page' : undefined}
            className={chipStyles({ selected: current === category.slug })}
          >
            {category.name}
          </Link>
        </li>
      ))}
    </ul>
  </nav>
)

/**
 * /blog: the latest entry first, then each category with its entries.
 * The blog stands on its own; social networks only bring visits to it.
 */
export const BlogIndexScreen = ({
  posts,
}: {
  readonly posts: readonly BlogPost[]
}) => {
  const featured = featuredPost(posts)
  return (
    <ScrollScenes>
      <section className="relative isolate overflow-hidden pt-36 pb-12 md:pt-44 md:pb-16">
        <div aria-hidden="true" className="-z-10">
          <Glow color="violet" className="top-40 -left-60 size-[900px]" />
          <Glow className="-top-40 left-[60%] size-[700px]" />
        </div>
        <div className={`${SITE_CONTAINER} flex flex-col gap-10`}>
          <div data-hero-text="" className="flex max-w-4xl flex-col gap-6">
            <Eyebrow>Blog</Eyebrow>
            <h1 className="font-display text-h2 font-light md:text-h1">
              Ideas y guías para que tu negocio{' '}
              <span className="text-gradient-luminous">funcione mejor</span>
            </h1>
            <p className="max-w-2xl text-body text-content-secondary md:text-body-lg">
              Guías prácticas para ordenar tu negocio, aparecer en Google,
              mejorar tu web y vender mejor. Cada una se lee en minutos y la
              puedes aplicar hoy, sin gastar.
            </p>
            <CategoryChips />
          </div>
          {featured ? (
            <div data-reveal="">
              <PostCard
                post={featured}
                list="blog_featured"
                featured
                priority
              />
            </div>
          ) : null}
        </div>
      </section>
      {BLOG_CATEGORIES.map((category) => {
        const entries = postsInCategory(posts, category).filter(
          (post) => post !== featured,
        )
        if (entries.length === 0) return null
        return (
          <section
            key={category.slug}
            aria-labelledby={`categoria-${category.slug}`}
            className="pb-24 md:pb-32"
          >
            <div className={`${SITE_CONTAINER} flex flex-col gap-8`}>
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="flex flex-col gap-3">
                  <h2
                    id={`categoria-${category.slug}`}
                    data-reveal=""
                    className="font-display text-h2 font-light"
                  >
                    {category.name}
                  </h2>
                  <p className="text-body text-content-secondary">
                    Paso a paso para resolver algo concreto de tu negocio.
                  </p>
                </div>
                <Link
                  href={categoryHref(category)}
                  className="text-note font-semibold text-cyan-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
                >
                  <ArrowLabel size={18}>
                    {`Ver todas las ${category.name.toLowerCase()}`}
                  </ArrowLabel>
                </Link>
              </div>
              <ul
                data-reveal-items=""
                className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
              >
                {entries.map((post) => (
                  <li key={post.slug}>
                    <PostCard post={post} list="blog_index" />
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )
      })}
    </ScrollScenes>
  )
}
