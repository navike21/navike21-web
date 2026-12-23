import { loadPublicSiteSettings } from '@modules/settings'
import { ArrowRightIcon, buttonStyles, Eyebrow } from '@shared/ui'

import { mailtoUrl, whatsappUrl } from '../domain/siteInfo'
import { StatusFrame } from './StatusFrame'

const LIMA_TIME = new Intl.DateTimeFormat('es-PE', {
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
  timeZone: 'America/Lima',
})
const LIMA_DAY = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Lima' })

/** "hoy, 9:30 p. m." or "19 de dic., 9:30 p. m." in Lima time. */
const formatReturnTime = (until: Date, now: Date): string => {
  const time = LIMA_TIME.format(until).replaceAll('\u00a0', ' ')
  if (LIMA_DAY.format(until) === LIMA_DAY.format(now)) return `hoy, ${time}`
  const day = new Intl.DateTimeFormat('es-PE', {
    day: 'numeric',
    month: 'long',
    timeZone: 'America/Lima',
  }).format(until)
  return `${day}, ${time}`
}

type MaintenanceScreenProps = {
  /** Estimated return; the pill only shows when it is set. */
  readonly until: Date | null
  readonly now: Date
}

/** What every public page shows while the site is in maintenance. */
export const MaintenanceScreen = async ({
  until,
  now,
}: MaintenanceScreenProps) => {
  const contact = await loadPublicSiteSettings()
  const instagram = contact.social.find(
    (social) => social.network === 'instagram',
  )
  return (
    <StatusFrame contact={contact}>
      <Eyebrow>Mantenimiento en curso</Eyebrow>
      <h1 className="font-display text-[38px] leading-[1.08] font-light tracking-[-1px] md:text-[80px] md:leading-[0.98] md:tracking-[-4px]">
        <span className="text-gradient-luminous">Estamos mejorando</span>{' '}
        navike21.
      </h1>
      <p className="max-w-150 text-body text-content-secondary md:text-body-lg">
        Volvemos en unos minutos. Tus datos están a salvo y no tienes que hacer
        nada.
      </p>
      {until && until > now ? (
        <p className="flex items-center gap-2.5 rounded-full border border-white/12 bg-white/4 py-2.5 pr-5 pl-4 text-[15px] text-content-primary/85">
          <span
            aria-hidden="true"
            className="size-3 rounded-full bg-amber-400"
          />
          <span>
            Regreso estimado:{' '}
            <strong className="font-semibold">
              {formatReturnTime(until, now)}
            </strong>{' '}
            <span className="hidden md:inline">(hora de Lima)</span>
          </span>
        </p>
      ) : null}
      <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
        <a
          href={whatsappUrl(contact.whatsappNumber)}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonStyles({ size: 'lg' })}
        >
          Escríbenos
          <ArrowRightIcon width={20} height={20} />
        </a>
        {instagram ? (
          <a
            href={instagram.href}
            target="_blank"
            rel="noopener noreferrer"
            className={`${buttonStyles({ variant: 'secondary', size: 'lg' })} bg-white/4`}
          >
            Ver Instagram
            <ArrowRightIcon width={20} height={20} />
          </a>
        ) : null}
      </div>
      <p className="max-w-150 text-note text-content-secondary">
        Si es urgente, escríbenos a{' '}
        <a
          href={mailtoUrl(contact.email)}
          className="underline-offset-4 hover:text-content-primary hover:underline"
        >
          {contact.email}
        </a>{' '}
        y te respondemos apenas volvamos.
      </p>
    </StatusFrame>
  )
}
