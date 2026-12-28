/**
 * The editable texts of the public pages. Each page lists its sections and
 * fields here, with the text the design shows as the default. Structure and
 * animations stay in the code; the gestor only changes what the page says.
 */

export const TEXT_PAGES = ['home', 'about', 'process', 'contact'] as const
export type TextPage = (typeof TEXT_PAGES)[number]

type ChoiceOption = { readonly value: string; readonly label: string }

export type TextFieldDefinition = {
  readonly key: string
  readonly label: string
  readonly max: number
  readonly defaultValue: string
  /** One line, a paragraph, or one of a few options. */
  readonly kind?: 'line' | 'paragraph' | 'choice'
  readonly options?: readonly ChoiceOption[]
  /** Optional fields may stay empty; the page then shows a placeholder or hides it. */
  readonly optional?: boolean
  /** Shown under an empty optional field, as a reminder. */
  readonly missingHint?: string
  readonly hint?: string
  /** Narrow column for short values such as a figure. */
  readonly narrow?: boolean
}

type TextSection = {
  readonly id: string
  readonly number: string
  readonly title: string
  readonly description?: string
  /** Each row is drawn side by side; most rows hold one field. */
  readonly rows: readonly (readonly TextFieldDefinition[])[]
}

export type TextPageDefinition = {
  readonly page: TextPage
  readonly slug: string
  readonly label: string
  /** Where the page lives on the site, once it exists. */
  readonly path: string
  readonly sections: readonly TextSection[]
}

const line = (
  key: string,
  label: string,
  max: number,
  defaultValue: string,
): TextFieldDefinition => ({ key, label, max, defaultValue, kind: 'line' })

const HIGHLIGHT_HINT = 'Debe estar en el titular. Una sola palabra.'

const paragraph = (
  key: string,
  label: string,
  max: number,
  defaultValue: string,
): TextFieldDefinition => ({
  key,
  label,
  max,
  defaultValue,
  kind: 'paragraph',
})

/** A numbered card with a title and a short text, such as a value or a step. */
const items = (
  prefix: string,
  entries: readonly (readonly [title: string, text: string])[],
  limits: { readonly title: number; readonly text: number },
): readonly (readonly TextFieldDefinition[])[] =>
  entries.flatMap(([title, text], index) => {
    const number = String(index + 1).padStart(2, '0')
    return [
      [
        line(
          `${prefix}.${index + 1}.title`,
          `${number} · Título`,
          limits.title,
          title,
        ),
        paragraph(
          `${prefix}.${index + 1}.text`,
          `${number} · Texto`,
          limits.text,
          text,
        ),
      ],
    ]
  })

/* Title, short text for Inicio and detail for Cómo trabajamos. */
const STEPS: readonly (readonly [string, string, string])[] = [
  [
    'Escuchamos',
    'Conversamos sobre tu negocio, tus clientes y lo que quieres lograr. Revisamos lo que ya tienes y sales con un plan claro, con plazos y costos.',
    'Empezamos con una reunión para entender tu negocio, a tus clientes y lo que quieres lograr. Revisamos lo que ya tienes, como tu web, tus redes o tus sistemas, y te contamos qué haríamos. Te entregamos por escrito el alcance, los plazos y el costo, para que decidas con toda la información.',
  ],
  [
    'Diseñamos',
    'Te mostramos cómo se verá y funcionará tu proyecto antes de construirlo. Lo revisamos juntos y lo ajustamos hasta que te convenza.',
    'Antes de escribir una línea de código diseñamos las pantallas principales, para que veas cómo se verá y cómo funcionará. Las revisamos contigo, escuchamos tus comentarios y las ajustamos hasta que te convenzan. Solo construimos lo que ya aprobaste.',
  ],
  [
    'Construimos',
    'Desarrollamos por etapas y cada semana ves avances reales en un enlace de prueba. Así opinas a tiempo y nada te toma por sorpresa.',
    'Desarrollamos por etapas cortas. Cada semana subimos los avances a un enlace de prueba donde puedes entrar, probar y dejarnos tus comentarios. Así corregimos a tiempo, sin sorpresas al final, y siempre sabes en qué punto está tu proyecto.',
  ],
  [
    'Te acompañamos',
    'Publicamos, medimos los resultados y seguimos contigo después del lanzamiento, con soporte y mejoras para que tu negocio siga creciendo.',
    'Publicamos tu proyecto, revisamos que todo funcione y medimos cómo responde tu público. Después seguimos contigo: resolvemos dudas, damos soporte y te proponemos mejoras para que tu web o tu app crezca junto con tu negocio.',
  ],
]

