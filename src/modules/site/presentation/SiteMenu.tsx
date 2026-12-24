'use client'

import { ArrowRightIcon, buttonStyles, gsap, motionAllowed } from '@shared/ui'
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
const LABEL_HIDDEN = 'inset(0% 100% 0% 0%)'
const LABEL_SHOWN = 'inset(0% 0% 0% 0%)'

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

const TOGGLE_CLASSES =
  'group inline-flex h-9 min-w-9 shrink-0 cursor-pointer items-center justify-end gap-2 rounded-control text-content-secondary transition-colors duration-(--duration-base) hover:text-content-primary focus-visible:text-content-primary focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-cyan-300'

const menuItems = (dialog: HTMLDialogElement): HTMLElement[] =>
  gsap.utils.toArray<HTMLElement>('[data-menu-item]', dialog)

const animatedParts = (dialog: HTMLDialogElement): Element[] =>
  gsap.utils.toArray<Element>(
    '[data-menu-panel], [data-menu-item], [data-close-label], [data-burger-line]',
    dialog,
  )

/* Moves the ends of the icon's lines: three lines become an X, or back. */
const morphBurger = (
  dialog: HTMLDialogElement,
  shape: typeof BURGER | typeof BURGER_AS_X,
): gsap.core.Timeline => {
  const timeline = gsap.timeline()
  for (const name of BURGER_LINES) {
    timeline.to(
      dialog.querySelectorAll(`[data-burger-line="${name}"]`),
      { attr: shape[name], duration: 0.55, ease: 'expo.inOut' },
      0,
    )
  }
  return timeline
}

/** The menu icon: three lines that the menu turns into an X. */
const BurgerIcon = () => (
  <svg
    width={22}
    height={22}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.75}
    strokeLinecap="round"
    aria-hidden="true"
    focusable="false"
    className="shrink-0"
  >
    {BURGER_LINES.map((name) => (
      <line key={name} data-burger-line={name} {...BURGER[name]} />
    ))}
  </svg>
)

/**
 * Full-screen menu for phones. The header stays where it is: the logo does
 * not move, and the same menu button turns its three lines into an X while
 * «Cerrar» reveals itself to its left, from left to right. The panel
 * unrolls under the header and every item rises in turn; on closing it all
 * plays back in reverse. It is a native modal dialog, so focus stays inside
 * and Escape closes it. With reduced motion it simply opens and closes.
 */
export const SiteMenu = ({
  links,
  whatsappLabel,
  email,
  contactHref = `#${CONTACT_ANCHOR}`,
}: SiteMenuProps) => {
  const [open, setOpen] = useState(false)
  const dialogRef = useRef<HTMLDialogElement>(null)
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
      if (dialog) gsap.killTweensOf(animatedParts(dialog))
    },
    [],
  )

  const openMenu = () => {
    const dialog = dialogRef.current
    if (!dialog || dialog.open) return
    leaving.current = false
    dialog.showModal()
    /* Focus the menu itself, so no button wears a focus ring after a tap. */
    dialog.focus()
    setOpen(true)
    if (!motionAllowed()) {
      gsap.set(dialog.querySelectorAll('[data-close-label]'), {
        clipPath: LABEL_SHOWN,
      })
      for (const name of BURGER_LINES) {
        gsap.set(dialog.querySelectorAll(`[data-burger-line="${name}"]`), {
          attr: BURGER_AS_X[name],
        })
      }
      return
    }
    gsap
      .timeline({ defaults: { ease: EASE_OUT } })
      .add(morphBurger(dialog, BURGER_AS_X), 0)
      .fromTo(
        dialog.querySelectorAll('[data-close-label]'),
        { clipPath: LABEL_HIDDEN, x: -8, opacity: 0 },
        { clipPath: LABEL_SHOWN, x: 0, opacity: 1, duration: 0.6 },
        0.3,
      )
      .fromTo(
        dialog.querySelectorAll('[data-menu-panel]'),
        { clipPath: CLOSED },
        { clipPath: OPEN, duration: 0.7 },
        0,
      )
      .fromTo(
        menuItems(dialog),
        { opacity: 0, yPercent: 60 },
        { opacity: 1, yPercent: 0, duration: 0.8, stagger: 0.06 },
        0.18,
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
        menuItems(dialog),
        {
          opacity: 0,
          yPercent: -40,
          duration: 0.3,
          ease: 'power2.in',
          stagger: { each: 0.04, from: 'end' },
        },
        0,
      )
      .to(
        dialog.querySelectorAll('[data-close-label]'),
        {
          clipPath: LABEL_HIDDEN,
          x: -8,
          opacity: 0,
          duration: 0.3,
          ease: 'power2.in',
        },
        0,
      )
      .add(morphBurger(dialog, BURGER), 0.1)
      .to(
        dialog.querySelectorAll('[data-menu-panel]'),
        { clipPath: CLOSED, duration: 0.5, ease: 'expo.inOut' },
        0.18,
      )
  }

  /* Runs however the dialog closed: the button, a link or the end of the way out. */
  const handleClose = () => {
    leaving.current = false
    const dialog = dialogRef.current
    if (dialog) {
      const parts = animatedParts(dialog)
      gsap.killTweensOf(parts)
      gsap.set(parts, { clearProps: 'all' })
      for (const name of BURGER_LINES) {
        gsap.set(dialog.querySelectorAll(`[data-burger-line="${name}"]`), {
          attr: BURGER[name],
        })
      }
    }
    setOpen(false)
  }

  /* Escape: play the way out instead of vanishing. */
  const handleCancel = (event: SyntheticEvent<HTMLDialogElement>) => {
    event.preventDefault()
    closeMenu()
  }

  return (
    <div className="md:hidden">
      <button
        type="button"
        aria-label="Abrir menú"
        aria-expanded={open}
        aria-controls="site-menu"
        onClick={openMenu}
        className={`${TOGGLE_CLASSES} ${open ? 'invisible' : ''}`}
      >
        <BurgerIcon />
      </button>
      <dialog
        ref={dialogRef}
        id="site-menu"
        aria-label="Menú"
        onClose={handleClose}
        onCancel={handleCancel}
        tabIndex={-1}
        className="m-0 h-dvh max-h-none w-full max-w-none bg-transparent p-0 text-content-primary backdrop:bg-transparent open:block focus:outline-none"
      >
        {/* Same place as the header's menu button, so it seems to stay put. */}
        <div className="relative z-10 flex h-16 items-center justify-end px-6">
          <button
            type="button"
            aria-label="Cerrar"
            onClick={closeMenu}
            className={TOGGLE_CLASSES}
          >
            <span
              data-close-label=""
              aria-hidden="true"
              className="font-mono text-admin-small [clip-path:inset(0%_100%_0%_0%)]"
            >
              Cerrar
            </span>
            <span className="transition-[rotate] duration-(--duration-slow) ease-out-soft group-hover:rotate-90 group-focus-visible:rotate-90 motion-reduce:transition-none">
              <BurgerIcon />
            </span>
          </button>
        </div>
        <div
          data-menu-panel=""
          className="absolute inset-x-0 top-16 bottom-0 flex flex-col border-t border-line-subtle bg-night-950 px-6 pb-10"
        >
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
        </div>
      </dialog>
    </div>
  )
}
