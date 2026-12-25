import Image, { type StaticImageData } from 'next/image'

import type { ServiceKey } from '../../domain/service'
import design from './images/diseno-ux-ui-y-marca.jpg'
import marketing from './images/marketing-digital-y-seo.jpg'
import apps from './images/software-y-apps.jpg'
import web from './images/web-y-ecommerce.jpg'
import type { PublicService } from './publicServiceView'

/** The design's photo of each service, until one is chosen in the gestor. */
export const SERVICE_PHOTOS: Readonly<Record<ServiceKey, StaticImageData>> = {
  web,
  apps,
  brand: design,
  marketing,
}

type ServicePhotoProps = {
  readonly service: PublicService
  readonly sizes: string
  readonly className?: string
  /** Leave the alt text empty: the service name sits right next to it. */
  readonly decorative?: boolean
  readonly fill?: boolean
  readonly priority?: boolean
  /** Opens with the scroll, as a framed photo coming into view. */
  readonly reveal?: boolean
}

/** The photo chosen in the gestor, or the design's photo for that service. */
export const ServicePhoto = ({
  service,
  sizes,
  className,
  decorative = false,
  fill = false,
  priority = false,
  reveal = false,
}: ServicePhotoProps) => {
  const { image } = service
  const scroll = reveal ? { 'data-reveal': 'image' } : {}
  if (image) {
    const size = fill ? { fill } : { width: image.width, height: image.height }
    return (
      <Image
        src={image.url}
        alt={decorative ? '' : image.alt}
        sizes={sizes}
        priority={priority}
        className={className}
        {...scroll}
        {...size}
      />
    )
  }
  return (
    <Image
      src={SERVICE_PHOTOS[service.key]}
      alt=""
      placeholder="blur"
      sizes={sizes}
      fill={fill}
      priority={priority}
      className={className}
      {...scroll}
    />
  )
}
