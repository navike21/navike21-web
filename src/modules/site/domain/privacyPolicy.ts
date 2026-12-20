import { COMPANY, SITE_CONTACT } from './siteInfo'

/**
 * Privacy policy of navike21.com, written under Peruvian law (Ley N.° 29733
 * and its regulation, D.S. N.° 016-2024-JUS) with an international reach.
 * Change UPDATED_ON every time the text changes.
 */
export const PRIVACY_POLICY_PATH = '/politica-de-privacidad'

export const PRIVACY_POLICY_UPDATED_ON = '19 de diciembre de 2026'

export type PolicyBlock =
  | { readonly kind: 'paragraph'; readonly text: string }
  | { readonly kind: 'list'; readonly items: readonly string[] }

export type PolicySection = {
  readonly id: string
  readonly title: string
  readonly blocks: readonly PolicyBlock[]
}

const paragraph = (text: string): PolicyBlock => ({ kind: 'paragraph', text })

const list = (...items: string[]): PolicyBlock => ({ kind: 'list', items })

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
        `Para cualquier tema sobre tus datos personales puedes escribirnos a ${SITE_CONTACT.email}.`,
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
        'Una versión cifrada (hash) de tu dirección IP, que no permite leer la dirección original y que solo usamos para frenar envíos masivos o automatizados.',
      ),
      paragraph(
        'Cuando te anotas en la lista de espera de la página "Estamos construyendo la nueva navike21": tu correo electrónico, la fecha y hora en que te anotaste y una versión cifrada (hash) de tu dirección IP, que solo usamos para frenar registros automatizados.',
      ),
      paragraph(
        'Cuando navegas por navike21.com usamos Vercel Web Analytics para contar visitas de forma agregada: páginas vistas, país, tipo de dispositivo y navegador, y la página de la que vienes. Esta herramienta no usa cookies y no nos permite saber quién eres.',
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
        'Enviarte un correo automático que confirma que recibimos tu mensaje.',
        'Si te anotaste en la lista de espera, escribirte una sola vez, el día del lanzamiento de la nueva web.',
        'Mantener la seguridad del sitio y evitar spam y abusos.',
        'Conocer, de forma agregada y anónima, cómo se usa el sitio para mejorarlo.',
      ),
      paragraph(
        'No usamos tus datos para enviarte publicidad sin tu permiso, no los vendemos y no tomamos decisiones automatizadas ni elaboramos perfiles sobre ti.',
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
        'Vercel Inc., que aloja el sitio y ofrece la analítica de visitas, con servidores en Estados Unidos.',
        'Neon, el servicio de base de datos donde guardamos los mensajes, con servidores en Estados Unidos.',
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
        'Guardamos tus mensajes mientras sea necesario para atender tu consulta y, como máximo, dos años desde nuestra última comunicación. Si llegamos a trabajar juntos, conservaremos los datos que exijan las normas tributarias y contables durante los plazos que estas fijen. Pasado ese tiempo, los eliminamos o los anonimizamos. El correo de la lista de espera lo borramos después de enviarte el aviso del lanzamiento, o antes si nos lo pides.',
      ),
    ],
  },
  {
    id: 'seguridad',
    title: '8. Cómo los protegemos',
    blocks: [
      paragraph(
        'Aplicamos medidas técnicas y organizativas para proteger tus datos: conexión cifrada (HTTPS), acceso al gestor solo para personas autorizadas del equipo, contraseñas guardadas de forma cifrada y tu dirección IP guardada solo como hash.',
      ),
    ],
  },
  {
    id: 'derechos',
    title: '9. Tus derechos',
    blocks: [
      paragraph(
        'Puedes ejercer en cualquier momento, de forma gratuita, tus derechos de información, acceso (incluida la portabilidad de tus datos), rectificación, cancelación o supresión, y oposición, así como retirar tu consentimiento.',
      ),
      paragraph(
        `Para hacerlo, escríbenos a ${SITE_CONTACT.email} con el asunto "Datos personales", tu nombre completo, el derecho que quieres ejercer y un documento que acredite tu identidad o la de tu representante.`,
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
    title: '10. Menores de edad',
    blocks: [
      paragraph(
        'Nuestros servicios están pensados para personas adultas y empresas. Si tienes menos de 14 años, no nos envíes tus datos: pide a tu madre, padre o tutor que se comunique con nosotros.',
      ),
    ],
  },
  {
    id: 'cambios',
    title: '11. Cambios en esta política',
    blocks: [
      paragraph(
        'Podemos actualizar esta política cuando cambien nuestros servicios o la ley. Publicaremos siempre aquí la versión vigente con su fecha de actualización, y si el cambio es importante te lo avisaremos antes de usar tus datos de otra forma.',
      ),
    ],
  },
]
