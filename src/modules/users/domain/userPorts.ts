import type { User, UserRole, UserStatus } from '@modules/auth'

type NewInvitedUser = {
  readonly email: string
  readonly name: string
  readonly role: UserRole
}

export interface UserRepository {
  findById(id: string): Promise<User | null>
  findByEmail(email: string): Promise<User | null>
  list(): Promise<readonly User[]>
  countActiveAdmins(): Promise<number>
  createInvited(user: NewInvitedUser): Promise<User>
  updateRole(id: string, role: UserRole): Promise<void>
  updateStatus(id: string, status: UserStatus): Promise<void>
}

type IssuedInvitation = {
  readonly token: string
  readonly expiresAt: Date
}

/** Implemented with the auth module: invitation tokens and sessions live there. */
export interface AccountAccess {
  issueInvitation(userId: string): Promise<IssuedInvitation>
  revokeSessions(userId: string): Promise<void>
}

type InvitationEmail = {
  readonly to: string
  readonly name: string
  readonly invitedBy: string
  readonly role: UserRole
  readonly link: URL
  readonly expiresAt: Date
}

export interface InvitationSender {
  send(email: InvitationEmail): Promise<boolean>
}
