import type { FormState } from '@shared/ui'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import type { LoadedPageTexts } from '../application/textUseCases'
import { defaultTexts, type TextPage } from '../domain/pageTexts'
import { PageTextsScreen } from './PageTextsScreen'

const mocks = vi.hoisted(() => ({
  requireUser: vi.fn<() => Promise<unknown>>(async () => ({})),
  loadPageTexts:
    vi.fn<(deps: unknown, page: TextPage) => Promise<LoadedPageTexts>>(),
  savePageTextsAction: vi.fn<
    (previous: FormState, data: FormData) => Promise<FormState>
  >(async () => ({ status: 'success', message: 'Cambios guardados.' })),
}))

vi.mock('@modules/auth', () => ({ requireUser: mocks.requireUser }))
vi.mock('@shared/infrastructure/config', () => ({
  readAppEnv: () => ({ appUrl: 'https://navike21.com' }),
}))
vi.mock('../application/textUseCases', () => ({
  loadPageTexts: mocks.loadPageTexts,
  textsAdminHref: (page: string) => `/admin/textos?pagina=${page}`,
}))
vi.mock('../composition', () => ({ getTextDeps: () => ({}) }))
vi.mock('./textActions', () => ({
  savePageTextsAction: mocks.savePageTextsAction,
}))

const savedTexts = (): Record<string, string> => {
  const value = mocks.savePageTextsAction.mock.lastCall?.[1]?.get('texts')
  return typeof value === 'string' ? JSON.parse(value) : {}
}

const show = async (searchParams: Record<string, string> = {}) =>
  render(await PageTextsScreen({ searchParams }))

beforeEach(() => {
  mocks.loadPageTexts.mockImplementation(async (_deps, page) => ({
    texts: defaultTexts(page),
    updatedAt: null,
  }))
})

describe('PageTextsScreen', () => {
  it('opens Inicio with its sections, its tabs and the hero preview', async () => {
    // Act
    await show()

    // Assert
    expect(mocks.loadPageTexts).toHaveBeenCalledWith({}, 'home')
    expect(
      screen.getByRole('heading', { level: 1, name: 'Textos de páginas' }),
    ).toBeInTheDocument()
    const tabs = screen.getByRole('navigation', { name: 'Páginas' })
    expect(within(tabs).getByRole('link', { name: 'Inicio' })).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(within(tabs).getAllByRole('link')).toHaveLength(4)
    for (const title of [
      'Portada',
      'Manifiesto',
      'Títulos de sección',
      'Confían en nosotros',
      'Nuestra historia',
    ]) {
      expect(screen.getByRole('region', { name: title })).toBeInTheDocument()
    }
    expect(screen.getByText('Así se verá')).toBeInTheDocument()
    expect(
      screen.getByText('Falta la cifra: en la web dice «dato por confirmar».'),
    ).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /Ver Inicio/ })).toBeNull()
  })

  it('updates the preview while typing and saves the page texts', async () => {
    // Arrange
    const user = userEvent.setup()
    await show()
    const title = screen.getByLabelText('Titular', {
      selector: '#text-hero-title',
    })

    // Act
    await user.clear(title)
    await user.type(title, 'Vemos el futuro de tu marca.')
    await user.clear(screen.getByLabelText('Palabra con degradado'))
    await user.type(screen.getByLabelText('Palabra con degradado'), 'futuro')
    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }))

    // Assert
    expect(screen.getAllByText('futuro').length).toBeGreaterThan(0)
    await waitFor(() => expect(mocks.savePageTextsAction).toHaveBeenCalled())
    expect(mocks.savePageTextsAction.mock.lastCall?.[1]?.get('page')).toBe(
      'home',
    )
    expect(savedTexts()).toMatchObject({
      'hero.title': 'Vemos el futuro de tu marca.',
      'hero.highlight': 'futuro',
    })
  })

  it('changes where the hero button leads', async () => {
    // Arrange
    const user = userEvent.setup()
    await show()

    // Act
    await user.click(screen.getByRole('combobox', { name: 'A dónde lleva' }))
    await user.click(screen.getByRole('option', { name: 'Servicios' }))
    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }))

    // Assert
    await waitFor(() => expect(mocks.savePageTextsAction).toHaveBeenCalled())
    expect(savedTexts()['hero.ctaTarget']).toBe('services')
  })

  it('opens another page by its tab and links to where it is used', async () => {
    // Act
    await show({ pagina: 'contacto' })

    // Assert
    expect(mocks.loadPageTexts).toHaveBeenCalledWith({}, 'contact')
    expect(
      screen.getByRole('region', { name: '¿Conversamos?' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Ver Contacto/ })).toHaveAttribute(
      'href',
      'https://navike21.com/servicios#conversemos',
    )
    expect(screen.queryByText('Así se verá')).toBeNull()
  })

  it('falls back to Inicio for an unknown tab', async () => {
    await show({ pagina: 'blog' })
    expect(mocks.loadPageTexts).toHaveBeenCalledWith({}, 'home')
  })

  it('shows the errors the server sends back', async () => {
    // Arrange
    const user = userEvent.setup()
    mocks.savePageTextsAction.mockResolvedValueOnce({
      status: 'error',
      message: 'Revisa los campos marcados.',
      fieldErrors: { 'hero.eyebrow': 'Escribe este texto.' },
    })
    await show({ pagina: 'nosotros' })

    // Act
    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }))

    // Assert
    expect(
      await screen.findByText('Revisa los campos marcados.'),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('region', { name: 'Nuestros 5 pilares' }),
    ).toBeInTheDocument()
  })
})
