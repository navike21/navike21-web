import type { Route } from 'next'

import {
  cardMediaIdOf,
  mediaUsesOf,
  type ProjectCategory,
  type ProjectContent,
  type ProjectSection,
  type PublishedProject,
  type SolutionSection,
} from '../../domain/project'
import type { ProjectImage } from '../../domain/projectPorts'

export type PublicImage = {
  readonly url: string
  readonly alt: string
  readonly width: number
  readonly height: number
}

export type ImageLookup = (id: string | null) => PublicImage | null

export const imageLookup = (images: readonly ProjectImage[]): ImageLookup => {
  const byId = new Map(images.map((image) => [image.id, image]))
  return (id) => {
    const image = id ? byId.get(id) : undefined
    return image
      ? {
          url: image.url,
          alt: image.altText,
          width: image.width,
          height: image.height,
        }
      : null
  }
}

export const imageIdsOf = (
  contents: readonly ProjectContent[],
): readonly string[] => [
  ...new Set(
    contents.flatMap((content) =>
      mediaUsesOf(content).map((use) => use.mediaId),
    ),
  ),
]

export type PublicProjectCard = {
  readonly id: string
  readonly href: Route<`/proyectos/${string}`>
  readonly title: string
  /** "E-commerce · 2021–2025" */
  readonly label: string
  readonly summary: string
  readonly category: ProjectCategory
  readonly featured: boolean
  readonly image: PublicImage | null
  /** Shown over the image, only when the image is the cover. */
  readonly logo: PublicImage | null
}

const yearsOf = (content: ProjectContent, separator: string): string =>
  content.yearTo && content.yearTo !== content.yearFrom
    ? `${content.yearFrom}${separator}${content.yearTo}`
    : String(content.yearFrom)

const hrefOf = (content: ProjectContent): Route<`/proyectos/${string}`> =>
  `/proyectos/${content.slug}`

export const toCard = (
  project: PublishedProject,
  image: ImageLookup,
): PublicProjectCard => {
  const { content } = project
  return {
    id: project.id,
    href: hrefOf(content),
    title: content.title,
    label: [content.workType, yearsOf(content, '–')]
      .filter((part) => part !== '')
      .join(' · '),
    summary: content.summary,
    category: content.category,
    featured: project.featured,
    image: image(cardMediaIdOf(content)),
    logo: content.coverMediaId ? image(content.logoMediaId) : null,
  }
}

export type CaseSolution = Omit<SolutionSection, 'mediaId'> & {
  readonly image: PublicImage | null
}

export type CaseSection =
  | Exclude<ProjectSection, SolutionSection>
  | CaseSolution

export type CaseFact = {
  readonly label: string
  readonly value: string
  readonly href?: string
}

export type PublicCase = {
  readonly card: PublicProjectCard
  readonly number: number
  readonly cover: PublicImage | null
  readonly facts: readonly CaseFact[]
  readonly sections: readonly CaseSection[]
  readonly gallery: readonly PublicImage[]
  readonly next: PublicProjectCard | null
  readonly seoTitle: string
  readonly seoDescription: string
}

const toSection = (
  section: ProjectSection,
  image: ImageLookup,
): CaseSection => {
  if (section.kind !== 'solution') return section
  const { mediaId, ...rest } = section
  return { ...rest, image: image(mediaId) }
}

const factsOf = (content: ProjectContent): readonly CaseFact[] => [
  ...(content.client === ''
    ? []
    : [{ label: 'Cliente', value: content.client }]),
  ...(content.workType === ''
    ? []
    : [{ label: 'Servicio', value: content.workType }]),
  { label: 'Años', value: yearsOf(content, ' a ') },
  ...(content.siteUrl
    ? [{ label: 'Enlace', value: 'Ver sitio', href: content.siteUrl }]
    : []),
]

export const toCase = (
  found: {
    readonly project: PublishedProject
    readonly number: number
    readonly next: PublishedProject | null
  },
  image: ImageLookup,
): PublicCase => {
  const { content } = found.project
  return {
    card: toCard(found.project, image),
    number: found.number,
    cover: image(content.coverMediaId) ?? image(cardMediaIdOf(content)),
    facts: factsOf(content),
    sections: content.sections.map((section) => toSection(section, image)),
    gallery: content.galleryMediaIds.flatMap((id) => {
      const picture = image(id)
      return picture ? [picture] : []
    }),
    next: found.next ? toCard(found.next, image) : null,
    seoTitle: content.seoTitle || content.title,
    seoDescription: content.seoDescription || content.summary,
  }
}
