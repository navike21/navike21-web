const HTML_ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
}

export const escapeHtml = (value: string): string =>
  value.replaceAll(
    /[&<>"']/g,
    (character) => HTML_ESCAPES[character] ?? character,
  )

export type EmailContent = {
  readonly title: string
  readonly paragraphs: readonly string[]
  readonly action: { readonly label: string; readonly url: URL }
  readonly footnote: string
}

export const renderEmailText = ({
  title,
  paragraphs,
  action,
  footnote,
}: EmailContent): string =>
  [
    title,
    '',
    ...paragraphs,
    '',
    `${action.label}: ${action.url.href}`,
    '',
    footnote,
  ].join('\n')

export const renderEmailHtml = ({
  title,
  paragraphs,
  action,
  footnote,
}: EmailContent): string => {
  const body = paragraphs
    .map(
      (paragraph) => `<p style="margin:0 0 16px">${escapeHtml(paragraph)}</p>`,
    )
    .join('')
  return `<!doctype html><html lang="es"><body style="margin:0;padding:32px;background:#0b1020;color:#ffffff;font-family:Inter,Arial,sans-serif;font-size:15px;line-height:1.5"><div style="max-width:480px;margin:0 auto;padding:32px;background:#121a33;border-radius:24px"><h1 style="margin:0 0 24px;font-family:Poppins,Arial,sans-serif;font-weight:300;font-size:28px">${escapeHtml(title)}</h1>${body}<p style="margin:24px 0"><a href="${escapeHtml(action.url.href)}" style="display:inline-block;padding:12px 24px;border-radius:999px;background:#007786;color:#ffffff;font-weight:600;text-decoration:none">${escapeHtml(action.label)}</a></p><p style="margin:0;color:rgba(255,255,255,0.6);font-size:13px">${escapeHtml(footnote)}</p></div></body></html>`
}

const LIMA_TIME_ZONE = 'America/Lima'

export const formatLimaDateTime = (date: Date): string =>
  new Intl.DateTimeFormat('es-PE', {
    dateStyle: 'long',
    timeStyle: 'short',
    timeZone: LIMA_TIME_ZONE,
  }).format(date)
