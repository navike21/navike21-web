import type { ReactNode } from 'react'

type SettingsSectionProps = {
  readonly title: string
  readonly description: string
  readonly children: ReactNode
}

/** A settings block: title and note on the left, its card on the right. */
export const SettingsSection = ({
  title,
  description,
  children,
}: SettingsSectionProps) => (
  <section className="grid gap-4 lg:grid-cols-[300px_1fr] lg:gap-10">
    <div className="flex flex-col gap-1.5">
      <h2 className="font-display text-admin-section font-semibold">{title}</h2>
      <p className="text-admin-small text-content-tertiary">{description}</p>
    </div>
    {children}
  </section>
)
