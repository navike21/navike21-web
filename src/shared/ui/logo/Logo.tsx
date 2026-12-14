import { useId } from 'react'

type LogoProps = {
  readonly className?: string
}

/** Provisional isotype; replace with the official SVG from "navike21 · Identidad de marca". */
export const Logo = ({ className }: LogoProps) => {
  const gradientId = useId()

  return (
    <span className={`inline-flex items-center gap-2 ${className ?? ''}`}>
      <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#17cadd" />
            <stop offset="1" stopColor="#3929b3" />
          </linearGradient>
        </defs>
        <circle cx="16" cy="16" r="16" fill={`url(#${gradientId})`} />
        <path
          d="M11 22V12.5h2.6v1.4c.8-1.1 1.9-1.7 3.4-1.7 2.4 0 3.9 1.6 3.9 4.2V22h-2.7v-5.2c0-1.4-.7-2.2-2-2.2s-2.5.9-2.5 2.6V22Z"
          fill="#ffffff"
        />
      </svg>
      <span className="font-display text-[22px] leading-none font-light tracking-tight">
        navike21
      </span>
    </span>
  )
}
