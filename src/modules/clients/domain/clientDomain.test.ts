import { contentOfClient, siteLabel, tidyClient, type Client } from './client'
import {
  authorLine,
  contentOfTestimonial,
  tidyTestimonial,
  type Testimonial,
} from './testimonial'

describe('client rules', () => {
  it('trims the name and turns a blank link into no link', () => {
    // Act
    const tidy = tidyClient({
      name: '  RK Power ',
      siteUrl: '   ',
      logoMediaId: null,
    })

    // Assert
    expect(tidy).toEqual({ name: 'RK Power', siteUrl: null, logoMediaId: null })
  })

  it('shows only the host of a link, without www', () => {
    // Act & Assert
    expect(siteLabel('https://www.launion.edu.pe/inicio')).toBe(
      'launion.edu.pe',
    )
    expect(siteLabel('https://beatsmusica.com')).toBe('beatsmusica.com')
    expect(siteLabel(null)).toBeNull()
    expect(siteLabel('no es un enlace')).toBeNull()
  })

  it('keeps only what an editor writes', () => {
    // Arrange
    const client: Client = {
      id: 'client-1',
      position: 1,
      name: 'Almazen',
      siteUrl: null,
      logoMediaId: 'logo-1',
      visible: false,
      updatedAt: new Date('2026-12-23T00:00:00Z'),
    }

    // Act & Assert
    expect(contentOfClient(client)).toEqual({
      name: 'Almazen',
      siteUrl: null,
      logoMediaId: 'logo-1',
    })
  })
})

describe('testimonial rules', () => {
  const testimonial: Testimonial = {
    id: 'testimonial-1',
    position: 1,
    quote: 'Entendieron lo que necesitábamos.',
    authorName: 'Miguel Arana',
    authorRole: '',
    company: 'Colegio La Unión',
    status: 'draft',
    updatedAt: new Date('2026-12-23T00:00:00Z'),
  }

  it('drops the quote marks an editor types, since the site adds its own', () => {
    // Act
    const tidy = tidyTestimonial({
      ...testimonial,
      quote: ' «Todo ordenado en la tienda.» ',
      authorName: ' Rosa Campos ',
    })

    // Assert
    expect(tidy.quote).toBe('Todo ordenado en la tienda.')
    expect(tidy.authorName).toBe('Rosa Campos')
    expect(tidyTestimonial({ ...testimonial, quote: '"Rápidos."' }).quote).toBe(
      'Rápidos.',
    )
  })

  it('joins name, role and company, leaving out what is blank', () => {
    // Act & Assert
    expect(authorLine(testimonial)).toBe('Miguel Arana · Colegio La Unión')
    expect(contentOfTestimonial(testimonial)).not.toHaveProperty('id')
  })
})
