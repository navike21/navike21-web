import { BRAND, FONTS, light, themeClass } from './emailTheme'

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

/** Escapes text written by people and keeps their line breaks. */
const escapeMultiline = (value: string): string =>
  escapeHtml(value).replaceAll(/\r?\n/g, '<br>')

type EmailAction = {
  readonly label: string
  readonly url: URL
}

type EmailDetail = {
  readonly label: string
  readonly value: string
}

type NoteTone = 'info' | 'security' | 'alert'

export type EmailBlock =
  | { readonly kind: 'paragraphs'; readonly items: readonly string[] }
  | { readonly kind: 'details'; readonly rows: readonly EmailDetail[] }
  | { readonly kind: 'quote'; readonly label: string; readonly text: string }
  | { readonly kind: 'list'; readonly items: readonly string[] }
  | {
      readonly kind: 'button'
      readonly action: EmailAction
      readonly variant?: 'primary' | 'secondary'
      /** Writes the link under the button for clients that hide buttons. */
      readonly fallback?: boolean
    }
  | {
      readonly kind: 'buttons'
      readonly primary: EmailAction
      readonly secondary: EmailAction
    }
  | { readonly kind: 'note'; readonly tone: NoteTone; readonly text: string }
  | {
      readonly kind: 'signature'
      readonly closing: string
      readonly name: string
    }

const TABLE = 'role="presentation" cellpadding="0" cellspacing="0" border="0"'

const TEXT_STYLE = `margin:0;font-family:${FONTS.body};font-size:16px;line-height:26px;font-weight:400`
const SMALL_STYLE = `margin:0;font-family:${FONTS.body};font-size:13px;line-height:20px;font-weight:400`
const LABEL_STYLE = `font-family:${FONTS.mono};font-size:11px;line-height:16px;font-weight:500;letter-spacing:0.08em;text-transform:uppercase`

export const assetUrl = (siteUrl: URL, file: string): string =>
  escapeHtml(new URL(`/email/${file}`, siteUrl).href)

/** Icons ship in two colors: one for light mode and one for dark mode. */
const themedIcon = (siteUrl: URL, name: string, size = 20): string =>
  `<img class="light-only" src="${assetUrl(siteUrl, `icono-${name}-claro@2x.png`)}" width="${size}" height="${size}" alt="" style="display:block;border:0">` +
  `<!--[if !mso]><!--><img class="dark-only" src="${assetUrl(siteUrl, `icono-${name}-oscuro@2x.png`)}" width="${size}" height="${size}" alt="" style="display:none;max-height:0;overflow:hidden;border:0"><!--<![endif]-->`

const paragraphs = (items: readonly string[]): string =>
  items
    .map(
      (item, index) =>
        `<p class="${themeClass('color', 'body')}" style="${TEXT_STYLE};color:${light('body')};margin-top:${index === 0 ? 0 : 12}px">${escapeHtml(item)}</p>`,
    )
    .join('')

const detailRow = (row: EmailDetail, isLast: boolean): string => {
  const border = isLast ? '' : `border-bottom:1px solid ${light('border')};`
  const borderClass = isLast ? '' : ` ${themeClass('border-color', 'border')}`
  return (
    `<tr><td class="detail-label ${themeClass('color', 'muted')}${borderClass}" width="120" valign="top" style="${border}${LABEL_STYLE};line-height:22px;color:${light('muted')};padding:12px 16px 12px 0">${escapeHtml(row.label)}</td>` +
    `<td class="detail-value ${themeClass('color', 'title')}${borderClass}" valign="top" style="${border}font-family:${FONTS.body};font-size:15px;line-height:22px;font-weight:500;color:${light('title')};padding:12px 0">${escapeHtml(row.value)}</td></tr>`
  )
}

const details = (rows: readonly EmailDetail[]): string =>
  `<table ${TABLE} width="100%" class="${themeClass('background-color', 'block')}" bgcolor="${light('block')}" style="background-color:${light('block')};border-radius:12px"><tr><td style="padding:4px 20px">` +
  `<table ${TABLE} width="100%">${rows.map((row, index) => detailRow(row, index === rows.length - 1)).join('')}</table>` +
  '</td></tr></table>'

const quote = (label: string, text: string): string =>
  `<table ${TABLE} width="100%" class="${themeClass('background-color', 'block')}" bgcolor="${light('block')}" style="background-color:${light('block')};border-radius:12px"><tr><td style="padding:16px 20px">` +
  `<p class="${themeClass('color', 'muted')}" style="margin:0 0 8px;${LABEL_STYLE};color:${light('muted')}">${escapeHtml(label)}</p>` +
  `<p class="${themeClass('color', 'body')}" style="${TEXT_STYLE};color:${light('body')}">${escapeMultiline(text)}</p>` +
  '</td></tr></table>'

const list = (siteUrl: URL, items: readonly string[]): string =>
  `<table ${TABLE} width="100%">${items
    .map(
      (item, index) =>
        `<tr><td width="32" valign="top" style="padding-top:${index === 0 ? 3 : 13}px">${themedIcon(siteUrl, 'check')}</td>` +
        `<td class="${themeClass('color', 'body')}" style="${TEXT_STYLE};color:${light('body')};padding-top:${index === 0 ? 0 : 10}px">${escapeHtml(item)}</td></tr>`,
    )
    .join('')}</table>`

