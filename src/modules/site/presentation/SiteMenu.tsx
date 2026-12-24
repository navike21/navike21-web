'use client'

import {
  ArrowRightIcon,
  Button,
  buttonStyles,
  gsap,
  IconButton,
  Logo,
  motionAllowed,
} from '@shared/ui'
import { useEffect, useRef, useState, type SyntheticEvent } from 'react'

import { CONTACT_ANCHOR, type SiteLink } from './siteLayout'
import { SiteLinkItem } from './SiteLinkItem'

type SiteMenuProps = {
  readonly links: readonly SiteLink[]
  readonly whatsappLabel: string
  readonly email: string
  readonly contactHref?: string
}

/* Same curve as the rest of the site: "salida suave". */
const EASE_OUT = 'expo.out'
const CLOSED = 'inset(0% 0% 100% 0%)'
const OPEN = 'inset(0% 0% 0% 0%)'

const menuItems = (dialog: HTMLDialogElement): HTMLElement[] =>
  gsap.utils.toArray<HTMLElement>('[data-menu-item]', dialog)

const closeParts = (dialog: HTMLDialogElement): Element[] =>
  gsap.utils.toArray<Element>(
    '[data-close-icon], [data-close-line], [data-close-letter]',
    dialog,
  )

/* Length of each stroke of the X, so it can be drawn from end to end. */
const CLOSE_STROKE = 17
const CLOSE_LETTERS = ['C', 'e', 'r', 'r', 'a', 'r'] as const

/* The three lines of the menu icon, and where they go to form an X. */
const BURGER = {
  top: { x1: 4, y1: 7, x2: 20, y2: 7 },
  middle: { x1: 4, y1: 12, x2: 20, y2: 12 },
  bottom: { x1: 4, y1: 17, x2: 20, y2: 17 },
} as const
const BURGER_AS_X = {
  top: { x1: 6, y1: 6, x2: 18, y2: 18 },
  middle: { x1: 12, y1: 12, x2: 12, y2: 12 },
  bottom: { x1: 6, y1: 18, x2: 18, y2: 6 },
} as const
type BurgerLine = keyof typeof BURGER
const BURGER_LINES: readonly BurgerLine[] = ['top', 'middle', 'bottom']

/* Turns the menu icon into an X (or back) by moving the ends of its lines. */
const morphBurger = (
  icon: SVGSVGElement,
  shape: typeof BURGER | typeof BURGER_AS_X,
  duration: number,
): void => {
  for (const name of BURGER_LINES) {
    const line = icon.querySelector(`[data-burger-line="${name}"]`)
    if (line) {
      gsap.to(line, {
        attr: shape[name],
        duration,
        ease: 'expo.inOut',
        overwrite: true,
      })
    }
  }
}

/**
 * Full-screen menu for phones, opened from the header. It is a native modal
 * dialog, so focus stays inside and Escape closes it. The panel unrolls from
 * the top and every item rises in turn; on closing they leave in reverse
 * before the panel rolls back up. With reduced motion it simply opens and
 * closes.
 */
