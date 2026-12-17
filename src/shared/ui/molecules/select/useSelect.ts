'use client'

import { type KeyboardEvent, useCallback, useRef, useState } from 'react'

import {
  firstEnabled,
  lastEnabled,
  matchTypeahead,
  moveActive,
} from './listNavigation'

export type SelectOption<Value extends string = string> = {
  readonly value: Value
  readonly label: string
  readonly disabled?: boolean
}

type UseSelectOptions<Value extends string> = {
  readonly options: readonly SelectOption<Value>[]
  readonly value: Value | undefined
  readonly disabled: boolean
  readonly onSelect: (value: Value) => void
}

const TYPEAHEAD_RESET_MS = 500

const isPrintable = (event: KeyboardEvent): boolean =>
  event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey

/**
 * State and keyboard behaviour of a select-only combobox, following the W3C
 * pattern: focus stays on the trigger and the active option is announced
 * through aria-activedescendant.
 */
export const useSelect = <Value extends string>({
  options,
  value,
  disabled,
  onSelect,
}: UseSelectOptions<Value>) => {
  const [isOpen, setIsOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const typed = useRef({ query: '', timer: 0 })
  const selected = options.findIndex((option) => option.value === value)

  const openAt = useCallback(
    (index: number) => {
      if (disabled) return
      setActive(index === -1 ? firstEnabled(options) : index)
      setIsOpen(true)
    },
    [disabled, options],
  )

  const close = useCallback(() => setIsOpen(false), [])

  const choose = (index: number) => {
    const option = options[index]
    if (!option || option.disabled) return
    onSelect(option.value)
    setIsOpen(false)
  }

  const typeahead = (character: string) => {
    window.clearTimeout(typed.current.timer)
    typed.current.query += character
    typed.current.timer = window.setTimeout(() => {
      typed.current.query = ''
    }, TYPEAHEAD_RESET_MS)
    const from = isOpen ? active : selected
    return matchTypeahead(options, typed.current.query, from)
  }

  const closedKeys: Record<string, () => void> = {
    ArrowDown: () => openAt(selected),
    ArrowUp: () => openAt(selected),
    Enter: () => openAt(selected),
    ' ': () => openAt(selected),
    Home: () => openAt(firstEnabled(options)),
    End: () => openAt(lastEnabled(options)),
  }

  const openKeys: Record<string, () => void> = {
    ArrowDown: () => setActive(moveActive(options, active, 1)),
    ArrowUp: () => setActive(moveActive(options, active, -1)),
    Home: () => setActive(firstEnabled(options)),
    End: () => setActive(lastEnabled(options)),
    Enter: () => choose(active),
    ' ': () => choose(active),
    Escape: close,
  }

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (isOpen && event.key === 'Tab') {
      close()
      return
    }
    const isTyping = typed.current.query !== '' && event.key === ' '
    const action = (isOpen ? openKeys : closedKeys)[event.key]
    if (action && !isTyping) {
      event.preventDefault()
      action()
      return
    }
    if (!isPrintable(event)) return
    event.preventDefault()
    const match = typeahead(event.key)
    if (match === -1) return
    if (isOpen) setActive(match)
    else openAt(match)
  }

  const toggle = () => (isOpen ? close() : openAt(selected))

  return {
    isOpen,
    active,
    selected,
    setActive,
    choose,
    close,
    toggle,
    onKeyDown,
  }
}
