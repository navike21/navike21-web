'use server'

import { requireUser } from '@modules/auth'
import type { FormState } from '@shared/ui'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { z } from 'zod'

import {
  createDraftProject,
  deleteProject,
  reorderProjects,
  saveProject,
  setProjectFeatured,
  unpublishProject,
} from '../application/projectUseCases'
import { getProjectDeps } from '../composition'
import type { ProjectError } from '../domain/projectErrors'
import { projectContentSchema } from './projectSchemas'

const PROJECTS_PATH = '/admin/proyectos'

const MISSING_LABELS = {
  title: 'el título',
  summary: 'el resumen',
  cover: 'una portada o una foto en la galería',
} as const

const SIMPLE_MESSAGES: Record<
  Exclude<ProjectError['code'], 'INCOMPLETE'>,
  string
> = {
  PROJECT_NOT_FOUND: 'Ese proyecto ya no existe. Vuelve a la lista.',
  SLUG_TAKEN: 'Otro proyecto ya usa esa dirección web. Cámbiala.',
  SLUG_LOCKED: 'La dirección web no cambia después de publicar.',
  MEDIA_NOT_FOUND:
    'Una de las imágenes ya no está en la biblioteca. Elige otra.',
  INVALID_ORDER: 'La lista cambió mientras la ordenabas. Recarga la página.',
}

const errorMessage = (error: ProjectError): string =>
  error.code === 'INCOMPLETE'
    ? `Para publicar falta ${error.missing.map((field) => MISSING_LABELS[field]).join(', ')}.`
    : SIMPLE_MESSAGES[error.code]

const refresh = (id?: string) => {
  revalidatePath(PROJECTS_PATH)
  if (id) revalidatePath(`${PROJECTS_PATH}/${id}`)
  revalidatePath('/proyectos', 'layout')
}

export const createProjectAction = async (): Promise<void> => {
  await requireUser()
  const project = await createDraftProject(getProjectDeps())
  refresh()
  redirect(`${PROJECTS_PATH}/${project.id}`)
}

const saveSchema = z.object({
  id: z.uuid(),
  intent: z.enum(['draft', 'publish']),
  content: z.string().max(200_000),
})

const parseJson = (value: string): unknown => {
  try {
    return JSON.parse(value)
  } catch {
    return null
  }
}

export const saveProjectAction = async (
  _previous: FormState,
  formData: FormData,
): Promise<FormState> => {
  await requireUser()
  const form = saveSchema.safeParse(Object.fromEntries(formData))
  if (!form.success) {
    return { status: 'error', message: 'No pudimos leer el formulario.' }
  }
  const content = projectContentSchema.safeParse(parseJson(form.data.content))
  if (!content.success) {
    return {
      status: 'error',
      message: 'Revisa los campos marcados.',
      fieldErrors: Object.fromEntries(
        content.error.issues.map((issue) => [
          issue.path.join('.'),
          issue.message,
        ]),
      ),
    }
  }

  const publish = form.data.intent === 'publish'
  const result = await saveProject(getProjectDeps(), {
    id: form.data.id,
    content: content.data,
    publish,
  })
  refresh(form.data.id)
  if (!result.ok)
    return { status: 'error', message: errorMessage(result.error) }
  return {
    status: 'success',
    message: publish ? 'Cambios publicados.' : 'Borrador guardado.',
  }
}

const targetSchema = z.object({ id: z.uuid() })

export const unpublishProjectAction = async (
  _previous: FormState,
  formData: FormData,
): Promise<FormState> => {
  await requireUser()
  const parsed = targetSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return { status: 'error', message: 'Proyecto inválido.' }
  const result = await unpublishProject(getProjectDeps(), parsed.data.id)
  refresh(parsed.data.id)
  return result.ok
    ? { status: 'success', message: 'El proyecto volvió a borrador.' }
    : { status: 'error', message: errorMessage(result.error) }
}

const featuredSchema = targetSchema.extend({
  featured: z.enum(['true', 'false']).transform((value) => value === 'true'),
})

export const setFeaturedAction = async (formData: FormData): Promise<void> => {
  await requireUser()
  const parsed = featuredSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return
  await setProjectFeatured(getProjectDeps(), parsed.data)
  refresh(parsed.data.id)
}

export const reorderProjectsAction = async (
  ids: readonly string[],
): Promise<FormState> => {
  await requireUser()
  const parsed = z.array(z.uuid()).max(500).safeParse(ids)
  if (!parsed.success) return { status: 'error', message: 'Orden inválido.' }
  const result = await reorderProjects(getProjectDeps(), parsed.data)
  refresh()
  return result.ok
    ? { status: 'success', message: 'Orden guardado.' }
    : { status: 'error', message: errorMessage(result.error) }
}

export const deleteProjectAction = async (
  _previous: FormState,
  formData: FormData,
): Promise<FormState> => {
  await requireUser()
  const parsed = targetSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return { status: 'error', message: 'Proyecto inválido.' }
  const result = await deleteProject(getProjectDeps(), parsed.data.id)
  if (!result.ok)
    return { status: 'error', message: errorMessage(result.error) }
  refresh()
  return redirect(PROJECTS_PATH)
}
