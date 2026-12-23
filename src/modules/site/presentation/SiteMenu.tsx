'use client'

import {
  ArrowRightIcon,
  Button,
  buttonStyles,
  CloseIcon,
  IconButton,
  Logo,
  MenuIcon,
} from '@shared/ui'
import { useCallback, useEffect, useRef, useState } from 'react'

import { CONTACT_ANCHOR, type SiteLink } from './siteLayout'
import { SiteLinkItem } from './SiteLinkItem'

type SiteMenuProps = {
  readonly links: readonly SiteLink[]
  readonly whatsappLabel: string
  readonly email: string
  readonly contactHref?: string
}

/** Opens the native dialog as a modal: focus stays inside and Escape closes it. */
const useModal = (open: boolean) => {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return undefined
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
    const { overflow } = document.body.style
    if (open) document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = overflow
    }
  }, [open])
  return ref
}

/** Full-screen menu for phones, opened from the header. */
export const SiteMenu = ({
  links,
  whatsappLabel,
  email,
  contactHref = `#${CONTACT_ANCHOR}`,
}: SiteMenuProps) => {
  const [open, setOpen] = useState(false)
  const close = useCallback(() => setOpen(false), [])
  const dialogRef = useModal(open)

  return (
    <div className="md:hidden">
      <IconButton
        label="Abrir menú"
        size="lg"
        aria-expanded={open}
        aria-controls="site-menu"
        onClick={() => setOpen(true)}
      >
        <MenuIcon width={22} height={22} />
      </IconButton>
      <dialog
        ref={dialogRef}
        id="site-menu"
        aria-label="Menú"
        onClose={close}
        className="m-0 h-dvh max-h-none w-full max-w-none flex-col bg-night-950 px-6 pb-10 text-content-primary backdrop:bg-night-950 open:flex"
      >
        <div className="flex h-16 items-center justify-between">
          <Logo height={26} />
          <Button
            variant="ghost"
            size="sm"
            icon={<CloseIcon width={16} height={16} />}
            onClick={close}
            className="font-mono"
          >
            Cerrar
          </Button>
        </div>
        <nav aria-label="Menú" className="mt-10 flex flex-col gap-6">
          {links.map((link, index) => (
            <SiteLinkItem
              key={link.href}
              link={link}
              onClick={close}
              className="flex items-baseline gap-4 font-display text-[32px] leading-tight font-light tracking-[-2px] text-content-primary/80 hover:text-content-primary"
            >
              <span className="font-mono text-note text-cyan-300">
                {String(index + 1).padStart(2, '0')}
              </span>
              {link.label}
            </SiteLinkItem>
          ))}
        </nav>
        <div className="mt-auto flex flex-col gap-4">
          <a
            href={contactHref}
            onClick={close}
            className={buttonStyles({ size: 'lg' })}
          >
            Conversemos
            <ArrowRightIcon width={18} height={18} />
          </a>
          <p className="text-note text-content-tertiary">
            WhatsApp {whatsappLabel} · {email}
          </p>
        </div>
      </dialog>
    </div>
  )
}