export const SiteMenu = ({
  links,
  whatsappLabel,
  email,
  contactHref = `#${CONTACT_ANCHOR}`,
}: SiteMenuProps) => {
  const [open, setOpen] = useState(false)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const burgerRef = useRef<SVGSVGElement>(null)
  const leaving = useRef(false)

  /* While the menu is open the page behind it does not scroll. */
  useEffect(() => {
    if (!open) return undefined
    const { overflow } = document.body.style
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = overflow
    }
  }, [open])

  /* Leaving the page mid-animation stops it. */
  useEffect(
    () => () => {
      const dialog = dialogRef.current
      if (dialog) {
        gsap.killTweensOf([dialog, ...menuItems(dialog), ...closeParts(dialog)])
      }
      const burger = burgerRef.current
      if (burger) gsap.killTweensOf(burger.querySelectorAll('line'))
    },
    [],
  )

  const openMenu = () => {
    const dialog = dialogRef.current
    if (!dialog || dialog.open) return
    leaving.current = false
    dialog.showModal()
    setOpen(true)
    if (!motionAllowed()) return
    if (burgerRef.current) morphBurger(burgerRef.current, BURGER_AS_X, 0.5)
    gsap
      .timeline({ defaults: { ease: EASE_OUT } })
      .fromTo(dialog, { clipPath: CLOSED }, { clipPath: OPEN, duration: 0.7 })
      .fromTo(
        menuItems(dialog),
        { opacity: 0, yPercent: 60 },
        { opacity: 1, yPercent: 0, duration: 0.8, stagger: 0.06 },
        0.18,
      )
      .fromTo(
        dialog.querySelectorAll('[data-close-icon]'),
        { rotation: -90 },
        { rotation: 0, duration: 0.9, transformOrigin: '50% 50%' },
        0.3,
      )
      .fromTo(
        dialog.querySelectorAll('[data-close-line]'),
        { strokeDashoffset: CLOSE_STROKE },
        { strokeDashoffset: 0, duration: 0.6, stagger: 0.1 },
        0.32,
      )
      .fromTo(
        dialog.querySelectorAll('[data-close-letter]'),
        { yPercent: 110 },
        { yPercent: 0, duration: 0.7, stagger: 0.035 },
        0.38,
      )
  }

  const closeMenu = () => {
    const dialog = dialogRef.current
    if (!dialog?.open || leaving.current) return
    if (!motionAllowed()) {
      dialog.close()
      return
    }
    leaving.current = true
    gsap
      .timeline({ onComplete: () => dialog.close() })
      .to(
        dialog.querySelectorAll('[data-close-line]'),
        {
          strokeDashoffset: CLOSE_STROKE,
          duration: 0.25,
          ease: 'power2.in',
          stagger: 0.05,
        },
        0,
      )
      .to(
        dialog.querySelectorAll('[data-close-letter]'),
        {
          yPercent: -110,
          duration: 0.25,
          ease: 'power2.in',
          stagger: 0.02,
        },
        0,
      )
      .to(menuItems(dialog), {
        opacity: 0,
        yPercent: -40,
        duration: 0.3,
        ease: 'power2.in',
        stagger: { each: 0.04, from: 'end' },
      })
      .to(
        dialog,
        { clipPath: CLOSED, duration: 0.5, ease: 'expo.inOut' },
        '-=0.12',
      )
  }

  /* Runs however the dialog closed: a button, a link or the end of the way out. */
  const handleClose = () => {
    leaving.current = false
    const dialog = dialogRef.current
    if (dialog) {
      const targets = [dialog, ...menuItems(dialog), ...closeParts(dialog)]
      gsap.killTweensOf(targets)
      gsap.set(targets, { clearProps: 'all' })
    }
    const burger = burgerRef.current
    if (burger) morphBurger(burger, BURGER, motionAllowed() ? 0.5 : 0)
    setOpen(false)
  }

  /* Escape: play the way out instead of vanishing. */
  const handleCancel = (event: SyntheticEvent<HTMLDialogElement>) => {
    event.preventDefault()
    closeMenu()
  }

  return (
    <div className="md:hidden">
      <IconButton
        label="Abrir menú"
        size="lg"
        aria-expanded={open}
        aria-controls="site-menu"
        onClick={openMenu}
      >
        <svg
          ref={burgerRef}
          width={22}
          height={22}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="round"
          aria-hidden="true"
          focusable="false"
        >
          {BURGER_LINES.map((name) => (
            <line key={name} data-burger-line={name} {...BURGER[name]} />
          ))}
        </svg>
      </IconButton>
      <dialog
        ref={dialogRef}
        id="site-menu"
        aria-label="Menú"
        onClose={handleClose}
        onCancel={handleCancel}
        className="m-0 h-dvh max-h-none w-full max-w-none flex-col bg-night-950 px-6 pb-10 text-content-primary backdrop:bg-transparent open:flex"
      >
        <div
          data-menu-item=""
          className="flex h-16 items-center justify-between"
        >
          <Logo height={26} />
          <Button
            variant="ghost"
            size="sm"
            icon={
              <svg
                data-close-icon=""
                width={16}
                height={16}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.75}
                strokeLinecap="round"
                aria-hidden="true"
                focusable="false"
                className="transition-[rotate] duration-(--duration-slow) ease-out-soft group-hover:rotate-90 group-focus-visible:rotate-90 motion-reduce:transition-none"
              >
                <line
                  data-close-line=""
                  x1={18}
                  y1={6}
                  x2={6}
                  y2={18}
                  strokeDasharray={CLOSE_STROKE}
                />
                <line
                  data-close-line=""
                  x1={6}
                  y1={6}
                  x2={18}
                  y2={18}
                  strokeDasharray={CLOSE_STROKE}
                />
              </svg>
            }
            onClick={closeMenu}
            aria-label="Cerrar"
            className="group font-mono"
          >
            <span aria-hidden="true" className="inline-flex overflow-hidden">
              {CLOSE_LETTERS.map((letter, index) => (
                <span
                  // oxlint-disable-next-line react/no-array-index-key -- letters repeat; their place is their identity
                  key={index}
                  data-close-letter=""
                  className="inline-block"
                >
                  {letter}
                </span>
              ))}
            </span>
          </Button>
        </div>
        <nav aria-label="Menú" className="mt-10 flex flex-col gap-6">
          {links.map((link, index) => (
            <div key={link.href} data-menu-item="">
              <SiteLinkItem
                link={link}
                onClick={closeMenu}
                className="group flex items-baseline gap-4 font-display text-[32px] leading-tight font-light tracking-[-2px] text-content-primary/80 transition-colors duration-(--duration-slow) hover:text-content-primary focus-visible:text-content-primary"
              >
                <span className="font-mono text-note text-cyan-300 transition-transform duration-(--duration-slow) ease-out-soft group-hover:translate-x-1 group-focus-visible:translate-x-1 motion-reduce:transform-none">
                  {String(index + 1).padStart(2, '0')}
                </span>
                {link.label}
              </SiteLinkItem>
            </div>
          ))}
        </nav>
        <div className="mt-auto flex flex-col gap-4">
          <a
            href={contactHref}
            onClick={closeMenu}
            data-menu-item=""
            className={buttonStyles({ size: 'lg' })}
          >
            Conversemos
            <ArrowRightIcon width={18} height={18} />
          </a>
          <p data-menu-item="" className="text-note text-content-tertiary">
            WhatsApp {whatsappLabel} · {email}
          </p>
        </div>
      </dialog>
    </div>
  )
}
