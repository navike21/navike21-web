import { Eyebrow } from '@shared/ui'
import Image from 'next/image'

import { SITE_CONTAINER } from '../siteLayout'

type HomeStat = { readonly value: string; readonly label: string }

export type HomeClient = {
  readonly name: string
  readonly logo: {
    readonly url: string
    readonly alt: string
    readonly width: number
    readonly height: number
  } | null
}

export type HomeTrustTexts = {
  readonly number: string
  readonly stats: readonly HomeStat[]
}

const MISSING_VALUE = '—'

const Stat = ({ stat }: { readonly stat: HomeStat }) => (
  <li
    data-reveal=""
    className="flex flex-col gap-3 border-t border-line-strong pt-7"
  >
    <span className="text-gradient-luminous font-display text-[72px] leading-[0.98] font-light tracking-[-3px] md:text-hero md:leading-[0.98]">
      {stat.value === '' ? MISSING_VALUE : stat.value}
    </span>
    <span className="max-w-80 text-body text-content-tertiary">
      {stat.value === '' ? `${stat.label} · dato por confirmar` : stat.label}
    </span>
  </li>
)

const ClientMark = ({ client }: { readonly client: HomeClient }) =>
  client.logo ? (
    <Image
      src={client.logo.url}
      alt={client.logo.alt || client.name}
      width={client.logo.width}
      height={client.logo.height}
      sizes="160px"
      className="h-9 w-auto object-contain opacity-70 brightness-0 invert"
    />
  ) : (
    <span className="font-display text-xl font-medium whitespace-nowrap text-content-tertiary">
      {client.name}
    </span>
  )

/** 06 · Confían en nosotros: figures and the clients with delivered work. */
export const HomeTrust = ({
  texts,
  clients,
}: {
  readonly texts: HomeTrustTexts
  readonly clients: readonly HomeClient[]
}) => (
  <section data-scene="trust" className="pt-20 pb-28 md:pt-30 md:pb-40">
    <div className={`${SITE_CONTAINER} flex flex-col gap-14 md:gap-18`}>
      <Eyebrow>{`${texts.number} — Confían en nosotros`}</Eyebrow>
      <ul className="grid gap-12 md:grid-cols-3 md:gap-6">
        {texts.stats.map((stat) => (
          <Stat key={stat.label} stat={stat} />
        ))}
      </ul>
      {clients.length > 0 ? (
        <ul
          aria-label="Clientes con trabajo entregado"
          className="flex flex-wrap items-center gap-x-12 gap-y-6"
        >
          {clients.map((client) => (
            <li key={client.name} data-reveal="">
              <ClientMark client={client} />
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  </section>
)
