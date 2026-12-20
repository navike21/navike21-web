import { buttonStyles, EmptyState, SearchIcon } from '@shared/ui'
import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = { title: 'Página no encontrada' }

export default function AdminNotFound() {
  return (
    <EmptyState
      icon={<SearchIcon width={32} height={32} />}
      title="No encontramos esta página"
      description="Puede que la hayan borrado o que el enlace esté incompleto. Lo que guardaste sigue en su lugar."
      actions={
        <>
          <Link href="/admin" className={buttonStyles()}>
            Ir al resumen
          </Link>
          <Link
            href="/admin/proyectos"
            className={buttonStyles({ variant: 'secondary' })}
          >
            Ver proyectos
          </Link>
        </>
      }
    />
  )
}
