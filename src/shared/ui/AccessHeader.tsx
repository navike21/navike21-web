type AccessHeaderProps = {
  readonly eyebrow: string
  readonly title: string
  readonly description: string
}

export const AccessHeader = ({
  eyebrow,
  title,
  description,
}: AccessHeaderProps) => (
  <header className="mb-8 flex flex-col gap-3">
    <p className="font-mono text-admin-label text-content-accent uppercase">
      {eyebrow}
    </p>
    <h1 className="font-display text-admin-title font-light">{title}</h1>
    <p className="text-admin-body text-content-secondary">{description}</p>
  </header>
)
