import { PublicServicesScreen } from '@modules/services'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Servicios',
  description:
    'Web y e-commerce, software y apps, diseño UX/UI y marca, y marketing digital para pymes y emprendedores.',
  alternates: { canonical: '/servicios' },
}

export default function ServicesPage() {
  return <PublicServicesScreen />
}