/**
 * The border matches the gradient's ends, so it is invisible here; it keeps the
 * button's outline when a mail app's dark mode drops backgrounds (Thunderbird).
 */
const primaryButton = (action: EmailAction): string =>
  `<td class="btn" bgcolor="${BRAND.button}" style="border-radius:999px;background-color:${BRAND.button};background-image:${BRAND.buttonGradient}">` +
  `<a href="${escapeHtml(action.url.href)}" target="_blank" style="display:inline-block;padding:12.5px 26.5px;border:1.5px solid ${BRAND.button};border-right-color:${BRAND.buttonEnd};font-family:${FONTS.body};font-size:15px;line-height:20px;font-weight:600;color:${BRAND.white};text-decoration:none;border-radius:999px">${escapeHtml(action.label)}</a></td>`

const secondaryButton = (action: EmailAction): string =>
  `<td class="btn" style="border-radius:999px">` +
  `<a class="${themeClass('color', 'link')} ${themeClass('border-color', 'border')}" href="${escapeHtml(action.url.href)}" target="_blank" style="display:inline-block;padding:13px 27px;font-family:${FONTS.body};font-size:15px;line-height:20px;font-weight:600;color:${light('link')};text-decoration:none;border:1.5px solid ${light('border')};border-radius:999px">${escapeHtml(action.label)}</a></td>`

const fallbackLink = (url: URL): string =>
  `<p class="${themeClass('color', 'muted')}" style="${SMALL_STYLE};color:${light('muted')};margin-top:16px">¿El botón no funciona? Copia este enlace en tu navegador:</p>` +
  `<p style="${SMALL_STYLE};margin-top:4px;word-break:break-all"><a class="${themeClass('color', 'link')}" href="${escapeHtml(url.href)}" target="_blank" style="color:${light('link')};text-decoration:underline">${escapeHtml(url.href)}</a></p>`

const button = (block: Extract<EmailBlock, { kind: 'button' }>): string => {
  const cell =
    block.variant === 'secondary'
      ? secondaryButton(block.action)
      : primaryButton(block.action)
  const link = block.fallback ? fallbackLink(block.action.url) : ''
  return `<table ${TABLE} class="btn-table"><tr>${cell}</tr></table>${link}`
}

const buttons = (primary: EmailAction, secondary: EmailAction): string =>
  `<table ${TABLE} class="btn-table"><tr>${primaryButton(primary)}<td class="btn-gap" width="12" style="font-size:0;line-height:0">&nbsp;</td>${secondaryButton(secondary)}</tr></table>`

const NOTE_STYLE: Record<
  NoteTone,
  {
    readonly icon: string
    readonly fill: 'info' | 'block' | 'alert'
    readonly line: 'borderInfo' | 'border' | 'borderAlert'
  }
> = {
  info: { icon: 'info', fill: 'info', line: 'borderInfo' },
  security: { icon: 'candado', fill: 'block', line: 'border' },
  alert: { icon: 'alerta', fill: 'alert', line: 'borderAlert' },
}

const note = (siteUrl: URL, tone: NoteTone, text: string): string => {
  const style = NOTE_STYLE[tone]
  return (
    `<table ${TABLE} width="100%" class="${themeClass('background-color', style.fill)} ${themeClass('border-color', style.line)}" bgcolor="${light(style.fill)}" style="border-collapse:separate;background-color:${light(style.fill)};border:1px solid ${light(style.line)};border-radius:12px"><tr>` +
    `<td width="32" valign="top" style="padding:16px 0 16px 20px">${themedIcon(siteUrl, style.icon)}</td>` +
    `<td class="${themeClass('color', 'body')}" style="${SMALL_STYLE};color:${light('body')};padding:16px 20px 16px 12px">${escapeHtml(text)}</td>` +
    '</tr></table>'
  )
}

const signature = (closing: string, name: string): string =>
  `<p class="${themeClass('color', 'body')}" style="${TEXT_STYLE};color:${light('body')}">${escapeHtml(closing)}</p>` +
  `<p class="${themeClass('color', 'title')}" style="${TEXT_STYLE};font-weight:600;color:${light('title')}">${escapeHtml(name)}</p>`

export const renderBlockHtml = (block: EmailBlock, siteUrl: URL): string => {
  switch (block.kind) {
    case 'paragraphs':
      return paragraphs(block.items)
    case 'details':
      return details(block.rows)
    case 'quote':
      return quote(block.label, block.text)
    case 'list':
      return list(siteUrl, block.items)
    case 'button':
      return button(block)
    case 'buttons':
      return buttons(block.primary, block.secondary)
    case 'note':
      return note(siteUrl, block.tone, block.text)
    default:
      return signature(block.closing, block.name)
  }
}

export const renderBlockText = (block: EmailBlock): string => {
  switch (block.kind) {
    case 'paragraphs':
      return block.items.join('\n\n')
    case 'details':
      return block.rows.map((row) => `${row.label}: ${row.value}`).join('\n')
    case 'quote':
      return `${block.label}:\n${block.text}`
    case 'list':
      return block.items.map((item) => `- ${item}`).join('\n')
    case 'button':
      return `${block.action.label}: ${block.action.url.href}`
    case 'buttons':
      return `${block.primary.label}: ${block.primary.url.href}\n${block.secondary.label}: ${block.secondary.url.href}`
    case 'note':
      return block.text
    default:
      return `${block.closing}\n${block.name}`
  }
}