/* What the client does at each deliverable, under its card. */
const DELIVERABLE_MARKS = [
  'Lo apruebas',
  'Lo apruebas',
  'Lo pruebas cada semana',
  'Seguimos contigo',
] as const

const HOME: TextPageDefinition = {
  page: 'home',
  slug: 'inicio',
  label: 'Inicio',
  path: '/',
  sections: [
    {
      id: 'hero',
      number: '01',
      title: 'Portada',
      description: 'Lo primero que se ve al entrar.',
      rows: [
        [
          line(
            'hero.eyebrow',
            'Antetítulo',
            80,
            'navike21 · Software, diseño y marketing',
          ),
        ],
        [
          line(
            'hero.title',
            'Titular',
            80,
            'Vemos el potencial de tu negocio.',
          ),
          {
            ...line('hero.highlight', 'Palabra con degradado', 30, 'potencial'),
            hint: HIGHLIGHT_HINT,
          },
        ],
        [
          paragraph(
            'hero.text',
            'Texto',
            200,
            'Software, diseño y marketing para pymes y emprendedores que quieren crecer en digital, con un equipo que trata tu proyecto como propio.',
          ),
        ],
        [
          line('hero.ctaLabel', 'Texto del botón', 30, 'Ver proyectos'),
          {
            key: 'hero.ctaTarget',
            label: 'A dónde lleva',
            max: 20,
            defaultValue: 'projects',
            kind: 'choice',
            options: [
              { value: 'projects', label: 'Proyectos' },
              { value: 'services', label: 'Servicios' },
              { value: 'contact', label: 'Formulario de contacto' },
            ],
          },
        ],
      ],
    },
    {
      id: 'manifesto',
      number: '02',
      title: 'Manifiesto',
      rows: [
        [
          line(
            'manifesto.title',
            'Titular',
            120,
            'Software hecho por personas, para que tu negocio crezca contigo.',
          ),
        ],
        [
          paragraph(
            'manifesto.text',
            'Texto',
            240,
            'No vendemos plantillas. Escuchamos, diseñamos y construimos contigo, con la misma calidad que pondríamos en un proyecto propio.',
          ),
        ],
      ],
    },
    {
      id: 'sections',
      number: '03–05',
      title: 'Títulos de sección',
      description:
        'Las tarjetas de servicios y proyectos se llenan solas desde sus pantallas.',
      rows: [
        [
          line(
            'sections.services',
            'Servicios',
            100,
            'Todo lo que tu negocio necesita para crecer en digital.',
          ),
        ],
        [
          line(
            'sections.process',
            'Cómo trabajamos',
            100,
            'Contigo, paso a paso.',
          ),
        ],
        [
          line(
            'sections.projects',
            'Proyectos',
            100,
            'Proyectos reales, contados sin adornos.',
          ),
        ],
      ],
    },
    {
      id: 'trust',
      number: '06',
      title: 'Confían en nosotros',
      rows: [
        ['12+', 'años creando software, primero como marca personal'],
        ['2021', 'año en que navike21 se formalizó en Lima'],
        ['40+', 'proyectos entregados'],
      ].map(([value = '', label = ''], index) => [
        {
          ...line(`stats.${index + 1}.value`, 'Cifra', 12, value),
          narrow: true,
          optional: true,
          missingHint: 'Falta la cifra: en la web dice «dato por confirmar».',
        },
        line(`stats.${index + 1}.label`, 'Texto', 80, label),
      ]),
    },
    {
      id: 'story',
      number: '07',
      title: 'Nuestra historia',
      description: 'El adelanto que lleva a Nosotros.',
      rows: [
        [
          line(
            'story.title',
            'Titular',
            80,
            'Nacimos en Chiclayo. Crecimos en Lima.',
          ),
        ],
        [
          paragraph(
            'story.text',
            'Texto',
            200,
            'Un desarrollador que nunca dejó de aprender y una empresa que, desde 2021, trata cada proyecto como propio.',
          ),
        ],
      ],
    },
  ],
}

