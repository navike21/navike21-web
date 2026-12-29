import { ArrowLabel, Eyebrow } from '@shared/ui'
import Link from 'next/link'

import { SPOT } from '../../domain/spot'
import { SITE_CONTAINER } from '../siteLayout'
import { SPOT_FRAME, SPOT_VIDEO } from '../spot/spotFrame'
import { SpotVideo } from '../spot/SpotVideo'

export type HomeSpotTexts = { readonly number: string }

/** The launch video on the home page; its own page carries the data for Google. */
export const HomeSpot = ({ texts }: { readonly texts: HomeSpotTexts }) => (
  <section className="py-24 md:py-32">
    <div className={`${SITE_CONTAINER} flex flex-col gap-10 md:gap-12`}>
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div data-reveal="" className="flex max-w-3xl flex-col gap-6">
          <Eyebrow>{`${texts.number} — Ya estamos en línea`}</Eyebrow>
          <h2 className="font-display text-[36px] leading-[1.1] font-light tracking-[-1px] md:text-h2">
            Tu negocio también tiene{' '}
            <span className="text-gradient-luminous">potencial.</span>
          </h2>
        </div>
        <Link
          data-reveal=""
          href={SPOT.path}
          className="self-start text-body text-content-secondary transition-colors hover:text-content-primary md:self-end"
        >
          <ArrowLabel size={18}>Ver el video en su página</ArrowLabel>
        </Link>
      </div>
      <div data-reveal="image" className={SPOT_FRAME}>
        <SpotVideo className={SPOT_VIDEO} />
      </div>
    </div>
  </section>
)
