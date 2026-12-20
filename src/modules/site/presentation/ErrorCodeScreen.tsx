import { Glow } from '@shared/ui'
import type { ReactNode } from 'react'

type ErrorCodeScreenProps = {
  readonly code: '404' | '500'
  readonly title: string
  readonly description: string
  /** Buttons under the text. */
  readonly actions: ReactNode
  /** Small line at the bottom, such as the error code. */
  readonly footnote?: ReactNode
}

/** Big gradient code with a short explanation: 404 and 500 pages. */
export const ErrorCodeScreen = ({
  code,
  title,
  description,
  actions,
  footnote,
}: ErrorCodeScreenProps) => (
  <section className="relative isolate flex min-h-dvh items-center justify-center overflow-hidden bg-night-950 px-6 pt-28 pb-16">
    <Glow color="violet" className="top-[300px] -left-[250px] size-[1100px]" />
    <Glow className="-top-[250px] -right-[160px] size-[800px]" />
    <div className="flex max-w-260 flex-col items-center gap-5 text-center md:gap-7">
      <p
        aria-hidden="true"
        className="text-gradient-luminous font-display text-[120px] leading-none font-light tracking-[-4px] md:text-[220px]"
      >
        {code}
      </p>
      <h1 className="font-display text-[34px] leading-[1.04] font-light tracking-[-1px] md:text-h1">
        <span className="sr-only">{`Error ${code}: `}</span>
        {title}
      </h1>
      <p className="max-w-130 text-body text-content-secondary md:text-body-lg">
        {description}
      </p>
      <div className="flex flex-col items-center gap-4 pt-3 sm:flex-row">
        {actions}
      </div>
      {footnote ? (
        <p className="font-mono text-xs tracking-[0.06em] text-content-primary/50 uppercase">
          {footnote}
        </p>
      ) : null}
    </div>
  </section>
)
