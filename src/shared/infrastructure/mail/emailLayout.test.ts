import { escapeHtml } from './emailBlocks'
import {
  COMPANY_LINE,
  formatLimaDateTime,
  renderEmail,
  renderEmailHtml,
  renderEmailText,
  type EmailTemplate,
} from './emailLayout'

const SITE = new URL('https://navike21.com')

const template: EmailTemplate = {
  subject: 'Asunto <importante>',
  preview: 'Texto de vista previa',
  eyebrow: 'Recuperar acceso',
  title: 'Hola <Ana>',
  blocks: [
    { kind: 'paragraphs', items: ['Primer párrafo.', 'Segundo & último.'] },
    {
      kind: 'details',
      rows: [
        { label: 'Cuenta', value: 'ana@navike21.com' },
        { label: 'Vence', value: 'mañana' },
      ],
    },
    { kind: 'quote', label: 'Mensaje', text: 'Línea 1\nLínea <2>' },
    { kind: 'list', items: ['Uno', 'Dos'] },
    {
      kind: 'button',
      action: {
        label: 'Entrar',
        url: new URL('https://navike21.com/admin?a=1&b=2'),
      },
      fallback: true,
    },
    {
      kind: 'button',
      action: { label: 'Secundario', url: new URL('https://navike21.com/b') },
      variant: 'secondary',
    },
    {
      kind: 'buttons',
      primary: { label: 'WhatsApp', url: new URL('https://wa.me/51999') },
      secondary: { label: 'Proyectos', url: new URL('https://navike21.com/p') },
    },
    { kind: 'note', tone: 'info', text: 'Nota de info' },
    { kind: 'note', tone: 'security', text: 'Nota de seguridad' },
    { kind: 'note', tone: 'alert', text: 'Nota de alerta' },
    { kind: 'signature', closing: 'Un saludo,', name: 'El equipo' },
  ],
  footer: { reason: 'Porque sí.' },
}

