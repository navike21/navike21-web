const MAX_INITIALS = 2

export const getInitials = (name: string): string =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, MAX_INITIALS)
    .map((part) => part.charAt(0).toUpperCase())
    .join('')

type AvatarSize = 'md' | 'lg'

const SIZE_CLASSES: Record<AvatarSize, string> = {
  md: 'size-9 text-admin-small',
  lg: 'size-14 text-admin-body',
}

type AvatarProps = {
  readonly name: string
  readonly size?: AvatarSize
}

export const Avatar = ({ name, size = 'md' }: AvatarProps) => (
  <span
    aria-hidden="true"
    className={`inline-flex shrink-0 items-center justify-center rounded-full bg-gradient-brand font-semibold ${SIZE_CLASSES[size]}`}
  >
    {getInitials(name)}
  </span>
)
