'use client'

import { useRouter } from 'next/navigation'
import { type DragEvent, useState, useTransition } from 'react'

import type { FormState } from './formState'

/** Moves the item at `from` to `to`, keeping the rest in order. */
const moveItem = (
  ids: readonly string[],
  from: number,
  to: number,
): readonly string[] => {
  const next = [...ids]
  const [moved] = next.splice(from, 1)
  if (moved !== undefined) next.splice(to, 0, moved)
  return next
}

type Reorder = {
  readonly order: readonly string[]
  readonly dragged: string | null
  readonly problem: string | null
  /** Moves one item by -1 (up) or +1 (down). */
  readonly moveBy: (id: string, offset: number) => void
  /** Spread on each draggable item. */
  readonly dragProps: (id: string) => {
    readonly draggable: true
    readonly onDragStart: () => void
    readonly onDragOver: (event: DragEvent) => void
    readonly onDrop: (event: DragEvent) => void
  }
}

/**
 * Order of a list that the person changes by dragging or with the arrows.
 * Each change is saved at once and the page is refreshed afterwards.
 */
export const useReorder = (
  ids: readonly string[],
  save: (ids: readonly string[]) => Promise<FormState>,
): Reorder => {
  const router = useRouter()
  const [order, setOrder] = useState<readonly string[]>(ids)
  const [dragged, setDragged] = useState<string | null>(null)
  const [problem, setProblem] = useState<string | null>(null)
  const [, startTransition] = useTransition()

  const commit = (next: readonly string[]) => {
    setOrder(next)
    setProblem(null)
    void save(next).then((state) => {
      if (state.status === 'error') setProblem(state.message ?? null)
      startTransition(() => router.refresh())
      return state
    })
  }

  const moveBy = (id: string, offset: number) => {
    const from = order.indexOf(id)
    const to = from + offset
    if (from < 0 || to < 0 || to >= order.length) return
    commit(moveItem(order, from, to))
  }

  const dragProps = (id: string) =>
    ({
      draggable: true,
      onDragStart: () => setDragged(id),
      onDragOver: (event: DragEvent) => event.preventDefault(),
      onDrop: (event: DragEvent) => {
        event.preventDefault()
        if (dragged && dragged !== id) {
          commit(moveItem(order, order.indexOf(dragged), order.indexOf(id)))
        }
        setDragged(null)
      },
    }) as const

  return { order, dragged, problem, moveBy, dragProps }
}
