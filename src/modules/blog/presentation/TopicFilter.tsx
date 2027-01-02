'use client'

import { chipStyles } from '@shared/ui'
import { type ReactNode, useState } from 'react'

export type TopicCard = {
  readonly key: string
  readonly topic: string
  readonly card: ReactNode
}

const ALL = 'Todos los temas'

/**
 * A category's entries with a chip per topic. Picking one hides the rest;
 * every card stays in the page, so links and animations keep their place.
 */
export const TopicFilter = ({
  cards,
}: {
  readonly cards: readonly TopicCard[]
}) => {
  const [topic, setTopic] = useState(ALL)
  const topics = [ALL, ...new Set(cards.map((card) => card.topic))]
  return (
    <div className="flex flex-col gap-8">
      <fieldset className="flex flex-wrap gap-3">
        <legend className="sr-only">Filtrar por tema</legend>
        {topics.map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={topic === name}
            onClick={() => setTopic(name)}
            className={chipStyles({ selected: topic === name })}
          >
            {name}
          </button>
        ))}
      </fieldset>
      <ul
        data-reveal-items=""
        className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
      >
        {cards.map((card) => (
          <li key={card.key} hidden={topic !== ALL && topic !== card.topic}>
            {card.card}
          </li>
        ))}
      </ul>
    </div>
  )
}