const ABOUT: TextPageDefinition = {
  page: 'about',
  slug: 'nosotros',
  label: 'Nosotros',
  path: '/nosotros',
  sections: [
    {
      id: 'hero',
      number: '01',
      title: 'Portada',
      rows: [
        [line('hero.title', 'Titular', 60, 'Somos navike21.')],
        [
          paragraph(
            'hero.text',
            'Texto',
            200,
            'Un equipo de software que ve el potencial de cada negocio y crece con él.',
          ),
        ],
      ],
    },
    {
      id: 'history',
      number: '02',
      title: 'Nuestra historia',
      rows: [
        [
          line(
            'history.title',
            'Titular',
            100,
            'Un desarrollador que nunca dejó de aprender.',
          ),
        ],
        [
          paragraph(
            'history.text',
            'Texto',
            700,
            'navike21 nació de un desarrollador que nunca dejó de aprender. Durante más de 12 años, primero como marca personal en Chiclayo y luego en Lima, José Iván trató cada proyecto como si fuera suyo: con la mejor calidad posible y con cada paso claro desde el inicio. En 2021, con varios proyectos entregados, la convirtió en empresa.',
          ),
        ],
      ],
    },
    {
      id: 'purpose',
      number: '03',
      title: 'Misión y visión',
      rows: [
        [
          paragraph(
            'mission',
            'Misión',
            300,
            'Crear soluciones digitales de la mejor calidad para pymes y emprendedores, tratando cada proyecto como propio y con procesos claros desde el primer día.',
          ),
          paragraph(
            'vision',
            'Visión',
            300,
            'Ser el socio digital de confianza de las pymes del Perú, reconocido por su calidad, su transparencia y por ver el potencial de cada negocio.',
          ),
        ],
      ],
    },
    {
      id: 'origin',
      number: '04',
      title: 'De Chiclayo a Lima',
      rows: [
        [
          line(
            'origin.title',
            'Titular',
            100,
            'Nacimos en Chiclayo y crecimos en Lima.',
          ),
        ],
        [
          paragraph(
            'origin.text',
            'Texto',
            240,
            'De marca personal a empresa en 2021. Hoy ayudamos a pymes y emprendedores a ver el potencial de su negocio en digital.',
          ),
        ],
        [
          { ...line('origin.stats.1.value', 'Cifra', 12, '12+'), narrow: true },
          line('origin.stats.1.label', 'Texto', 60, 'años creando software'),
        ],
        [
          {
            ...line('origin.stats.2.value', 'Cifra', 12, '2021'),
            narrow: true,
          },
          line('origin.stats.2.label', 'Texto', 60, 'empresa formal'),
        ],
      ],
    },
    {
      id: 'values',
      number: '05',
      title: 'Nuestros valores',
      rows: [
        [line('values.title', 'Titular', 80, 'Lo que somos.')],
        ...items(
          'values',
          [
            ['Veracidad', 'Decimos lo que es, siempre.'],
            ['Confianza', 'Cumplimos lo que prometemos.'],
            ['Profesionalismo', 'Trabajo bien hecho, de principio a fin.'],
            ['Ver el potencial', 'Encontramos lo mejor de cada negocio.'],
          ],
          { title: 40, text: 120 },
        ),
      ],
    },
    {
      id: 'pillars',
      number: '06',
      title: 'Nuestros 5 pilares',
      rows: [
        [
          line(
            'pillars.title',
            'Titular',
            80,
            'Cómo trabajamos en cada proyecto.',
          ),
        ],
        ...items(
          'pillars',
          [
            [
              'Aprender siempre',
              'Nos mantenemos al día para darte lo mejor de hoy.',
            ],
            [
              'Tu proyecto, como propio',
              'Lo cuidamos como si fuera nuestro negocio.',
            ],
            [
              'Calidad sin atajos',
              'Diseño y código revisados antes de entregar.',
            ],
            [
              'Claridad desde el inicio',
              'Alcance, plazos y costos por escrito; avances que ves.',
            ],
            [
              'Contigo después',
              'Seguimos a tu lado cuando la web ya está publicada.',
            ],
          ],
          { title: 40, text: 140 },
        ),
      ],
    },
  ],
}

