import { CONTACT_ANCHOR, SITE_CONTACT, whatsappUrl } from '@modules/site'
import { ArrowRightIcon, buttonStyles } from '@shared/ui'

import type { CtaTarget } from '../../domain/service'

export const ServiceCta = ({
  label,
  target,
}: {
  readonly label: string
  readonly target: CtaTarget
}) =>
  target === 'whatsapp' ? (
    <a
      href={whatsappUrl(SITE_CONTACT.whatsappNumber)}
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