describe('emailLayout', () => {
  describe('escapeHtml', () => {
    it('escapes characters that could inject markup', () => {
      // Arrange
      const value = `<script>"'&`

      // Act
      const escaped = escapeHtml(value)

      // Assert
      expect(escaped).toBe('&lt;script&gt;&quot;&#39;&amp;')
    })
  })

  describe('renderEmailHtml', () => {
    it('escapes every text and link written into the HTML', () => {
      // Arrange
      const input = template

      // Act
      const html = renderEmailHtml(input, SITE)

      // Assert
      expect(html).toContain('Hola &lt;Ana&gt;')
      expect(html).toContain('<title>Asunto &lt;importante&gt;</title>')
      expect(html).toContain('href="https://navike21.com/admin?a=1&amp;b=2"')
      expect(html).toContain('Línea 1<br>Línea &lt;2&gt;')
      expect(html).not.toContain('<Ana>')
    })

    it('loads the logo, header band and icons from the site', () => {
      // Arrange
      const input = template

      // Act
      const html = renderEmailHtml(input, SITE)

      // Assert
      expect(html).toContain(
        'src="https://navike21.com/email/logo-navike21-negativo@2x.png"',
      )
      expect(html).toContain(
        "url('https://navike21.com/email/cabecera-fondo@2x.jpg')",
      )
      expect(html).toContain('icono-info-claro@2x.png')
      expect(html).toContain('icono-candado-oscuro@2x.png')
      expect(html).toContain('icono-alerta-claro@2x.png')
      expect(html).toContain('icono-check-claro@2x.png')
    })

    it('hides the preview text and supports dark mode', () => {
      // Arrange
      const input = template

      // Act
      const html = renderEmailHtml(input, SITE)

      // Assert
      expect(html).toMatch(
        /<div style="display:none[^>]*>Texto de vista previa/,
      )
      expect(html).toContain('<meta name="color-scheme" content="light dark">')
      expect(html).toContain('@media (prefers-color-scheme:dark)')
      expect(html).toContain('.c-title{color:#FFFFFF!important}')
      expect(html).toContain(
        '[data-ogsc] .bg-card{background-color:#121A33!important}',
      )
    })

    it('writes the fallback link under the button', () => {
      // Arrange
      const input = template

      // Act
      const html = renderEmailHtml(input, SITE)

      // Assert
      expect(html).toContain('¿El botón no funciona?')
      expect(html).toContain('>https://navike21.com/admin?a=1&amp;b=2</a>')
    })

    it('outlines the main button so it stays visible when backgrounds are dropped', () => {
      // Arrange
      const input = template

      // Act
      const html = renderEmailHtml(input, SITE)

      // Assert
      expect(html).toContain(
        'border:1.5px solid #007786;border-right-color:#3929B3',
      )
    })

    it('puts the company and RUC in the footer, without unsubscribe by default', () => {
      // Arrange
      const input = template

      // Act
      const html = renderEmailHtml(input, SITE)

      // Assert
      expect(html).toContain(COMPANY_LINE)
      expect(html).toContain('RUC 20608133209')
      expect(html).not.toContain('Darte de baja')
    })

    it('tags the footer link to the site only when the email has a campaign', () => {
      // Arrange
      const tagged: EmailTemplate = { ...template, campaign: 'aviso-apertura' }

      // Act
      const html = renderEmailHtml(tagged, SITE)
      const text = renderEmailText(tagged, SITE)
      const plain = renderEmailHtml(template, SITE)

      // Assert
      const link =
        'https://navike21.com/?utm_source=navike21&amp;utm_medium=email&amp;utm_campaign=aviso-apertura'
      expect(html).toContain(`href="${link}"`)
      expect(text).toContain(
        'https://navike21.com/?utm_source=navike21&utm_medium=email&utm_campaign=aviso-apertura',
      )
      expect(plain).not.toContain('utm_source')
    })

    it('adds the unsubscribe link when the footer has one', () => {
      // Arrange
      const input: EmailTemplate = {
        ...template,
        footer: {
          reason: 'Suscripción',
          unsubscribeUrl: new URL('https://navike21.com/baja/abc'),
        },
      }

      // Act
      const html = renderEmailHtml(input, SITE)

      // Assert
      expect(html).toContain('href="https://navike21.com/baja/abc"')
      expect(html).toContain('Darte de baja')
    })
  })

  describe('renderEmailText', () => {
    it('writes every block as plain text with the footer', () => {
      // Arrange
      const input = template

      // Act
      const text = renderEmailText(input, SITE)

      // Assert
      expect(text).toContain('Primer párrafo.\n\nSegundo & último.')
      expect(text).toContain('Cuenta: ana@navike21.com\nVence: mañana')
      expect(text).toContain('Mensaje:\nLínea 1\nLínea <2>')
      expect(text).toContain('- Uno\n- Dos')
      expect(text).toContain('Entrar: https://navike21.com/admin?a=1&b=2')
      expect(text).toContain(
        'WhatsApp: https://wa.me/51999\nProyectos: https://navike21.com/p',
      )
      expect(text).toContain('Nota de alerta')
      expect(text).toContain('Un saludo,\nEl equipo')
      expect(text).toContain(`Porque sí.\n${COMPANY_LINE}`)
    })

    it('adds the unsubscribe link when the footer has one', () => {
      // Arrange
      const input: EmailTemplate = {
        ...template,
        footer: {
          reason: 'Suscripción',
          unsubscribeUrl: new URL('https://navike21.com/baja/abc'),
        },
      }

      // Act
      const text = renderEmailText(input, SITE)

      // Assert
      expect(text).toContain('Darte de baja: https://navike21.com/baja/abc')
    })
  })

  describe('renderEmail', () => {
    it('returns the subject with both versions', () => {
      // Arrange
      const input = template

      // Act
      const email = renderEmail(input, SITE)

      // Assert
      expect(email.subject).toBe('Asunto <importante>')
      expect(email.html).toContain('<!doctype html>')
      expect(email.text.startsWith('Hola <Ana>')).toBe(true)
    })
  })

  describe('formatLimaDateTime', () => {
    it('formats in Lima time', () => {
      // Arrange
      const date = new Date('2026-12-15T01:30:00Z')

      // Act
      const formatted = formatLimaDateTime(date)

      // Assert
      expect(formatted).toBe('14 de diciembre de 2026, 8:30 p. m.')
    })
  })
})
