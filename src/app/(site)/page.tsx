import { buttonStyles } from '@shared/ui'
import Link from 'next/link'

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-6xl flex-col justify-center gap-8 px-6">
      <p className="font-mono text-label text-content-accent">navike21</p>
      <h1 className="max-w-4xl font-display text-h2 font-light md:text-h1">
        Estamos renovando{' '}
        <span className="text-gradient-luminous">nuestra web</span>
      </h1>
      <p className="max-w-xl text-body-lg text-content-secondary">
        Muy pronto vas a encontrar aquí nuestros servicios, proyectos y la forma
        en que trabajamos.
      </p>
      <Link href="/admin" className={buttonStyles({ size: 'lg' })}>
        Ir al gestor
      </Link>
    </main>
  )
}
