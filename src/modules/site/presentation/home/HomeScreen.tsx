import type { ReactNode } from 'react'

import { INTRO_PENDING_SCRIPT } from '../ComingSoonMotion'
import { HomeHero, type HomeHeroTexts } from './HomeHero'
import { HomeManifesto, type HomeManifestoTexts } from './HomeManifesto'
import { HomeMotion } from './HomeMotion'
import { HomeProcess, type HomeProcessTexts } from './HomeProcess'
import { HomeSpot, type HomeSpotTexts } from './HomeSpot'
import { HomeStory, type HomeStoryTexts } from './HomeStory'
import { HomeTrust, type HomeClient, type HomeTrustTexts } from './HomeTrust'

export type HomeScreenProps = {
  readonly hero: HomeHeroTexts
  readonly manifesto: HomeManifestoTexts
  /** 03 · Servicios, drawn by the services module. */
  readonly services: ReactNode
  readonly process: HomeProcessTexts
  /** 05 · Proyectos, drawn by the projects module; null while none is published. */
  readonly projects: ReactNode
  readonly trust: HomeTrustTexts
  readonly clients: readonly HomeClient[]
  /** The 20-second spot, between the figures and the story. */
  readonly spot: HomeSpotTexts
  readonly story: HomeStoryTexts
  /** 08 · Conversemos, the closing section with the form. */
  readonly closing: ReactNode
}

/** Inicio: the chapters of the home page, in the order of the design. */
export const HomeScreen = (props: HomeScreenProps) => (
  <HomeMotion>
    {/* oxlint-disable-next-line react/no-danger -- fixed inline script, no user input */}
    <script dangerouslySetInnerHTML={{ __html: INTRO_PENDING_SCRIPT }} />
    <HomeHero texts={props.hero} />
    <HomeManifesto texts={props.manifesto} />
    {props.services}
    <HomeProcess texts={props.process} />
    {props.projects}
    <HomeTrust texts={props.trust} clients={props.clients} />
    <HomeSpot texts={props.spot} />
    <HomeStory texts={props.story} />
    {props.closing}
  </HomeMotion>
)
