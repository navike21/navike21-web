import { canManageUsers, requireUser, signOutAction } from '@modules/auth'
import { readNewMessagesCount } from '@modules/contact'
import { StatusBypassToggle } from '@modules/site'
import {
  AdminNavLink,
  Avatar,
  BriefcaseIcon,
  ExternalLinkIcon,
  FileTextIcon,
  FolderIcon,
  GridIcon,
  IconButton,
  ImageIcon,
  InboxIcon,
  LogOutIcon,
  Logo,
  MailIcon,
  QuoteIcon,
  SlidersIcon,
  Toaster,
  UsersIcon,
  VideoIcon,
} from '@shared/ui'
import Link from 'next/link'
import type { ReactNode } from 'react'

const ROLE_NAMES = { admin: 'Administrador', editor: 'Editor' } as const

const groupTitleClassName =
  'px-3 pt-5 pb-2 font-mono text-admin-label text-content-tertiary uppercase'

type PanelLayoutProps = {
  readonly children: ReactNode
}

export default async function PanelLayout({ children }: PanelLayoutProps) {
  const user = await requireUser()
  const newMessages = await readNewMessagesCount()

  return (
    <div className="grid min-h-dvh grid-cols-[264px_1fr]">
      <aside className="sticky top-0 flex h-dvh flex-col border-r border-line-subtle bg-surface-panel px-3 py-6">
        <div className="mb-6 flex items-center gap-3 px-3">
          <Logo />
          <span className="rounded-control border border-line-base px-1.5 py-0.5 font-mono text-admin-label text-content-tertiary uppercase">
            Gestor
          </span>
        </div>
        <nav
          aria-label="Gestor"
          className="flex flex-1 flex-col overflow-y-auto"
        >
          <AdminNavLink href="/admin" icon={<GridIcon />} label="Resumen" />
          <p className={groupTitleClassName}>Contenido</p>
          <AdminNavLink
            href="/admin/proyectos"
            icon={<FolderIcon />}
            label="Proyectos"
          />
          <AdminNavLink
            href="/admin/servicios"
            icon={<BriefcaseIcon />}
            label="Servicios"
          />
          <AdminNavLink
            href="/admin/textos"
            icon={<FileTextIcon />}
            label="Textos de páginas"
          />
          <AdminNavLink
            href="/admin/clientes"
            icon={<QuoteIcon />}
            label="Clientes y testimonios"
          />
          <p className={groupTitleClassName}>Medios</p>
          <AdminNavLink
            href="/admin/biblioteca"
            icon={<ImageIcon />}
            label="Biblioteca"
          />
          <AdminNavLink
            href="/admin/youtube"
            icon={<VideoIcon />}
            label="YouTube"
          />
          <p className={groupTitleClassName}>Contactos</p>
          <AdminNavLink
            href="/admin/mensajes"
            icon={<InboxIcon />}
            label="Mensajes"
            badge={newMessages}
          />
          <AdminNavLink
            href="/admin/suscriptores"
            icon={<MailIcon />}
            label="Suscriptores"
          />
          {canManageUsers(user.role) ? (
            <>
              <p className={groupTitleClassName}>Sistema</p>
              <AdminNavLink
                href="/admin/usuarios"
                icon={<UsersIcon />}
                label="Usuarios"
              />
              <AdminNavLink
                href="/admin/ajustes"
                icon={<SlidersIcon />}
                label="Ajustes"
                alsoActiveOn={['/admin/mi-cuenta']}
              />
            </>
          ) : null}
        </nav>
        <StatusBypassToggle />
        <Link
          href="/"
          target="_blank"
          rel="noreferrer"
          className="mb-3 flex items-center gap-3 rounded-control px-3 py-2 text-admin-body text-content-secondary hover:text-content-primary"
        >
          <ExternalLinkIcon />
          Ver sitio
        </Link>
        <div className="flex items-center gap-3 rounded-field bg-surface-field p-3">
          <Avatar name={user.name} />
          <Link href="/admin/mi-cuenta" className="min-w-0 flex-1">
            <p className="truncate text-admin-body font-medium">{user.name}</p>
            <p className="text-admin-small text-content-tertiary">
              {ROLE_NAMES[user.role]}
            </p>
          </Link>
          <form action={signOutAction}>
            <IconButton type="submit" label="Cerrar sesión" size="lg">
              <LogOutIcon />
            </IconButton>
          </form>
        </div>
      </aside>
      <main className="px-10 py-10">{children}</main>
      <Toaster />
    </div>
  )
}
