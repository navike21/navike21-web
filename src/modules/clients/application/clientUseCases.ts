import { err, ok, type Result } from '@shared/domain'

import { tidyClient, type Client, type ClientContent } from '../domain/client'
import type { ClientError } from '../domain/clientErrors'
import type {
  ClientMedia,
  ClientRepository,
  TestimonialRepository,
} from '../domain/clientPorts'
import {
  tidyTestimonial,
  type Testimonial,
  type TestimonialContent,
} from '../domain/testimonial'

export type ClientDeps = {
  readonly clients: ClientRepository
  readonly testimonials: TestimonialRepository
  readonly media: ClientMedia
}

export const CLIENTS_ADMIN_PATH = '/admin/clientes'

export const clientsAdminHref = (
  tab: 'clients' | 'testimonials',
): '/admin/clientes' | '/admin/clientes?pestana=testimonios' =>
  tab === 'clients'
    ? CLIENTS_ADMIN_PATH
    : `${CLIENTS_ADMIN_PATH}?pestana=testimonios`

/** True when the ids name every item once, and nothing else. */
const isCompleteOrder = (
  ids: readonly string[],
  items: readonly { readonly id: string }[],
): boolean => {
  const known = new Set(items.map((item) => item.id))
  return (
    ids.length === known.size &&
    new Set(ids).size === ids.length &&
    ids.every((id) => known.has(id))
  )
}

// Clients

export const listClients = (
  deps: Pick<ClientDeps, 'clients'>,
): Promise<readonly Client[]> => deps.clients.list()

export type SaveClientInput = {
  /** Null adds a new client at the end of the list. */
  readonly id: string | null
  readonly content: ClientContent
}

const syncLogo = (deps: ClientDeps, id: string, content: ClientContent) =>
  deps.media.syncReferences(
    id,
    content.logoMediaId
      ? [
          {
            mediaId: content.logoMediaId,
            label: `Cliente · ${content.name}`,
            href: CLIENTS_ADMIN_PATH,
          },
        ]
      : [],
  )

/** Saves and publishes at once: clients have no drafts, only the visible switch. */
export const saveClient = async (
  deps: ClientDeps,
  input: SaveClientInput,
): Promise<Result<void, ClientError>> => {
  const content = tidyClient(input.content)
  if (input.id && !(await deps.clients.findById(input.id))) {
    return err({ code: 'CLIENT_NOT_FOUND' })
  }
  if (content.logoMediaId) {
    const found = await deps.media.findExisting([content.logoMediaId])
    if (!found.has(content.logoMediaId)) return err({ code: 'MEDIA_NOT_FOUND' })
  }
  let id = input.id
  if (id) await deps.clients.update(id, content)
  else id = (await deps.clients.create(content)).id
  await syncLogo(deps, id, content)
  return ok(undefined)
}

export const setClientVisible = async (
  deps: Pick<ClientDeps, 'clients'>,
  input: { readonly id: string; readonly visible: boolean },
): Promise<Result<void, ClientError>> => {
  if (!(await deps.clients.findById(input.id))) {
    return err({ code: 'CLIENT_NOT_FOUND' })
  }
  await deps.clients.setVisible(input.id, input.visible)
  return ok(undefined)
}

export const reorderClients = async (
  deps: Pick<ClientDeps, 'clients'>,
  ids: readonly string[],
): Promise<Result<void, ClientError>> => {
  if (!isCompleteOrder(ids, await deps.clients.list())) {
    return err({ code: 'INVALID_ORDER' })
  }
  await deps.clients.reorder(ids)
  return ok(undefined)
}

/** Deletes the client and frees its logo in the library. */
export const deleteClient = async (
  deps: ClientDeps,
  id: string,
): Promise<Result<void, ClientError>> => {
  if (!(await deps.clients.findById(id))) {
    return err({ code: 'CLIENT_NOT_FOUND' })
  }
  await deps.media.syncReferences(id, [])
  await deps.clients.delete(id)
  return ok(undefined)
}

// Testimonials

export const listTestimonials = (
  deps: Pick<ClientDeps, 'testimonials'>,
): Promise<readonly Testimonial[]> => deps.testimonials.list()

export type SaveTestimonialInput = {
  readonly id: string | null
  readonly content: TestimonialContent
}

export const saveTestimonial = async (
  deps: Pick<ClientDeps, 'testimonials'>,
  input: SaveTestimonialInput,
): Promise<Result<void, ClientError>> => {
  const content = tidyTestimonial(input.content)
  if (content.quote === '') return err({ code: 'EMPTY_QUOTE' })
  if (!input.id) {
    await deps.testimonials.create(content)
    return ok(undefined)
  }
  if (!(await deps.testimonials.findById(input.id))) {
    return err({ code: 'TESTIMONIAL_NOT_FOUND' })
  }
  await deps.testimonials.update(input.id, content)
  return ok(undefined)
}

export const reorderTestimonials = async (
  deps: Pick<ClientDeps, 'testimonials'>,
  ids: readonly string[],
): Promise<Result<void, ClientError>> => {
  if (!isCompleteOrder(ids, await deps.testimonials.list())) {
    return err({ code: 'INVALID_ORDER' })
  }
  await deps.testimonials.reorder(ids)
  return ok(undefined)
}

export const deleteTestimonial = async (
  deps: Pick<ClientDeps, 'testimonials'>,
  id: string,
): Promise<Result<void, ClientError>> => {
  if (!(await deps.testimonials.findById(id))) {
    return err({ code: 'TESTIMONIAL_NOT_FOUND' })
  }
  await deps.testimonials.delete(id)
  return ok(undefined)
}
