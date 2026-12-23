import { splitHighlight, type PageTexts } from '../domain/pageTexts'

/** A small picture of the home hero that follows the form as it changes. */
export const HomeHeroPreview = ({ texts }: { readonly texts: PageTexts }) => {
  const title = splitHighlight(
    texts['hero.title'] ?? '',
    texts['hero.highlight'] ?? '',
  )
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <p className="font-mono text-admin-label text-content-tertiary uppercase">
          Así se verá
        </p>
        <span className="rounded-full border border-line-base px-2 py-0.5 text-admin-small text-content-secondary">
          Borrador
        </span>
      </div>
      <div
        aria-hidden="true"
        className="relative isolate flex flex-col gap-3 overflow-hidden rounded-card border border-line-subtle bg-night-950 p-6"
      >
        <span className="absolute -right-16 -bottom-24 -z-10 size-64 rounded-full bg-violet-300/25 blur-3xl" />
        <span className="absolute -top-20 -right-10 -z-10 size-48 rounded-full bg-cyan-500/20 blur-3xl" />
        <p className="font-mono text-[9px] tracking-[0.5px] text-cyan-300 uppercase">
          {texts['hero.eyebrow']}
        </p>
        <p className="font-display text-[30px] leading-[1.05] font-light">
          {title.before}
          <span className="text-gradient-luminous">{title.word}</span>
          {title.after}
        </p>
        <p className="text-[11px] text-content-secondary">
          {texts['hero.text']}
        </p>
        <span className="w-fit rounded-full bg-gradient-button px-3 py-1.5 text-[11px] font-semibold">
          {texts['hero.ctaLabel']}
        </span>
      </div>
      <p className="rounded-card border border-status-warning/30 bg-status-warning-soft px-4 py-3 text-admin-small text-status-warning">
        La vista previa se actualiza mientras escribes. Nada cambia en la web
        hasta que guardes.
      </p>
    </div>
  )
}
