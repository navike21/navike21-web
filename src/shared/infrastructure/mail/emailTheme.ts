const COLORS = [
  'outer',
  'card',
  'block',
  'info',
  'alert',
  'border',
  'borderInfo',
  'borderAlert',
  'title',
  'body',
  'muted',
  'link',
  'eyebrow',
] as const

type ThemeColor = (typeof COLORS)[number]

/** Colors from the "Correo" variables in the navike21 · Correos Figma file. */
const LIGHT: Record<ThemeColor, string> = {
  outer: '#EEF1F6',
  card: '#FFFFFF',
  block: '#F5F7FA',
  info: '#EAF8FA',
  alert: '#FFF6E0',
  border: '#E3E6EC',
  borderInfo: '#BFE9EF',
  borderAlert: '#F6DFA0',
  title: '#0B1020',
  body: '#2E3446',
  muted: '#5C636E',
  link: '#007786',
  eyebrow: '#007786',
}

const DARK: Record<ThemeColor, string> = {
  outer: '#0B1020',
  card: '#121A33',
  block: '#1B2340',
  info: '#132A3F',
  alert: '#33291A',
  border: '#252E52',
  borderInfo: '#1E4560',
  borderAlert: '#5A4520',
  title: '#FFFFFF',
  body: '#D3D7E2',
  muted: '#9AA1B5',
  link: '#4AE1FF',
  eyebrow: '#17CADD',
}

/** The header band, the brand line and the button look the same in both modes. */
export const BRAND = {
  night: '#0B1020',
  white: '#FFFFFF',
  button: '#007786',
  buttonEnd: '#3929B3',
  buttonGradient: 'linear-gradient(90deg,#007786,#3929B3)',
  line: '#17CADD',
  lineGradient: 'linear-gradient(90deg,#17CADD,#332EB9)',
} as const

export const FONTS = {
  title: "'Poppins',Arial,Helvetica,sans-serif",
  body: "'Inter',Arial,Helvetica,sans-serif",
  mono: "'Fira Code','Courier New',Courier,monospace",
  stylesheet:
    'https://fonts.googleapis.com/css2?family=Fira+Code:wght@500&family=Inter:wght@400;500;600&family=Poppins:wght@300&display=swap',
} as const

type CssProperty = 'color' | 'background-color' | 'border-color'

const PROPERTY_PREFIX: Record<CssProperty, string> = {
  color: 'c',
  'background-color': 'bg',
  'border-color': 'bd',
}

/** Class that switches a color in clients that support dark mode. */
export const themeClass = (property: CssProperty, color: ThemeColor): string =>
  `${PROPERTY_PREFIX[property]}-${color}`

export const light = (color: ThemeColor): string => LIGHT[color]

const PROPERTIES: readonly CssProperty[] = [
  'color',
  'background-color',
  'border-color',
]

const darkRules = (selectorPrefix: string): string =>
  PROPERTIES.flatMap((property) =>
    COLORS.map(
      (color) =>
        `${selectorPrefix}.${themeClass(property, color)}{${property}:${DARK[color]}!important}`,
    ),
  ).join('')

/**
 * Apple Mail, iOS and Outlook for Mac read prefers-color-scheme; Outlook.com
 * marks dark mode with data-ogsc. Gmail applies its own inversion instead.
 */
export const darkModeCss = (): string =>
  `@media (prefers-color-scheme:dark){${darkRules('')}.light-only{display:none!important}.dark-only{display:block!important;max-height:none!important;overflow:visible!important}}${darkRules('[data-ogsc] ')}`
