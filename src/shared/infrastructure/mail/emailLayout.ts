import {
  assetUrl,
  escapeHtml,
  renderBlockHtml,
  renderBlockText,
  type EmailBlock,
} from './emailBlocks'
import { BRAND, FONTS, darkModeCss, light, themeClass } from './emailTheme'
import { withEmailUtm } from './utm'

export type EmailTemplate = {
  readonly subject: string
  /** Shown next to the subject in the inbox. Up to 90 characters. */
  readonly preview: string
  readonly eyebrow: string
  readonly title: string
  readonly blocks: readonly EmailBlock[]
  /**
   * utm_campaign for links to the public site, set only on emails that go to
   * people outside the team. The footer's site link carries it too.
   */
  readonly campaign?: string
  readonly footer: {
    /** Why the person gets this email. */
    readonly reason: string
    readonly unsubscribeUrl?: URL
  }
}

export type RenderedEmail = {
  readonly subject: string
  readonly text: string
  readonly html: string
}

export const COMPANY_LINE = 'NAVIKE21 E.I.R.L. · RUC 20608133209 · Lima, Perú'
const UNSUBSCRIBE_LABEL = 'Darte de baja'

const TABLE = 'role="presentation" cellpadding="0" cellspacing="0" border="0"'
const SMALL = `font-family:${FONTS.body};font-size:13px;line-height:20px;font-weight:400`

/** Pads the hidden preview so mail apps don't fill it with body text. */
const PREVIEW_PADDING = '&#847;&zwnj;&nbsp;'.repeat(40)

const LAYOUT_CSS =
  'body{margin:0;padding:0;width:100%!important;-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%}' +
  'table{border-collapse:collapse}img{border:0;outline:none;text-decoration:none}' +
  '@media only screen and (max-width:620px){' +
  '.container{width:100%!important}.outer{padding:12px 12px 24px!important}' +
  '.px{padding-left:24px!important;padding-right:24px!important}' +
  '.band{padding-top:20px!important;padding-bottom:20px!important}' +
  '.body-cell{padding-top:28px!important;padding-bottom:28px!important}' +
  '.title{font-size:26px!important;line-height:34px!important}' +
  '.detail-label,.detail-value{display:block!important;width:auto!important}' +
  '.detail-label{padding:12px 0 2px!important;border-bottom:0!important}' +
  '.detail-value{padding:0 0 12px!important}' +
  '.btn-table,.btn{width:100%!important}.btn{display:block!important}.btn a{display:block!important;text-align:center!important}' +
  '.btn-gap{display:block!important;height:12px!important;width:auto!important}' +
  '}'

const head = (subject: string): string =>
  '<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
  '<meta name="x-apple-disable-message-reformatting"><meta name="format-detection" content="telephone=no,address=no,email=no,date=no">' +
  '<meta name="color-scheme" content="light dark"><meta name="supported-color-schemes" content="light dark">' +
  `<title>${escapeHtml(subject)}</title>` +
  `<link href="${FONTS.stylesheet}" rel="stylesheet">` +
  `<style>:root{color-scheme:light dark;supported-color-schemes:light dark}${LAYOUT_CSS}${darkModeCss()}</style></head>`

const header = (siteUrl: URL): string => {
  const band = assetUrl(siteUrl, 'cabecera-fondo@2x.jpg')
  return (
    `<tr><td class="band px" background="${band}" bgcolor="${BRAND.night}" style="background-color:${BRAND.night};background-image:url('${band}');background-size:cover;background-position:center;padding:28px 40px">` +
    `<img src="${assetUrl(siteUrl, 'logo-navike21-negativo@2x.png')}" width="113" height="28" alt="navike21" style="display:block;border:0;color:${BRAND.white};font-family:${FONTS.title};font-size:20px">` +
    '</td></tr>' +
    `<tr><td height="3" bgcolor="${BRAND.line}" style="height:3px;font-size:0;line-height:0;background-color:${BRAND.line};background-image:${BRAND.lineGradient}">&nbsp;</td></tr>`
  )
}

const intro = (template: EmailTemplate): string =>
  `<p class="${themeClass('color', 'eyebrow')}" style="margin:0;font-family:${FONTS.mono};font-size:11px;line-height:16px;font-weight:500;letter-spacing:0.1em;text-transform:uppercase;color:${light('eyebrow')}">${escapeHtml(template.eyebrow)}</p>` +
  `<h1 class="title ${themeClass('color', 'title')}" style="margin:10px 0 0;font-family:${FONTS.title};font-size:30px;line-height:38px;font-weight:300;letter-spacing:-0.01em;color:${light('title')}">${escapeHtml(template.title)}</h1>`

