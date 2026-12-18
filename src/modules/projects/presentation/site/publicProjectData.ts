import 'server-only'
import { connection } from 'next/server'
import { cache } from 'react'

import {
  getPublishedCase,
  listPublishedProjects,
} from '../../application/projectUseCases'
import { getPublicProjectDeps } from '../../composition'
import {
  imageIdsOf,
  imageLookup,
  toCard,
  toCase,
  type PublicCase,
  type PublicProjectCard,
} from './publicProjectView'

/** Published projects in the admin's order. Read on every request. */
export const loadProjectCards = cache(
  async (): Promise<readonly PublicProjectCard[]> => {
    await connection()
    const deps = getPublicProjectDeps()
    const projects = await listPublishedProjects(deps)
    const images = await deps.images.findByIds(
      imageIdsOf(projects.map((project) => project.content)),
    )
    const lookup = imageLookup(images)
    return projects.map((project) => toCard(project, lookup))
  },
)

/** One published case by its address, or null. */
export const loadCase = cache(
  async (slug: string): Promise<PublicCase | null> => {
    await connection()
    const deps = getPublicProjectDeps()
    const found = await getPublishedCase(deps, slug)
    if (!found) return null
    const contents = [
      found.project.content,
      ...(found.next ? [found.next.content] : []),
    ]
    const images = await deps.images.findByIds(imageIdsOf(contents))
    return toCase(found, imageLookup(images))
  },
)
