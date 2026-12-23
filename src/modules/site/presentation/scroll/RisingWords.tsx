import { Fragment } from 'react'

import { tokensOf } from '../home/highlight'

/** Each word sits in a mask, so it can rise into place line by line. */
export const RisingWords = ({
  text,
  className,
}: {
  readonly text: string
  readonly className?: string
}) =>
  tokensOf(text).map((token) =>
    token.text.trim() === '' ? (
      <Fragment key={`s${token.at}`}> </Fragment>
    ) : (
      <span
        key={`w${token.at}`}
        className="inline-block overflow-hidden pb-[0.12em]"
      >
        <span data-intro="word" className={`inline-block ${className ?? ''}`}>
          {token.text}
        </span>
      </span>
    ),
  )
