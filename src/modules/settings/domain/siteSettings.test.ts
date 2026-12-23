import {
  DEFAULT_SITE_SETTINGS,
  findSettingsProblems,
  openingHoursLines,
  phoneDigits,
  readSettingsContent,
  type SiteSettingsContent,
  tidySettings,
} from './siteSettings'

const withChange = (
  change: Partial<SiteSettingsContent>,
): SiteSettingsContent => ({ ...DEFAULT_SITE_SETTINGS, ...change })

const social = (
  change: Partial<SiteSettingsContent['social']>,
): SiteSettingsContent =>
  withChange({ social: { ...DEFAULT_SITE_SETTINGS.social, ...change } })

describe('site settings', () => {
  it('accepts the defaults as they are', () => {
    // Act
    const problems = findSettingsProblems(DEFAULT_SITE_SETTINGS)

    // Assert
    expect(problems).toEqual({})
  })

  it('tidies spaces and case before checking', () => {
    // Act
    const tidy = tidySettings(
      withChange({
        whatsapp: '  +51   991 400 860 ',
        contactEmail: ' Contacto@Navike21.com ',
        notifyEmail: ' Avisos@Navike21.com',
        city: ' Lima ',
        seoTitle: ' navike21 ',
        seoDescription: ' Software. ',
      }),
    )

    // Assert
    expect(tidy).toMatchObject({
      whatsapp: '+51 991 400 860',
      contactEmail: 'contacto@navike21.com',
      notifyEmail: 'avisos@navike21.com',
      city: 'Lima',
      seoTitle: 'navike21',
      seoDescription: 'Software.',
    })
  })

  it('checks phone, emails and required texts', () => {
    // Act
    const problems = findSettingsProblems(
      withChange({
        whatsapp: '991-abc',
        contactEmail: 'contacto',
        notifyEmail: 'avisos@',
        city: '',
        seoTitle: 'x'.repeat(71),
        seoDescription: '',
      }),
    )

    // Assert
    expect(problems).toEqual({
      whatsapp: 'INVALID_PHONE',
      contactEmail: 'INVALID_EMAIL',
      notifyEmail: 'INVALID_EMAIL',
      city: 'REQUIRED',
      seoTitle: 'TOO_LONG',
      seoDescription: 'REQUIRED',
    })
  })

  it('needs required fields and short emails', () => {
    // Act
    const problems = findSettingsProblems(
      withChange({
        whatsapp: '',
        contactEmail: '',
        notifyEmail: `${'a'.repeat(120)}@navike21.com`,
      }),
    )

    // Assert
    expect(problems).toEqual({
      whatsapp: 'REQUIRED',
      contactEmail: 'REQUIRED',
      notifyEmail: 'TOO_LONG',
    })
  })

  it('takes only https profile links of the right network', () => {
    // Act
    const problems = findSettingsProblems(
      social({
        instagram: 'https://www.instagram.com/navike21',
        facebook: 'http://facebook.com/navike21',
        linkedin: 'https://evil.com/linkedin.com',
        tiktok: 'no es un enlace',
        youtube: `https://youtube.com/${'a'.repeat(200)}`,
      }),
    )

    // Assert
    expect(problems).toEqual({
      'social.facebook': 'INVALID_LINK',
      'social.linkedin': 'WRONG_NETWORK',
      'social.tiktok': 'INVALID_LINK',
      'social.youtube': 'TOO_LONG',
    })
  })

  it('needs the closing time after the opening one on open days only', () => {
    // Act
    const problems = findSettingsProblems(
      withChange({
        hours: {
          weekdays: { open: true, from: '18:00', to: '09:00' },
          saturday: { open: true, from: '9', to: '13:00' },
          sunday: { open: false, from: '20:00', to: '08:00' },
        },
      }),
    )

    // Assert
    expect(problems).toEqual({
      'hours.weekdays': 'HOURS_ORDER',
      'hours.saturday': 'HOURS_ORDER',
    })
  })

  it('reads saved JSON with defaults for what is missing or wrong', () => {
    // Act
    const read = readSettingsContent({
      city: 'Chiclayo',
      hoursVisible: 'yes',
      hours: { saturday: { open: false }, sunday: 'closed' },
      social: { instagram: 'https://instagram.com/navike21', tiktok: 3 },
    })
    const fromNothing = readSettingsContent(null)

    // Assert
    expect(read.city).toBe('Chiclayo')
    expect(read.hoursVisible).toBe(false)
    expect(read.hours.saturday).toEqual({
      ...DEFAULT_SITE_SETTINGS.hours.saturday,
      open: false,
    })
    expect(read.hours.sunday).toEqual(DEFAULT_SITE_SETTINGS.hours.sunday)
    expect(read.social.instagram).toBe('https://instagram.com/navike21')
    expect(read.social.tiktok).toBe('')
    expect(fromNothing.whatsapp).toBe(DEFAULT_SITE_SETTINGS.whatsapp)
  })

  it('prints the open days and the digits of the phone', () => {
    // Act
    const lines = openingHoursLines(DEFAULT_SITE_SETTINGS.hours)

    // Assert
    expect(lines).toEqual([
      'Lunes a viernes, 9:00 a 18:00',
      'Sábado, 9:00 a 13:00',
    ])
    expect(phoneDigits('+51 991 400 860')).toBe('51991400860')
  })
})
