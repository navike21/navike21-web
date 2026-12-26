import { COMPANY } from './siteInfo'

/** Fixed in the legal text: a change goes through a new version of the policy. */
const PRIVACY_EMAIL = 'contacto@navike21.com'

/**
 * Privacy policy of navike21.com, written under Peruvian law (Ley N.° 29733
 * and its regulation, D.S. N.° 016-2024-JUS) with an international reach.
 * Change UPDATED_ON every time the text changes.
 */
export const PRIVACY_POLICY_PATH = '/politica-de-privacidad'

export const PRIVACY_POLICY_UPDATED_ON = '26 de diciembre de 2026'

export type PolicyBlock =
  | { readonly kind: 'paragraph'; readonly text: string }
  | { readonly kind: 'list'; readonly items: readonly string[] }
  /** The button that shows the cookie notice again. */
  | { readonly kind: 'cookieChoice' }

export type PolicySection = {
  readonly id: string
  readonly title: string
  readonly blocks: readonly PolicyBlock[]
}

const paragraph = (text: string): PolicyBlock => ({ kind: 'paragraph', text })

const list = (...items: string[]): PolicyBlock => ({ kind: 'list', items })

const cookieChoice: PolicyBlock = { kind: 'cookieChoice' }

export const PRIVACY_POLICY_INTRO =
  'En navike21 cuidamos los datos que nos confías. Aquí te contamos qué datos recogemos en navike21.com, para qué los usamos, con quién los compartimos y cómo puedes ejercer tus derechos.'

