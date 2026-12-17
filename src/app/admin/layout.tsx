import type { Metadata } from 'next'
import type { ReactNode } from 'react'

export const metadata: Metadata = {
  title: { default: 'Gestor', template: '%s · Gestor · navike21' },
  robots: { index: false, follow: false },
}

type AdminLayoutProps = {
  readonly children: ReactNode
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  return <div className="min-h-dvh bg-surface-app">{children}</div>
}
