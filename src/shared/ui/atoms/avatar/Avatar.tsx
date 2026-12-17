const MAX_INITIALS = 2

export const getInitials = (name: string): string =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, MAX_INITIALS)
    .map((part) => part.charAt(0).toUpperCase())
    .join('')

type AvatarProps = {
  readonly name: string
}

export const Avatar = ({ name }: AvatarProps) => (
  <span
    aria-hidden="true"
    className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-gradient-brand text-admin-small font-semibold"
  >
    {getInitials(name)}
  </span>
)
