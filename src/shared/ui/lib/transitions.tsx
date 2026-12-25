import { type ReactNode, ViewTransition } from 'react'

/**
 * Page transitions with React's <ViewTransition>: the browser takes a
 * picture of the page before and after a navigation and animates between
 * them. Without browser support, or with reduced motion (globals.css), the
 * page simply changes as before.
 */

/** What can travel from one page to another. */
export type SharedKind = 'project-cover' | 'project-logo' | 'service-photo'

/** A valid view-transition-name for one item: letters, digits and dashes. */
export const sharedName = (kind: SharedKind, id: string): string =>
  `${kind}-${id.toLowerCase().replaceAll(/[^a-z0-9-]/g, '-')}`

type SharedElementProps = {
  readonly kind: SharedKind
  /** The item's address or key: the same on both pages. */
  readonly id: string
  readonly children: ReactNode
}

/**
 * The same element on two pages, like a project's cover on its card and on
 * its case: on navigation it moves and grows from one place to the other
 * instead of disappearing and showing up again.
 */
export const SharedElement = ({ kind, id, children }: SharedElementProps) => (
  <ViewTransition
    name={sharedName(kind, id)}
    share="shared-morph"
    default="none"
  >
    {children}
  </ViewTransition>
)

/**
 * The fixed header stays put while the page under it changes, so the eye
 * keeps one anchor.
 */
export const StillHeader = ({ children }: { readonly children: ReactNode }) => (
  <ViewTransition name="site-header" share="still-header" default="none">
    {children}
  </ViewTransition>
)

/** The old page leaves quickly; the new one rises in gently after it. */
export const PageTransition = ({
  children,
}: {
  readonly children: ReactNode
}) => (
  <ViewTransition enter="page-enter" exit="page-exit" default="none">
    {children}
  </ViewTransition>
)

/** What eases in over a shared element as it lands on its page. */
export type LandingPart = 'veil' | 'text'

/**
 * A piece of the landing page that arrives with the shared element instead
 * of appearing once it has landed: the dark veil fades in over the moving
 * photo, then the text rises in on top. Same name on every page, so two
 * cases in a row just crossfade.
 */
export const LandingLayer = ({
  part,
  children,
}: {
  readonly part: LandingPart
  readonly children: ReactNode
}) => (
  <ViewTransition
    name={`landing-${part}`}
    enter={`landing-${part}`}
    share={`landing-${part}`}
    default="none"
  >
    {children}
  </ViewTransition>
)
