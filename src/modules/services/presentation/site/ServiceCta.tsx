import { CONTACT_ANCHOR, whatsappUrl } from '@modules/site'
import { ArrowRightIcon, buttonStyles } from '@shared/ui'

import type { CtaTarget } from '../../domain/service'

export const ServiceCta = ({
  label,
  target,
  whatsappNumber,
}: {
  readonly label: string
  readonly target: CtaTarget
  /** From Ajustes → Contacto. */
  readonly whatsappNumber: string
}) =>
  target === 'whatsapp' ? (
    <a
      href={whatsappUrl(whatsappNumber)}
      target="_blank"
      rel="noopener noreferrer"
      className={`${buttonStyles({ size: 'lg' })} w-fit`}
    >
      {label}
      <ArrowRightIcon width={18} height={18} />
    </a>
  ) : (
    <a
      href={`#${CONTACT_ANCHOR}`}
      className={`${buttonStyles({ size: 'lg' })} w-fit`}
    >
      {label}
      <ArrowRightIcon width={18} height={18} />
    </a>
  )
