'use client'

import {
  ArrowRightIcon,
  Button,
  buttonStyles,
  CloseIcon,
  gsap,
  IconButton,
  Logo,
  MenuIcon,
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
      if (dialog) gsap.killTweensOf([dialog, ...menuItems(dialog)])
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
    gsap
      .timeline({ defaults: { ease: EASE_OUT } })
      .fromTo(dialog, { clipPath: CLOSED }, { clipPath: OPEN, duration: 0.7 })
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
      const targets = [dialog, ...menuItems(dialog)]
      gsap.killTweensOf(targets)
      gsap.set(targets, { clearProps: 'all' })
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
      <IconButton
        label="Abrir menú"
        size="lg"
        aria-expanded={open}
        aria-controls="site-menu"
        onClick={openMenu}
      >
        <MenuIcon width={22} height={22} />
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
            icon={<CloseIcon width={16} height={16} />}
            onClick={closeMenu}
            className="font-mono"
          >
            Cerrar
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