const PROCESS: TextPageDefinition = {
  page: 'process',
  slug: 'como-trabajamos',
  label: 'Cómo trabajamos',
  path: '/como-trabajamos',
  sections: [
    {
      id: 'hero',
      number: '01',
      title: 'Portada',
      rows: [
        [line('hero.title', 'Titular', 60, 'Contigo, paso a paso.')],
        [
          paragraph(
            'hero.text',
            'Texto',
            200,
            'Un proceso claro, con entregables que apruebas en cada etapa.',
          ),
        ],
        [
          paragraph(
            'hero.statement',
            'Frase bajo la portada',
            160,
            'No empezamos por el código. Empezamos por entender tu negocio, a tus clientes y lo que quieres lograr.',
          ),
        ],
      ],
    },
    {
      id: 'steps',
      number: '02',
      title: 'Los cuatro pasos',
      description:
        'El texto corto se ve en Inicio y en esta página. El detalle queda guardado, pero hoy no se muestra.',
      rows: [
        [
          line(
            'steps.title',
            'Titular',
            80,
            'Cuatro pasos, y en cada uno tú decides.',
          ),
        ],
        ...STEPS.flatMap(([title, text, detail], index) => {
          const number = String(index + 1).padStart(2, '0')
          const key = `steps.${index + 1}`
          return [
            [
              line(`${key}.title`, `${number} · Título`, 40, title),
              paragraph(
                `${key}.text`,
                `${number} · Texto corto (Inicio)`,
                220,
                text,
              ),
            ],
            [paragraph(`${key}.detail`, `${number} · Detalle`, 420, detail)],
          ]
        }),
      ],
    },
    {
      id: 'deliverables',
      number: '03',
      title: 'Lo que recibes',
      rows: [
        [
          line(
            'deliverables.title',
            'Titular',
            80,
            'Algo concreto en cada etapa.',
          ),
        ],
        ...items(
          'deliverables',
          [
            [
              'Plan y alcance',
              'Por escrito: qué haremos, en cuánto tiempo y cuánto cuesta.',
            ],
            [
              'Diseño para aprobar',
              'Ves cómo se verá y funcionará antes de construir.',
            ],
            [
              'Avances semanales',
              'Un enlace de prueba donde sigues el trabajo real.',
            ],
            [
              'Publicación y soporte',
              'Publicamos, medimos y seguimos contigo.',
            ],
          ],
          { title: 40, text: 120 },
        ),
        DELIVERABLE_MARKS.map((mark, index) =>
          line(
            `deliverables.${index + 1}.mark`,
            `${String(index + 1).padStart(2, '0')} · Qué haces tú`,
            40,
            mark,
          ),
        ),
      ],
    },
    {
      id: 'principles',
      number: '04',
      title: 'En cada proyecto',
      rows: [
        [line('principles.title', 'Titular', 80, 'Socios, no proveedores.')],
        ...items(
          'principles',
          [
            ['Ves avances siempre', 'Nada se construye sin que lo apruebes.'],
            ['Hablamos claro', 'Plazos y costos reales, sin letra chica.'],
            [
              'Seguimos contigo',
              'Después de publicar, te acompañamos a crecer.',
            ],
          ],
          { title: 40, text: 120 },
        ),
      ],
    },
  ],
}

const CONTACT: TextPageDefinition = {
  page: 'contact',
  slug: 'contacto',
  label: 'Contacto',
  path: '/contacto',
  sections: [
    {
      id: 'hero',
      number: '01',
      title: 'Portada',
      rows: [
        [line('hero.title', 'Titular', 60, 'Conversemos.')],
        [
          paragraph(
            'hero.text',
            'Texto',
            200,
            'Elige cómo prefieres hablar. Si nos escribes por WhatsApp, te respondemos ahí mismo.',
          ),
        ],
      ],
    },
    {
      id: 'closing',
      number: '02',
      title: '¿Conversamos?',
      description: 'La sección con el formulario al final de cada página.',
      rows: [
        [line('closing.eyebrow', 'Antetítulo', 60, '¿Quieres algo así?')],
        [
          line('closing.title', 'Titular', 60, '¿Conversamos?'),
          {
            ...line(
              'closing.highlight',
              'Palabra con degradado',
              30,
              'Conversamos',
            ),
            hint: HIGHLIGHT_HINT,
          },
        ],
        [
          paragraph(
            'closing.text',
            'Texto',
            200,
            'Cuéntanos de tu negocio y lo que quieres lograr. Te respondemos con claridad desde el primer mensaje.',
          ),
        ],
        [
          line('closing.formTitle', 'Título del formulario', 40, 'Escríbenos'),
          line(
            'closing.formNote',
            'Nota del formulario',
            80,
            'Te respondemos en menos de un día hábil.',
          ),
        ],
      ],
    },
    {
      id: 'next',
      number: '03',
      title: 'Qué pasa después',
      rows: [
        [
          line(
            'next.title',
            'Titular',
            80,
            'Sin compromiso y sin letra chica.',
          ),
        ],
        ...items(
          'next',
          [
            ['Te escribimos', 'Para entender mejor lo que necesitas.'],
            ['Conversamos', 'Una llamada o reunión corta.'],
            ['Te proponemos', 'Un plan con plazos y costos claros.'],
          ],
          { title: 40, text: 120 },
        ),
      ],
    },
    {
      id: 'thanks',
      number: '04',
      title: 'Gracias',
      description: 'La pantalla que se ve después de enviar el formulario.',
      rows: [
        [
          line(
            'thanks.title',
            'Titular',
            80,
            'Gracias, ya tenemos tu mensaje.',
          ),
        ],
        [
          paragraph(
            'thanks.text',
            'Texto',
            200,
            'Te escribimos en menos de un día hábil. Si es urgente, escríbenos por WhatsApp.',
          ),
        ],
      ],
    },
  ],
}

