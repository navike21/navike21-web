'use client'

/*
 * A native <select> cannot be styled and its list looks different on every
 * operating system, so this follows the W3C select-only combobox pattern
 * instead: ARIA roles on a button and divs, keyboard handled on the trigger.
 */
/* oxlint-disable jsx-a11y/prefer-tag-over-role */

import {
  type KeyboardEvent,
  type RefObject,
  useEffect,
  useRef,
  useState,
} from 'react'
import { createPortal } from 'react-dom'

import { CheckIcon, ChevronDownIcon } from '../../atoms/icon'
import { cx } from '../../lib/cx'
import {
  chevronClassName,
  listClassName,
  optionClassName,
  triggerClassName,
} from './selectStyles'
import { useAnchoredPosition } from './useAnchoredPosition'
import { type SelectOption, useSelect } from './useSelect'

type SelectProps<Value extends string> = {
  /** Also the id the Field label points to. */
  readonly id: string
  readonly options: readonly SelectOption<Value>[]
  /** Controlled value; leave out and use defaultValue for forms. */
  readonly value?: Value
  readonly defaultValue?: Value
  readonly onChange?: (value: Value) => void
  /** Sends the value with the form through a hidden input. */
  readonly name?: string
  readonly placeholder?: string
  readonly disabled?: boolean
  readonly invalid?: boolean
  readonly className?: string
  readonly 'aria-label'?: string
  readonly 'aria-describedby'?: string | undefined
}

const optionId = (id: string, index: number) => `${id}-option-${index}`

const isChooseKey = (key: string): boolean => key === 'Enter' || key === ' '

const useCloseOnOutsidePress = (
  refs: readonly RefObject<HTMLElement | null>[],
  isOpen: boolean,
  close: () => void,
) => {
  useEffect(() => {
    if (!isOpen) return undefined
    const onPointerDown = (event: PointerEvent) => {
      const { target } = event
      const isInside =
        target instanceof Node &&
        refs.some((ref) => ref.current?.contains(target))
      if (!isInside) close()
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [refs, isOpen, close])
}

type ListProps<Value extends string> = {
  readonly id: string
  readonly listRef: RefObject<HTMLDivElement | null>
  readonly options: readonly SelectOption<Value>[]
  readonly active: number
  readonly selected: number
  readonly style: React.CSSProperties
  readonly onActive: (index: number) => void
  readonly onChoose: (index: number) => void
}

const SelectList = <Value extends string>({
  id,
  listRef,
  options,
  active,
  selected,
  style,
  onActive,
  onChoose,
}: ListProps<Value>) => {
  useEffect(() => {
    listRef.current
      ?.querySelector(`#${CSS.escape(optionId(id, active))}`)
      ?.scrollIntoView?.({ block: 'nearest' })
  }, [listRef, id, active])

  return createPortal(
    <div
      ref={listRef}
      id={`${id}-listbox`}
      role="listbox"
      tabIndex={-1}
      aria-labelledby={id}
      style={style}
      className={listClassName}
      onMouseDown={(event) => event.preventDefault()}
    >
      {options.map((option, index) => (
        <div
          key={option.value}
          id={optionId(id, index)}
          role="option"
          tabIndex={-1}
          aria-selected={index === selected}
          aria-disabled={option.disabled || undefined}
          data-active={index === active || undefined}
          onMouseMove={() => {
            if (!option.disabled) onActive(index)
          }}
          onClick={() => onChoose(index)}
          onKeyDown={(event) => {
            if (isChooseKey(event.key)) {
              event.preventDefault()
              onChoose(index)
            }
          }}
          className={optionClassName}
        >
          <span className="min-w-0 flex-1 truncate">{option.label}</span>
          {index === selected ? (
            <CheckIcon width={16} height={16} className="shrink-0" />
          ) : null}
        </div>
      ))}
    </div>,
    document.body,
  )
}

type TriggerProps = {
  readonly id: string
  readonly triggerRef: RefObject<HTMLButtonElement | null>
  readonly label: string | undefined
  readonly placeholder: string | undefined
  readonly isOpen: boolean
  readonly activeId: string | undefined
  readonly invalid: boolean | undefined
  readonly disabled: boolean
  readonly onKeyDown: (event: KeyboardEvent<HTMLElement>) => void
  readonly onToggle: () => void
  readonly aria: Pick<SelectProps<string>, 'aria-label' | 'aria-describedby'>
}

const SelectTrigger = ({
  id,
  triggerRef,
  label,
  placeholder,
  isOpen,
  activeId,
  invalid,
  disabled,
  onKeyDown,
  onToggle,
  aria,
}: TriggerProps) => (
  <button
    ref={triggerRef}
    id={id}
    type="button"
    role="combobox"
    aria-haspopup="listbox"
    aria-expanded={isOpen}
    aria-controls={`${id}-listbox`}
    aria-activedescendant={activeId}
    aria-invalid={invalid || undefined}
    disabled={disabled}
    onKeyDown={onKeyDown}
    onClick={(event) => {
      // Keyboard clicks (detail 0) are already handled in onKeyDown.
      if (event.detail !== 0) onToggle()
    }}
    className={triggerClassName}
    {...aria}
  >
    <span
      className={cx(
        'min-w-0 flex-1 truncate',
        !label && 'text-content-tertiary',
      )}
    >
      {label ?? placeholder ?? 'Elige una opción'}
    </span>
    <ChevronDownIcon className={chevronClassName} />
  </button>
)

export const Select = <Value extends string>({
  id,
  options,
  value,
  defaultValue,
  onChange,
  name,
  placeholder,
  disabled = false,
  invalid,
  className,
  ...aria
}: SelectProps<Value>) => {
  const [uncontrolled, setUncontrolled] = useState(defaultValue)
  const current = value ?? uncontrolled
  const triggerRef = useRef<HTMLButtonElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const hiddenRef = useRef<HTMLInputElement>(null)
  const [refs] = useState(() => [triggerRef, listRef] as const)

  const select = useSelect({
    options,
    value: current,
    disabled,
    onSelect: (next) => {
      // Update the form field before onChange, so a handler can submit at once.
      if (hiddenRef.current) hiddenRef.current.value = next
      setUncontrolled(next)
      onChange?.(next)
    },
  })
  const position = useAnchoredPosition(triggerRef, select.isOpen)
  useCloseOnOutsidePress(refs, select.isOpen, select.close)
  const showsActive = select.isOpen && select.active !== -1

  return (
    <div className={cx('relative', className)}>
      <SelectTrigger
        id={id}
        triggerRef={triggerRef}
        label={options[select.selected]?.label}
        placeholder={placeholder}
        isOpen={select.isOpen}
        activeId={showsActive ? optionId(id, select.active) : undefined}
        invalid={invalid}
        disabled={disabled}
        onKeyDown={select.onKeyDown}
        onToggle={select.toggle}
        aria={aria}
      />
      {name ? (
        <input
          ref={hiddenRef}
          type="hidden"
          name={name}
          value={current ?? ''}
        />
      ) : null}
      {position ? (
        <SelectList
          id={id}
          listRef={listRef}
          options={options}
          active={select.active}
          selected={select.selected}
          style={position}
          onActive={select.setActive}
          onChoose={select.choose}
        />
      ) : null}
    </div>
  )
}
