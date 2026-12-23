import 'server-only'
import { requireUser } from '@modules/auth'
import { getMediaCatalog } from '@modules/media'
import { readAppEnv } from '@shared/infrastructure/config'
import { ChevronRightIcon, InfoIcon } from '@shared/ui'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { listServices, serviceAdminHref } from '../application/serviceUseCases'
import { getServiceDeps } from '../composition'
import {
  contentOf,
  isServiceKey,
  serviceNumber,
  servicePath,
  type Service,
} from '../domain/service'
import { ServiceEditor } from './ServiceEditor'

const LIMA = 'America/Lima'
const day = new Intl.DateTimeFormat('es-PE', {
  day: 'numeric',
  month: 'short',
  timeZone: LIMA,
})
const dayKey = new Intl.DateTimeFormat('en-CA', { timeZone: LIMA })

/** "Actualizado hoy" or "Actualizado 2 dic", in Lima time. */
const updatedLabel = (date: Date, now: Date): string =>
  dayKey.format(date) === dayKey.format(now)
    ? 'Actualizado hoy'
    : `Actualizado ${day.format(date).replace('.', '')}`

const ServiceList = ({
  services,
  selected,
  now,
}: {
  readonly services: readonly Service[]
  readonly selected: Service
  readonly now: Date
}) => (
  <nav aria-label="Servicios" className="flex flex-col gap-3">
    {services.map((service) => {
      const isSelected = service.key === selected.key
      return (
        <Link
          key={service.key}
          href={serviceAdminHref(service.key)}
          aria-current={isSelected ? 'page' : undefined}
          className={`flex items-center gap-4 rounded-card border px-5 py-4 transition-colors ${
            isSelected
              ? 'border-line-focus bg-surface-selection'
              : 'border-line-subtle bg-surface-panel hover:border-line-base'
          }`}
        >
          <span
            className={`font-mono text-admin-label ${isSelected ? 'text-content-accent' : 'text-content-tertiary'}`}
          >
            {serviceNumber(service.position)}
          </span>
          <span className="flex flex-1 flex-col gap-0.5">
            <span className="text-admin-body text-content-primary">
              {service.name}
            </span>
            <span className="text-admin-small text-content-tertiary">
              {updatedLabel(service.updatedAt, now)}
            </span>
          </span>
          <ChevronRightIcon
            width={16}
            height={16}
            className={
              isSelected ? 'text-content-accent' : 'text-content-tertiary'
            }
          />
        </Link>
      )
    })}
    <p className="flex gap-2 rounded-card border border-dashed border-line-subtle px-4 py-3 text-admin-small text-content-secondary">
      <InfoIcon width={16} height={16} className="mt-0.5 shrink-0" />
      Los servicios son fijos: se editan, no se crean ni se borran.
    </p>
  </nav>
)

type ServicesScreenProps = {
  readonly searchParams: Record<string, string | string[] | undefined>
}

/** /admin/servicios: the four services on the left, the chosen one on the right. */
export const ServicesScreen = async ({ searchParams }: ServicesScreenProps) => {
  await requireUser()
  const [services, media] = await Promise.all([
    listServices(getServiceDeps()),
    getMediaCatalog().listAll(),
  ])
  const param = searchParams['servicio']
  const wanted = isServiceKey(param) ? param : null
  const selected =
    services.find((service) => service.key === wanted) ?? services[0]
  if (!selected) notFound()
  const now = new Date()

  return (
    <ServiceEditor
      key={`${selected.key}-${selected.updatedAt.getTime()}`}
      serviceKey={selected.key}
      number={serviceNumber(selected.position)}
      content={contentOf(selected)}
      publicUrl={new URL(servicePath(selected.slug), readAppEnv().appUrl).href}
      list={<ServiceList services={services} selected={selected} now={now} />}
      choices={media.map((asset) => ({
        id: asset.id,
        url: asset.url,
        filename: asset.filename,
        altText: asset.altText,
        width: asset.width,
        height: asset.height,
      }))}
    />
  )
}
