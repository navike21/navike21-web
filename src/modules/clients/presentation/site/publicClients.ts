import 'server-only'
import { getMediaCatalog, type MediaAsset } from '@modules/media'
import { connection } from 'next/server'
import { cache } from 'react'

import { listClients } from '../../application/clientUseCases'
import { getClientDeps } from '../../composition'
import type { Client } from '../../domain/client'

export type PublicClient = {
  readonly name: string
  readonly logo: {
    readonly url: string
    readonly alt: string
    readonly width: number
    readonly height: number
  } | null
}

type LogoAsset = Pick<MediaAsset, 'id' | 'url' | 'altText' | 'width' | 'height'>

/** Visible clients in the admin's order, each with its logo when it has one. */
export const toPublicClients = (
  clients: readonly Client[],
  logos: readonly LogoAsset[],
): readonly PublicClient[] => {
  const byId = new Map(logos.map((logo) => [logo.id, logo]))
  return clients
    .filter((client) => client.visible)
    .map((client) => {
      const logo = client.logoMediaId ? byId.get(client.logoMediaId) : undefined
      return {
        name: client.name,
        logo: logo
          ? {
              url: logo.url,
              alt: logo.altText,
              width: logo.width,
              height: logo.height,
            }
          : null,
      }
    })
}

/** The clients of «Confían en nosotros». Read on every request. */
export const loadPublicClients = cache(
  async (): Promise<readonly PublicClient[]> => {
    await connection()
    const clients = await listClients(getClientDeps())
    const ids = clients.flatMap((client) =>
      client.visible && client.logoMediaId ? [client.logoMediaId] : [],
    )
    const logos = ids.length > 0 ? await getMediaCatalog().findByIds(ids) : []
    return toPublicClients(clients, logos)
  },
)