export const PRIVACY_POLICY_SECTIONS: readonly PolicySection[] = [
  {
    id: 'responsable',
    title: '1. Quién es responsable de tus datos',
    blocks: [
      paragraph(
        `El titular del banco de datos y responsable del tratamiento es ${COMPANY.registeredName}, con RUC ${COMPANY.ruc}, con domicilio en ${COMPANY.address}.`,
      ),
      paragraph(
        `Para cualquier tema sobre tus datos personales puedes escribirnos a ${PRIVACY_EMAIL}.`,
      ),
    ],
  },
  {
    id: 'marco-legal',
    title: '2. Qué leyes aplicamos',
    blocks: [
      paragraph(
        'Tratamos tus datos conforme a la Ley N.° 29733, Ley de Protección de Datos Personales del Perú, y a su Reglamento, aprobado por el Decreto Supremo N.° 016-2024-JUS, vigente desde el 31 de marzo de 2025, junto con las normas que los modifiquen o reemplacen.',
      ),
      paragraph(
        'Si nos escribes desde otro país, también respetamos los derechos que te reconozca la ley de protección de datos de tu país cuando sea aplicable, por ejemplo el Reglamento General de Protección de Datos (RGPD) de la Unión Europea.',
      ),
    ],
  },
  {
    id: 'datos',
    title: '3. Qué datos recogemos',
    blocks: [
      paragraph('Cuando nos escribes desde el formulario de contacto:'),
      list(
        'Tu nombre.',
        'Tu correo electrónico o tu número de WhatsApp, el que prefieras dejarnos.',
        'El servicio que te interesa y el mensaje que nos escribes.',
        'La página de navike21.com desde la que nos escribes, y la fecha y hora en que aceptaste esta política.',
        'Una huella (hash) de tu dirección IP, calculada con una clave secreta, que no permite recuperar la dirección original y que solo usamos para frenar envíos masivos o automatizados.',
      ),
      paragraph(
        'Cuando te anotas en la lista de espera de la página "Estamos construyendo la nueva navike21": tu correo electrónico, la fecha y hora en que te anotaste y una huella (hash) de tu dirección IP, que solo usamos para frenar registros automatizados.',
      ),
      paragraph(
        'Cuando navegas por navike21.com usamos Vercel Web Analytics para contar visitas de forma agregada: páginas vistas, país, tipo de dispositivo y navegador, y la página de la que vienes. Esta herramienta no usa cookies y no nos permite saber quién eres.',
      ),
      paragraph(
        'Si lo aceptas en el aviso de cookies, también usamos Google Analytics 4, un servicio de Google, para medir cómo se usa navike21.com. Google Analytics guarda cookies en tu navegador que le asignan un identificador aleatorio y, con ellas, registra:',
      ),
      list(
        'Las páginas que ves, cuánto tiempo pasas en ellas y los enlaces o botones en los que haces clic.',
        'Cómo llegaste al sitio, por ejemplo desde un buscador, una red social o un enlace.',
        'Tu ciudad o país aproximados, el tipo de dispositivo, el sistema operativo, el navegador y el idioma.',
      ),
      paragraph(
        'Google Analytics 4 no guarda tu dirección IP, no te pide tu nombre ni tu correo y no cruzamos sus datos con los de nuestros formularios.',
      ),
      paragraph(
        'No te pedimos datos sensibles, como datos de salud, origen racial o étnico, opiniones políticas o creencias religiosas. Te pedimos que no los incluyas en tu mensaje.',
      ),
    ],
  },
  {
    id: 'finalidades',
    title: '4. Para qué usamos tus datos',
    blocks: [
      list(
        'Responder tu consulta y, si lo pides, preparar una propuesta o cotización.',
        'Si nos dejas tu correo, enviarte un correo automático que confirma que recibimos tu mensaje.',
        'Si te anotaste en la lista de espera, escribirte una sola vez, el día del lanzamiento de la nueva web.',
        'Mantener la seguridad del sitio y evitar spam y abusos.',
        'Medir, con estadísticas de conjunto, cómo se usa el sitio y de dónde llegan las visitas, para mejorarlo.',
      ),
      paragraph(
        'No usamos tus datos para enviarte publicidad sin tu permiso, no los vendemos y no tomamos decisiones automatizadas ni elaboramos perfiles sobre ti. No usamos Google Analytics para publicidad: no activamos sus funciones publicitarias ni Google Signals.',
      ),
      paragraph(
        'Los datos del formulario son necesarios para responderte. Si no nos los das, no podremos atender tu consulta por este medio, pero siempre puedes escribirnos por WhatsApp o correo.',
      ),
    ],
  },
  {
    id: 'base-legal',
    title: '5. Con qué base los tratamos',
    blocks: [
      paragraph(
        'Tratamos tus datos con tu consentimiento, que nos das al marcar la casilla de aceptación de esta política antes de enviar el formulario de contacto o al dejar tu correo en la lista de espera, y para dar los pasos previos a un posible contrato que tú nos pides. Puedes retirar tu consentimiento en cualquier momento, sin que eso afecte lo que hicimos antes de que lo retiraras.',
      ),
      paragraph(
        'La medición con Google Analytics se basa en tu consentimiento, que nos das al pulsar Aceptar en el aviso de cookies. Si pulsas Rechazar, Google Analytics no se carga y el sitio funciona igual. Puedes cambiar tu elección cuando quieras, como te explicamos en la sección "Cookies y cómo desactivar la medición".',
      ),
    ],
  },
  {
    id: 'destinatarios',
    title: '6. Con quién compartimos tus datos',
    blocks: [
      paragraph(
        'Solo el equipo de navike21 lee tus mensajes. Para que el sitio funcione usamos proveedores que tratan los datos por encargo nuestro y bajo nuestras instrucciones:',
      ),
      list(
        'Vercel Inc., que aloja el sitio, procesa los formularios y ofrece la analítica de visitas, con servidores en Estados Unidos.',
        'Google LLC, que presta Google Analytics, con servidores en Estados Unidos y otros países.',
        'Neon, el servicio de base de datos donde guardamos los mensajes y la lista de espera, con servidores en el este de Estados Unidos.',
        'Nuestro proveedor de correo electrónico del dominio navike21.com, con el que te respondemos y te enviamos la confirmación.',
      ),
      paragraph(
        'Como algunos de estos proveedores están fuera del Perú, tus datos pueden viajar y guardarse en otros países (flujo transfronterizo). Elegimos proveedores que ofrecen garantías adecuadas de protección y solo comparten los datos necesarios para prestar su servicio.',
      ),
      paragraph(
        'Si eliges escribirnos por WhatsApp, esa conversación se rige también por la política de privacidad de WhatsApp. Solo entregaremos tus datos a una autoridad cuando una ley o una orden judicial nos obligue.',
      ),
    ],
  },
  {
    id: 'conservacion',
    title: '7. Cuánto tiempo los guardamos',
    blocks: [
      paragraph(
        'Guardamos tus mensajes mientras sea necesario para atender tu consulta y, como máximo, dos años desde que los recibimos: cada día, un proceso automático borra los mensajes que cumplen ese plazo. Si llegamos a trabajar juntos, conservaremos los datos que exijan las normas tributarias y contables durante los plazos que estas fijen. Pasado ese tiempo, los eliminamos o los anonimizamos. El correo de la lista de espera lo borramos después de enviarte el aviso del lanzamiento, o antes si nos lo pides.',
      ),
      paragraph(
        'Google Analytics guarda los datos de cada visita durante 14 meses y luego los borra. Sus cookies duran hasta 2 años en tu navegador, salvo que las borres antes.',
      ),
    ],
  },
  {
    id: 'cookies',
    title: '8. Cookies y cómo desactivar la medición',
    blocks: [
      paragraph(
        'Una cookie es un pequeño archivo que un sitio guarda en tu navegador. En navike21.com solo usan cookies Google Analytics, si lo aceptas, con las cookies _ga y _ga_ seguida del código de nuestra propiedad, y el gestor de contenido, con cookies técnicas que solo se crean cuando una persona del equipo inicia sesión en él.',
      ),
      paragraph(
        'Tu respuesta al aviso de cookies se guarda solo en tu navegador, en su almacenamiento local, y no la enviamos a ningún servidor.',
      ),
      paragraph(
        'Puedes evitar la medición de Google Analytics de estas formas:',
      ),
      list(
        'Pulsar Rechazar en el aviso de cookies o, si ya lo aceptaste, cambiar tu elección con el botón de abajo. Al rechazar, borramos las cookies de Google Analytics de tu navegador.',
        'Bloquear o borrar las cookies desde la configuración de tu navegador.',
        'Instalar el complemento de inhabilitación de Google Analytics que Google ofrece para los principales navegadores.',
        'Navegar en modo privado o con un bloqueador de rastreadores.',
      ),
      cookieChoice,
    ],
  },
  {
    id: 'seguridad',
    title: '9. Cómo los protegemos',
    blocks: [
      paragraph(
        'Aplicamos medidas técnicas y organizativas para proteger tus datos: conexión cifrada (HTTPS), acceso al gestor solo para personas autorizadas del equipo, contraseñas guardadas de forma cifrada y tu dirección IP guardada solo como hash. Solo la persona administradora del equipo puede borrar mensajes y correos de la lista de espera, por ejemplo cuando nos pides que borremos tus datos.',
      ),
    ],
  },
  {
    id: 'derechos',
    title: '10. Tus derechos',
    blocks: [
      paragraph(
        'Puedes ejercer en cualquier momento, de forma gratuita, tus derechos de información, acceso (incluida la portabilidad de tus datos), rectificación, cancelación o supresión, y oposición, así como retirar tu consentimiento.',
      ),
      paragraph(
        `Para hacerlo, escríbenos a ${PRIVACY_EMAIL} con el asunto "Datos personales", tu nombre completo, el derecho que quieres ejercer y un documento que acredite tu identidad o la de tu representante.`,
      ),
      paragraph(
        'Te responderemos dentro de los plazos de ley, contados en días hábiles: 8 días para el derecho de información, 20 días para el de acceso y 10 días para los de rectificación, cancelación y oposición. Si un caso lo justifica, podemos ampliar el plazo una vez por el mismo tiempo, y te avisaremos antes de que venza.',
      ),
      paragraph(
        'Si no estás conforme con nuestra respuesta, puedes presentar una reclamación ante la Autoridad Nacional de Protección de Datos Personales del Ministerio de Justicia y Derechos Humanos, o acudir al Poder Judicial mediante un proceso de hábeas data.',
      ),
    ],
  },
  {
    id: 'menores',
    title: '11. Menores de edad',
    blocks: [
      paragraph(
        'Nuestros servicios están pensados para personas adultas y empresas. Si tienes menos de 14 años, no nos envíes tus datos: pide a tu madre, padre o tutor que se comunique con nosotros.',
      ),
    ],
  },
  {
    id: 'cambios',
    title: '12. Cambios en esta política',
    blocks: [
      paragraph(
        'Podemos actualizar esta política cuando cambien nuestros servicios o la ley. Publicaremos siempre aquí la versión vigente con su fecha de actualización, y si el cambio es importante te lo avisaremos antes de usar tus datos de otra forma.',
      ),
    ],
  },
]
