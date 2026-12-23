import type { ReactNode } from 'react'

type ScreenHeaderProps = {
  readonly description: string
  /** The add button of the current tab. */
  readonly action: ReactNode
}

export const ScreenHeader = ({ description, action }: ScreenHeaderProps) => (
  <header className="flex flex-wrap items-end justify-between gap-6">
    <div className="flex max-w-2xl flex-col gap-2">
      <p className="font-mono text-admin-label text-content-tertiary uppercase">
        Contenido
      </p>
      <h1 className="font-display text-admin-title font-light">
        Clientes y testimonios
      </h1>
      <p className="text-admin-body text-content-secondary">{description}</p>
    </div>
    {action}
  </header>
)
