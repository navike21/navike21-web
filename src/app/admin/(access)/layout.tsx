import { Logo } from '@shared/ui'
import type { ReactNode } from 'react'

type AccessLayoutProps = {
  readonly children: ReactNode
}

export default function AccessLayout({ children }: AccessLayoutProps) {
  return (
    <div className="relative flex min-h-dvh items-center justify-center overflow-hidden px-6 py-16">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-72 -right-32 size-[820px] rounded-full bg-cyan-700/30 blur-[160px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-96 -left-72 size-[900px] rounded-full bg-indigo-700/30 blur-[160px]"
      />
      <main className="relative flex w-full max-w-md flex-col items-center gap-8">
        <Logo />
        <div className="w-full rounded-card border border-line-subtle bg-surface-panel/80 p-10 backdrop-blur-[var(--blur-glass)]">
          {children}
        </div>
        <p className="text-admin-small text-content-tertiary">
          © 2026 navike21 E.I.R.L. · Lima, Perú
        </p>
      </main>
    </div>
  )
}
