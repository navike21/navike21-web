export const USER_ROLES = ['admin', 'editor'] as const
export type UserRole = (typeof USER_ROLES)[number]

export const USER_STATUSES = ['active', 'invited', 'inactive'] as const
export type UserStatus = (typeof USER_STATUSES)[number]

export type User = {
  readonly id: string
  readonly email: string
  readonly name: string
  readonly role: UserRole
  readonly status: UserStatus
  readonly lastSignInAt: Date | null
  readonly createdAt: Date
}

export const normalizeEmail = (email: string): string =>
  email.trim().toLowerCase()

export const canManageUsers = (role: UserRole): boolean => role === 'admin'
