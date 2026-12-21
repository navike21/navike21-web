import { CookieChoiceButton } from '@shared/infrastructure/analytics'
import { Eyebrow, Glow } from '@shared/ui'

import {
  type PolicyBlock,
  type PolicySection,
  PRIVACY_POLICY_INTRO,
  PRIVACY_POLICY_SECTIONS,
  PRIVACY_POLICY_UPDATED_ON,
} from '../domain/privacyPolicy'
import { SITE_CONTAINER } from './siteLayout'

const TEXT = 'text-body-lg text-content-primary/74'

const Block = ({ block }: { readonly block: PolicyBlock }) => {
  if (block.kind === 'cookieChoice') return <CookieChoiceButton />
  if (block.kind === 'paragraph') return <p className={TEXT}>{block.text}</p>
  return (
    <ul className={`${TEXT} flex list-disc flex-col gap-2 pl-6`}>
      {block.items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  )
}

const blockKey = (block: PolicyBlock): string => {
  if (block.kind === 'cookieChoice') return 'cookie-choice'
  return block.kind === 'paragraph' ? block.text : block.items.join('|')
}

const Section = ({ section }: { readonly section: PolicySection }) => (
  <section
    id={section.id}
    aria-labelledby={`${section.id}-title`}
    className="flex scroll-mt-28 flex-col gap-5"
  >
    <h2
      id={`${section.id}-title`}
      className="font-display text-h4 font-semibold md:text-h3"
    >
      {section.title}
    </h2>
    {section.blocks.map((block) => (
      <Block key={blockKey(block)} block={block} />
    ))}
  </section>
)

/** Public page at /politica-de-privacidad. */
export const PrivacyPolicyScreen = () => (
  <>
    <section className="relative isolate overflow-x-clip pt-36 pb-12 md:pt-52 md:pb-16">
      <Glow color="violet" className="-top-60 -right-40 size-[900px]" />
      <div className={`${SITE_CONTAINER} flex flex-col gap-7`}>
        <Eyebrow>{`Actualizada el ${PRIVACY_POLICY_UPDATED_ON}`}</Eyebrow>
        <h1 className="max-w-5xl font-display text-h2 font-light md:text-h1">
          Política de <span className="text-gradient-luminous">privacidad</span>
        </h1>
        <p className="max-w-180 text-body-lg text-content-secondary">
          {PRIVACY_POLICY_INTRO}
        </p>
      </div>
    </section>
    <div className="pb-24 md:pb-40">
      <div className={SITE_CONTAINER}>
        <div className="flex max-w-240 flex-col gap-14">
          {PRIVACY_POLICY_SECTIONS.map((section) => (
            <Section key={section.id} section={section} />
          ))}
        </div>
      </div>
    </div>
  </>
)
