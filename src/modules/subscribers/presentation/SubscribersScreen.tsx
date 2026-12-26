import 'server-only'
import { canManageUsers, requireUser } from '@modules/auth'
import { hasLaunched } from '@shared/infrastructure/config'
import { DeleteButton, LockIcon, SearchIcon } from '@shared/ui'

import { getLaunchNoticeStatus } from '../application/launchNoticeUseCases'
import { listSubscribers } from '../application/subscriberUseCases'
import { getSubscriberDeps } from '../composition'
import { SUBSCRIBER_LIMITS } from '../domain/subscriber'
import { LaunchNoticeCard } from './LaunchNoticeCard'
import { deleteSubscriberAction } from './subscriberActions'
import { formatConsentDate, SOURCE_LABELS } from './subscriberLabels'

const headerClassName =
  'px-5 py-3 text-left font-mono text-admin-label font-medium text-content-tertiary uppercase'
const cellClassName = 'px-5 py-4 text-admin-body'

type SubscribersScreenProps = {
  readonly searchParams: Record<string, string | string[] | undefined>
}

const searchOf = (value: string | string[] | undefined): string =>
  (typeof value === 'string' ? value : '')
    .trim()
    .slice(0, SUBSCRIBER_LIMITS.search)

const countLabel = (total: number, shown: number): string => {
  const people = `${total} ${total === 1 ? 'suscriptor' : 'suscriptores'}`
  return shown === total ? people : `${people} · mostrando ${shown}`
}

/** Admin list at /admin/suscriptores: people who left their email. */
export const SubscribersScreen = async ({
  searchParams,
}: SubscribersScreenProps) => {
  const user = await requireUser()
  const isAdmin = canManageUsers(user.role)
  const canDelete = isAdmin
  const search = searchOf(searchParams['q'])
  const deps = getSubscriberDeps()
  const [{ subscribers, total }, notice] = await Promise.all([
    listSubscribers(deps, { search }),
    isAdmin ? getLaunchNoticeStatus(deps) : null,
  ])

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <p className="font-mono text-admin-label text-content-tertiary uppercase">
          Contactos
        </p>
        <h1 className="font-display text-admin-title font-light">
          Suscriptores
        </h1>
        <p className="text-admin-body text-content-secondary">
          Personas que dejaron su correo en la web. Solo se guardan quienes
          aceptaron recibir noticias.
        </p>
      </header>

      {notice ? (
        <LaunchNoticeCard
          total={notice.total}
          sent={notice.sent}
          launched={hasLaunched(new Date())}
        />
      ) : null}

      <form
        aria-label="Buscar suscriptores"
        className="flex h-10 w-80 items-center gap-2.5 rounded-full border border-line-subtle bg-surface-field px-3.5 focus-within:border-line-focus"
      >
        <SearchIcon width={16} height={16} className="text-content-tertiary" />
        <label htmlFor="subscribers-search" className="sr-only">
          Buscar suscriptores
        </label>
        <input
          id="subscribers-search"
          name="q"
          type="search"
          defaultValue={search}
          maxLength={SUBSCRIBER_LIMITS.search}
          placeholder="Buscar por correo o nombre"
          className="h-full w-full bg-transparent text-admin-body text-content-primary placeholder:text-content-tertiary focus:outline-none"
        />
      </form>

      <div className="overflow-x-auto rounded-card border border-line-subtle bg-surface-panel">
        {subscribers.length === 0 ? (
          <p className="px-6 py-10 text-center text-admin-body text-content-secondary">
            {search === ''
              ? 'Todavía nadie dejó su correo. Aparecerán aquí quienes se anoten en la página En construcción.'
              : 'No hay suscriptores que coincidan con tu búsqueda.'}
          </p>
        ) : (
          <table className="w-full min-w-[760px] border-collapse">
            <thead className="bg-surface-field">
              <tr>
                <th scope="col" className={headerClassName}>
                  Correo
                </th>
                <th scope="col" className={headerClassName}>
                  Nombre
                </th>
                <th scope="col" className={headerClassName}>
                  Origen
                </th>
                <th scope="col" className={headerClassName}>
                  Aceptó el
                </th>
                {canDelete ? (
                  <th scope="col" className={headerClassName}>
                    <span className="sr-only">Acciones</span>
                  </th>
                ) : null}
              </tr>
            </thead>
            <tbody>
              {subscribers.map((subscriber) => (
                <tr key={subscriber.id} className="border-t border-line-subtle">
                  <td className={`${cellClassName} font-medium`}>
                    {subscriber.email}
                  </td>
                  <td className={`${cellClassName} text-content-secondary`}>
                    {subscriber.name ?? 'Sin nombre'}
                  </td>
                  <td className={`${cellClassName} text-content-secondary`}>
                    {SOURCE_LABELS[subscriber.source]}
                  </td>
                  <td
                    className={`${cellClassName} font-mono text-admin-small text-content-secondary`}
                  >
                    {formatConsentDate(subscriber.consentAt)}
                  </td>
                  {canDelete ? (
                    <td className="px-5 py-2 text-right">
                      <DeleteButton
                        id={subscriber.id}
                        action={deleteSubscriberAction}
                        accessibleLabel={`Borrar ${subscriber.email}`}
                        title={`¿Borrar ${subscriber.email}?`}
                        detail="Se borra para siempre de la lista. Hazlo después del aviso del lanzamiento o si la persona lo pide."
                      />
                    </td>
                  ) : null}
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <p className="border-t border-line-subtle px-5 py-3 text-admin-small text-content-tertiary">
          {countLabel(total, subscribers.length)}
        </p>
      </div>

      <p className="flex items-center gap-2.5 rounded-field border border-line-subtle px-4 py-3 text-admin-small text-content-secondary">
        <LockIcon width={16} height={16} className="shrink-0" />
        Son datos personales (Ley 29733). Úsalos solo para el aviso del
        lanzamiento que prometimos y bórralos después de enviarlo.
      </p>
    </div>
  )
}
