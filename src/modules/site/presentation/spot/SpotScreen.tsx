import { ArrowLabel, buttonStyles, Eyebrow, Glow } from '@shared/ui'
import Link from 'next/link'

import { SPOT, SPOT_SCENES } from '../../domain/spot'
import { ScrollScenes } from '../scroll/ScrollScenes'
import { SITE_CONTAINER } from '../siteLayout'
import { SPOT_FRAME, SPOT_VIDEO } from './spotFrame'
import { SpotVideo } from './SpotVideo'

/**
 * /spot: the spot as the page's main content, so Google can list it as a
 * video. Under it, what each scene says, for anyone who can't play it.
 */
export const SpotScreen = () => (
  <ScrollScenes>
    <section className="relative isolate overflow-hidden pt-36 pb-16 md:pt-44 md:pb-24">
      <div aria-hidden="true" className="-z-10">
        <Glow color="violet" className="top-40 -left-60 size-[900px]" />
        <Glow className="-top-40 left-[60%] size-[700px]" />
      </div>
      <div className={`${SITE_CONTAINER} flex flex-col gap-10 md:gap-14`}>
        <div data-hero-text="" className="flex max-w-4xl flex-col gap-6">
          <Eyebrow>Spot · 20 segundos</Eyebrow>
          <h1 className="font-display text-h2 font-light md:text-h1">
            Vemos el <span className="text-gradient-luminous">potencial</span>{' '}
            de tu negocio.
          </h1>
          <p className="max-w-2xl text-body text-content-secondary md:text-body-lg">
            {SPOT.description}
          </p>
        </div>
        <div data-reveal="image" className={SPOT_FRAME}>
          <SpotVideo className={SPOT_VIDEO} />
        </div>
      </div>
    </section>
    <section className="pb-24 md:pb-32">
      <div className={SITE_CONTAINER}>
        <h2 data-reveal="" className="font-display text-h3 font-light">
          Lo que vas a ver
        </h2>
        <ol data-reveal-items="" className="mt-8 grid gap-8 md:grid-cols-3">
          {SPOT_SCENES.map((scene, index) => (
            <li
              key={scene.label}
              className="flex flex-col gap-3 border-t border-line-strong pt-6"
            >
              <span className="font-mono text-label text-cyan-300">
                {`0${index + 1} · ${scene.label}`}
              </span>
              <p className="text-body-lg text-content-primary">{scene.text}</p>
            </li>
          ))}
        </ol>
        <div
          data-reveal=""
          className="mt-12 flex flex-col gap-4 sm:flex-row sm:items-center"
        >
          <Link href="/servicios" className={buttonStyles({ size: 'lg' })}>
            <ArrowLabel size={20}>Ver servicios</ArrowLabel>
          </Link>
          <Link
            href="/contacto"
            className={buttonStyles({ variant: 'secondary', size: 'lg' })}
          >
            Conversemos
          </Link>
        </div>
      </div>
    </section>
  </ScrollScenes>
)
