import { ScrollScenes, SITE_CONTAINER } from '@modules/site'
import { Eyebrow, Glow } from '@shared/ui'

import type { BlogPost } from '../domain/post'
import { PostCard } from './PostCard'

/**
 * /blog: every guide of navike21's blog in one place. The blog stands on
 * its own; social networks only bring visits to it.
 */
export const BlogIndexScreen = ({
  posts,
}: {
  readonly posts: readonly BlogPost[]
}) => (
  <ScrollScenes>
    <section className="relative isolate overflow-hidden pt-36 pb-12 md:pt-44 md:pb-16">
      <div aria-hidden="true" className="-z-10">
        <Glow color="violet" className="top-40 -left-60 size-[900px]" />
        <Glow className="-top-40 left-[60%] size-[700px]" />
      </div>
      <div
        data-hero-text=""
        className={`${SITE_CONTAINER} flex max-w-4xl flex-col gap-6`}
      >
        <Eyebrow>Blog · Guías gratis</Eyebrow>
        <h1 className="font-display text-h2 font-light md:text-h1">
          Guías para que tu negocio{' '}
          <span className="text-gradient-luminous">funcione mejor</span>
        </h1>
        <p className="max-w-2xl text-body text-content-secondary md:text-body-lg">
          Guías prácticas para ordenar tu negocio, aparecer en Google, mejorar
          tu web y vender mejor. Cada una se lee en unos minutos y la puedes
          aplicar hoy, sin gastar.
        </p>
      </div>
    </section>
    <section aria-label="Guías" className="pb-24 md:pb-32">
      <ul
        data-reveal-items=""
        className={`${SITE_CONTAINER} grid gap-6 md:grid-cols-2 lg:grid-cols-3`}
      >
        {posts.map((post, index) => (
          <li key={post.slug}>
            <PostCard post={post} priority={index < 3} list="blog_index" />
          </li>
        ))}
      </ul>
    </section>
  </ScrollScenes>
)