export const TEXT_PAGE_DEFINITIONS: Readonly<
  Record<TextPage, TextPageDefinition>
> = {
  home: HOME,
  about: ABOUT,
  process: PROCESS,
  contact: CONTACT,
}

/** The order of the tabs in the gestor, as in the design. */
export const TEXT_PAGE_ORDER: readonly TextPage[] = [
  'home',
  'about',
  'process',
  'contact',
]

export type PageTexts = Readonly<Record<string, string>>

export const isTextPage = (value: unknown): value is TextPage =>
  typeof value === 'string' && (TEXT_PAGES as readonly string[]).includes(value)

export const pageBySlug = (slug: unknown): TextPage | null =>
  TEXT_PAGE_ORDER.find((page) => TEXT_PAGE_DEFINITIONS[page].slug === slug) ??
  null

export const fieldsOf = (page: TextPage): readonly TextFieldDefinition[] =>
  TEXT_PAGE_DEFINITIONS[page].sections.flatMap((section) => section.rows.flat())

export const defaultTexts = (page: TextPage): PageTexts =>
  Object.fromEntries(
    fieldsOf(page).map((field) => [field.key, field.defaultValue]),
  )

/** The saved texts over the defaults; keys the page no longer has are dropped. */
export const mergeTexts = (
  page: TextPage,
  saved: PageTexts | null,
): PageTexts =>
  Object.fromEntries(
    fieldsOf(page).map((field) => [
      field.key,
      saved?.[field.key] ?? field.defaultValue,
    ]),
  )

/** Trims every value and keeps only the page's own fields. */
export const tidyTexts = (page: TextPage, input: PageTexts): PageTexts =>
  Object.fromEntries(
    fieldsOf(page).map((field) => [field.key, (input[field.key] ?? '').trim()]),
  )

export type TextFieldErrors = Readonly<Record<string, string>>

const highlightError = (title: string, highlight: string): string | null => {
  if (/\s/.test(highlight)) return 'Escribe una sola palabra.'
  if (!title.includes(highlight)) return 'Esa palabra no está en el titular.'
  return null
}

const fieldError = (
  field: TextFieldDefinition,
  value: string,
): string | null => {
  if (value === '') return field.optional ? null : 'Escribe este texto.'
  if (value.length > field.max) return `Usa ${field.max} caracteres o menos.`
  const isOption = field.options?.some((option) => option.value === value)
  if (field.kind === 'choice' && !isOption)
    return 'Elige una opción de la lista.'
  return null
}

/** The highlighted word of each title, by the key of the title. */
const HIGHLIGHTS: readonly (readonly [title: string, word: string])[] = [
  ['hero.title', 'hero.highlight'],
  ['closing.title', 'closing.highlight'],
]

/** Field errors in Spanish, by key; empty when the texts can be saved. */
export const checkTexts = (
  page: TextPage,
  texts: PageTexts,
): TextFieldErrors => {
  const errors: Record<string, string> = {}
  for (const field of fieldsOf(page)) {
    const problem = fieldError(field, texts[field.key] ?? '')
    if (problem) errors[field.key] = problem
  }
  for (const [titleKey, wordKey] of HIGHLIGHTS) {
    const title = texts[titleKey]
    const word = texts[wordKey]
    if (title === undefined || word === undefined || wordKey in errors) continue
    const problem = highlightError(title, word)
    if (problem) errors[wordKey] = problem
  }
  return errors
}

/** Splits a title around its highlighted word, for the gradient. */
export const splitHighlight = (
  title: string,
  word: string,
): {
  readonly before: string
  readonly word: string
  readonly after: string
} => {
  const at = word === '' ? -1 : title.indexOf(word)
  if (at < 0) return { before: title, word: '', after: '' }
  return {
    before: title.slice(0, at),
    word,
    after: title.slice(at + word.length),
  }
}
