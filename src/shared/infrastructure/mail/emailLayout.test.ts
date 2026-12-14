import { escapeHtml, renderEmailHtml, renderEmailText } from './emailLayout'

const content = {
  title: 'Hola <Ana>',
  paragraphs: ['Primer párrafo.'],
  action: {
    label: 'Entrar',
    url: new URL('https://navike21.com/admin?a=1&b=2'),
  },
  footnote: 'Nota final.',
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

  describe('renderEmailText', () => {
    it('puts the action link on its own line', () => {
      // Arrange
      const input = content

      // Act
      const text = renderEmailText(input)

      // Assert
      expect(text).toContain('Entrar: https://navike21.com/admin?a=1&b=2')
    })
  })

  describe('renderEmailHtml', () => {
    it('escapes user content in the HTML body', () => {
      // Arrange
      const input = content

      // Act
      const html = renderEmailHtml(input)

      // Assert
      expect(html).toContain('Hola &lt;Ana&gt;')
      expect(html).toContain('href="https://navike21.com/admin?a=1&amp;b=2"')
    })
  })
})
