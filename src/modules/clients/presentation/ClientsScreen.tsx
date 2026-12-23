import 'server-only'
import { requireUser } from '@modules/auth'
import { getMediaCatalog } from '@modules/media'
import Link from 'next/link'

import {
  clientsAdminHref,
  listClients,
  listTestimonials,
} from '../application/clientUseCases'
import { getClientDeps } from '../composition'
import { contentOfClient, siteLabel } from '../domain/client'
import { contentOfTestimonial } from '../domain/testimonial'
import { ClientsBoard } from './ClientsBoard'
import { TestimonialsBoard } from './TestimonialsBoard'

type Tab = 'clients' | 'testimonials'

const ScreenTabs = ({
  current,
  counts,
}: {
  readonly current: Tab
  readonly counts: Readonly<Record<Tab, number>>
}) => (
  <nav
    aria-label="Secciones"
    className="flex gap-7 border-b border-line-subtle"
  >
    {(
      [
        ['clients', 'Clientes'],
        ['testimonials', 'Testimonios'],
      ] as const
    ).map(([tab, label]) => {
      const active = tab === current
      return (
        <Link
          key={tab}
          href={clientsAdminHref(tab)}
          aria-current={active ? 'page' : undefined}
          className={`-mb-px border-b-2 pt-2.5 pb-2.5 text-admin-body font-medium whitespace-nowrap ${active ? 'border-line-focus text-content-primary' : 'border-transparent text-content-tertiary hover:text-content-primary'}`}
        >
          {label} · {counts[tab]}
        </Link>
      )
    })}
  </nav>
)

type ClientsScreenProps = {
  readonly searchParams: Record<string, string | string[] | undefined>
}

/** /admin/clientes: client logos, and testimonials in the second tab. */
export const ClientsScreen = async ({ searchParams }: ClientsScreenProps) => {
  await requireUser()
  const tab: Tab =
    searchParams['pestana'] === 'testimonios' ? 'testimonials' : 'clients'
  const deps = getClientDeps()
  const [clients, testimonials, media] = await Promise.all([
    listClients(deps),
    listTestimonials(deps),
    tab === 'clients' ? getMediaCatalog().listAll() : Promise.resolve([]),
  ])
  const tabs = (
    <ScreenTabs
      current={tab}
      counts={{ clients: clients.length, testimonials: testimonials.length }}
    />
  )

  if (tab === 'testimonials') {
    return (
      <TestimonialsBoard
        tabs={tabs}
        testimonials={testimonials.map((testimonial) => ({
          id: testimonial.id,
          ...contentOfTestimonial(testimonial),
        }))}
        companies={clients.map((client) => client.name)}
      />
    )
  }

  const choices = media.map((asset) => ({
    id: asset.id,
    url: asset.url,
    filename: asset.filename,
    altText: asset.altText,
    width: asset.width,
    height: asset.height,
  }))
  const byId = new Map(choices.map((choice) => [choice.id, choice]))
  return (
    <ClientsBoard
      tabs={tabs}
      choices={choices}
      clients={clients.map((client) => ({
        id: client.id,
        ...contentOfClient(client),
        visible: client.visible,
        siteLabel: siteLabel(client.siteUrl),
        logo: client.logoMediaId
          ? (byId.get(client.logoMediaId) ?? null)
          : null,
      }))}
    />
  )
}
