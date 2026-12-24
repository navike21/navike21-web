import { ArrowLabel, Eyebrow } from '@shared/ui'
import type { Route } from 'next'
import Link from 'next/link'
import type { ReactNode } from 'react'

type NextCaseLinkProps = {
  readonly href: Route<`/proyectos/${string}`>
  readonly title: string
  /** The blurred cover and its veils, drawn behind the title. */
  readonly children: ReactNode
}

/**
 * "Siguiente caso": at rest only the project's name shows. On hover or focus
 * the name slides left while the long arrow draws on its right, as every
 * arrow of the site does.
 */
export const NextCaseLink = ({ href, title, children }: NextCaseLinkProps) => (
  <Link
    href={href}
    className="group relative isolate flex h-105 items-center justify-center overflow-hidden focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-cyan-300 md:h-140"
  >
    {children}
    <span className="flex flex-col items-center gap-5 px-6 text-center">
      <Eyebrow>Siguiente caso</Eyebrow>
      <span className="flex justify-center gap-[0.3em] font-display text-h2 font-light md:text-h1 xl:text-[88px] xl:leading-[1.04] xl:tracking-[-4px]">
        <ArrowLabel shape="wide" arrowClassName="h-[0.42em] w-[0.84em]">
          {/* As a flex item the name is a block as tall as its line, and the
              gradient is clipped to that box: the padding gives letters like
              g room below it, and the margin keeps the layout the same. */}
          <span className="-mb-[0.2em] text-gradient-luminous pb-[0.2em]">
            {title}
          </span>
        </ArrowLabel>
      </span>
    </span>
  </Link>
)