const body = (template: EmailTemplate, siteUrl: URL): string =>
  `<tr><td class="body-cell px" style="padding:40px 40px 44px">${intro(template)}${template.blocks
    .map(
      (block) =>
        `<div style="margin-top:24px">${renderBlockHtml(block, siteUrl)}</div>`,
    )
    .join('')}</td></tr>`

const footerLink = (url: URL, label: string, extra: string): string =>
  `<a class="${themeClass('color', 'link')}" href="${escapeHtml(url.href)}" target="_blank" style="color:${light('link')};${extra}">${escapeHtml(label)}</a>`

/** The site link of the footer, tagged when the email has a campaign. */
const footerSiteUrl = ({ campaign }: EmailTemplate, siteUrl: URL): URL =>
  campaign ? withEmailUtm(siteUrl, campaign) : siteUrl

const footer = (template: EmailTemplate, siteUrl: URL): string => {
  const { reason, unsubscribeUrl } = template.footer
  const unsubscribe = unsubscribeUrl
    ? `<p style="margin:8px 0 0;${SMALL}">${footerLink(unsubscribeUrl, UNSUBSCRIBE_LABEL, 'text-decoration:underline')}</p>`
    : ''
  return (
    `<tr><td align="center" class="px" style="padding:32px 40px 8px;text-align:center">` +
    `<img src="${assetUrl(siteUrl, 'isotipo-navike21@2x.png')}" width="24" height="24" alt="" style="display:block;margin:0 auto;border:0">` +
    `<p style="margin:12px 0 0;${SMALL}">${footerLink(footerSiteUrl(template, siteUrl), siteUrl.host, 'text-decoration:none')}</p>` +
    `<p class="${themeClass('color', 'muted')}" style="margin:8px 0 0;${SMALL};color:${light('muted')}">${escapeHtml(reason)}</p>` +
    `<p class="${themeClass('color', 'muted')}" style="margin:8px 0 0;${SMALL};color:${light('muted')}">${escapeHtml(COMPANY_LINE)}</p>` +
    `${unsubscribe}</td></tr>`
  )
}

/**
 * Table layout with inline styles, 600 px wide, for Gmail, Outlook and Apple
 * Mail. Light by default; dark colors apply where the mail app supports it.
 */
export const renderEmailHtml = (
  template: EmailTemplate,
  siteUrl: URL,
): string =>
  `<!doctype html><html lang="es" dir="ltr">${head(template.subject)}` +
  `<body class="${themeClass('background-color', 'outer')}" style="margin:0;padding:0;background-color:${light('outer')}">` +
  `<div style="display:none;max-height:0;max-width:0;overflow:hidden;opacity:0;mso-hide:all;font-size:1px;line-height:1px">${escapeHtml(template.preview)}${PREVIEW_PADDING}</div>` +
  `<table ${TABLE} width="100%" class="${themeClass('background-color', 'outer')}" bgcolor="${light('outer')}" style="background-color:${light('outer')}"><tr><td align="center" class="outer" style="padding:40px 16px 32px">` +
  `<table ${TABLE} width="600" class="container" style="width:600px;max-width:600px;border-collapse:separate">` +
  `<tr><td class="${themeClass('background-color', 'card')} ${themeClass('border-color', 'border')}" bgcolor="${light('card')}" style="background-color:${light('card')};border:1px solid ${light('border')};border-radius:16px;overflow:hidden">` +
  `<table ${TABLE} width="100%">${header(siteUrl)}${body(template, siteUrl)}</table>` +
  `</td></tr>${footer(template, siteUrl)}</table>` +
  '</td></tr></table></body></html>'

export const renderEmailText = (
  template: EmailTemplate,
  siteUrl: URL,
): string => {
  const { reason, unsubscribeUrl } = template.footer
  const unsubscribe = unsubscribeUrl
    ? [`${UNSUBSCRIBE_LABEL}: ${unsubscribeUrl.href}`]
    : []
  return [
    template.title,
    '',
    ...template.blocks.flatMap((block) => [renderBlockText(block), '']),
    '--',
    reason,
    COMPANY_LINE,
    footerSiteUrl(template, siteUrl).href,
    ...unsubscribe,
  ].join('\n')
}

export const renderEmail = (
  template: EmailTemplate,
  siteUrl: URL,
): RenderedEmail => ({
  subject: template.subject,
  text: renderEmailText(template, siteUrl),
  html: renderEmailHtml(template, siteUrl),
})

const LIMA_TIME_ZONE = 'America/Lima'

const limaFormat = (date: Date, options: Intl.DateTimeFormatOptions): string =>
  new Intl.DateTimeFormat('es-PE', {
    ...options,
    timeZone: LIMA_TIME_ZONE,
  }).format(date)

/** "14 de diciembre de 2026, 8:30 p. m.", as in the Figma designs. */
export const formatLimaDateTime = (date: Date): string =>
  `${limaFormat(date, { dateStyle: 'long' })}, ${limaFormat(date, { timeStyle: 'short' })}`
