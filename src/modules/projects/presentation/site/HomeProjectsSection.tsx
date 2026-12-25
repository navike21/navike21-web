import 'server-only'
import {
  HighlightedText,
  HorizontalLane,
  LightUpWords,
  SITE_CONTAINER,
} from '@modules/site'
import {
  ArrowLabel,
  buttonStyles,
  Eyebrow,
  Glow,
  SharedElement,
} from '@shared/ui'
import Image from 'next/image'
import Link from 'next/link'

import { CoverLogo } from './CoverLogo'
import { loadProjectCards } from './publicProjectData'
import type { PublicProjectCard } from './publicProjectView'

/** Featured projects first, then the rest, each group in the admin's order. */
const homeProjectOrder = (
  cards: readonly PublicProjectCard[],
): readonly PublicProjectCard[] => [
  ...cards.filter((card) => card.featured),
  ...cards.filter((card) => !card.featured),
]

const ProjectSlide = ({
  card,
  first,
}: {
  readonly card: PublicProjectCard
  readonly first: boolean
}) => (
  <li className="w-[min(86vw,1200px)] snap-start lg:w-[min(86vw,1200px,calc((100svh-15rem)*16/9))]">
    <Link
      href={card.href}
      data-grow={first ? '' : undefined}
      className="group relative flex aspect-[4/5] overflow-hidden rounded-card border border-line-subtle bg-night-900 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-cyan-300 sm:aspect-16/9"
    >
      {card.image ? (
        <SharedElement kind="project-cover" id={card.id}>
          <Image
            src={card.image.url}
            alt={card.image.alt}
            fill
            sizes="(min-width: 1440px) 1200px, 86vw"
            className="object-cover transition-transform duration-(--duration-sheen) ease-out-soft group-hover:scale-[1.03] motion-reduce:transform-none"
          />
        </SharedElement>
      ) : null}
      <SharedElement kind="project-logo" id={card.id}>
        <CoverLogo logo={card.logo} className="max-sm:top-[38%]" />
      </SharedElement>
      <span
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-b from-night-950/0 to-night-950/95"
      />
      <span className="absolute inset-x-4 bottom-4 flex max-w-120 flex-col gap-2.5 rounded-[20px] border border-line-strong bg-white/6 px-6 py-5 backdrop-blur-xl sm:inset-x-8 sm:bottom-8 sm:px-7 sm:py-6">
        {card.label === '' ? null : (
          <span className="font-mono text-label text-cyan-300">
            {card.label}
          </span>
        )}
        <span className="font-display text-h4 font-semibold">{card.title}</span>
        <span className="text-body text-content-secondary">{card.summary}</span>
      </span>
    </Link>
  </li>
)

/** Published projects for Inicio, featured first. */
export const loadHomeProjects = async (): Promise<
  readonly PublicProjectCard[]
> => homeProjectOrder(await loadProjectCards())

type HomeProjectsSectionProps = {
  readonly number: string
  readonly title: string
  readonly cards: readonly PublicProjectCard[]
}

/** Inicio · 05 Proyectos. Shows nothing until a project is published. */
export const HomeProjectsSection = ({
  number,
  title,
  cards,
}: HomeProjectsSectionProps) => {
  if (cards.length === 0) return null
  return (
    <section
      aria-labelledby="inicio-proyectos"
      className="relative isolate overflow-hidden pt-24 pb-24 md:pt-40 md:pb-30"
    >
      <Glow color="violet" className="top-50 left-75 size-[1300px]" />
      <div className={`${SITE_CONTAINER} flex flex-col gap-12 md:gap-18`}>
        <div className="flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
          <div data-reveal="" className="flex flex-col gap-7">
            <Eyebrow>{`${number} — Proyectos`}</Eyebrow>
            <h2
              id="inicio-proyectos"
              className="max-w-205 font-display text-[40px] leading-[1.06] font-light tracking-[-1.5px] md:text-h1"
            >
              <LightUpWords>
                <HighlightedText text={title} phrases={['reales']} byWord />
              </LightUpWords>
            </h2>
          </div>
          <Link
            href="/proyectos"
            className={`${buttonStyles({ variant: 'secondary', size: 'lg' })} w-fit bg-white/4`}
          >
            <ArrowLabel size={20}>Ver todos los proyectos</ArrowLabel>
          </Link>
        </div>
        <HorizontalLane label="Proyectos" count={cards.length}>
          {cards.map((card, index) => (
            <ProjectSlide key={card.id} card={card} first={index === 0} />
          ))}
        </HorizontalLane>
      </div>
    </section>
  )
}
