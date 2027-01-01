import type { BlogPost, PostImage } from './post'

/** Every entry goes up with the site, on 1 Jan 2027 in Lima. */
const LAUNCH = '2027-01-01T00:00:00-05:00'

/** The illustrations are 3:4 crops of the TikTok art, in public/blog/img. */
const image = (
  slug: string,
  number: 1 | 2 | 3 | 4,
  alt: string,
): PostImage => ({
  url: `/blog/img/${slug}-${number}.jpg`,
  width: 1200,
  height: 1600,
  alt,
})

const shareImage = (slug: string, alt: string): PostImage => ({
  url: `/blog/img/${slug}-og.jpg`,
  width: 1200,
  height: 630,
  alt,
})

const pdf = (slug: string): string => `/blog/pdf/${slug}.pdf`

const SISTEMA = '3-senales-de-que-tu-negocio-necesita-un-sistema'
const GOOGLE = 'revisa-tu-negocio-en-google-maps'
const WEB = 'mide-la-velocidad-de-tu-web'
const MARCA = 'un-logo-no-es-una-marca'
const TIENDA = 'whatsapp-o-tienda-en-linea'
const GRATIS = 'trucos-gratis-de-whatsapp-business'

const sistema: BlogPost = {
  slug: SISTEMA,
  title: '3 señales de que tu negocio ya necesita un sistema',
  summary:
    'Pedidos que se pierden, stock que cuentas a mano y una caja que no cuadra. Qué hacer hoy, sin gastar, y cuándo dar el salto a un sistema.',
  cover: image(
    SISTEMA,
    1,
    'Una bodeguera revisa de noche un cuaderno lleno de pedidos tachados.',
  ),
  shareImage: shareImage(
    SISTEMA,
    'Una bodeguera revisa de noche un cuaderno lleno de pedidos tachados.',
  ),
  category: 'Guías',
  tiktokKeyword: 'SISTEMA',
  publishedAt: LAUNCH,
  tiktokDate: '2027-01-18',
  offer: 'sistema-a-medida',
  pdfUrl: pdf(SISTEMA),
  sections: [
    {
      heading: 'Señal 1: los pedidos se pierden',
      image: image(
        SISTEMA,
        2,
        'Un celular lleno de mensajes de pedidos; uno se escapa de la pantalla.',
      ),
      intro:
        'Anotas en un cuaderno o en WhatsApp, y alguno se queda en el camino.',
      blocks: [
        {
          kind: 'steps',
          items: [
            {
              title: 'Una sola lista.',
              text: 'Junta todos los pedidos en un solo lugar. Una hoja de cálculo compartida sirve para empezar.',
            },
            {
              title: 'Un estado para cada pedido.',
              text: 'Recibido, en proceso, entregado. Así sabes qué falta sin preguntar.',
            },
            {
              title: 'Una persona responsable.',
              text: 'Cada pedido tiene un nombre al lado. Si nadie es dueño, nadie lo cierra.',
            },
          ],
        },
      ],
    },
    {
      heading: 'Señal 2: para saber tu stock, lo cuentas',
      image: image(
        SISTEMA,
        3,
        'La bodeguera cuenta productos en un estante con una tablilla en la mano.',
      ),
      intro:
        'Si cada vez que te preguntan tienes que ir a contar, el dato no existe.',
      blocks: [
        {
          kind: 'steps',
          items: [
            {
              title: 'Anota entradas y salidas.',
              text: 'El mismo día en que pasan, no al final de la semana.',
            },
            {
              title: 'Pon un mínimo por producto.',
              text: 'Cuando llegas a ese número, toca reponer. Te evita quedarte sin nada.',
            },
            {
              title: 'Cuenta una vez al mes.',
              text: 'Compara lo contado con lo anotado. La diferencia te dice dónde se escapa.',
            },
          ],
        },
      ],
    },
    {
      heading: 'Señal 3: la caja no cuadra',
      image: image(
        SISTEMA,
        4,
        'La bodeguera sonríe frente a una tableta con ventas, stock y caja en orden.',
      ),
      intro: 'Cierras el día y los números no coinciden con lo que vendiste.',
      blocks: [
        {
          kind: 'steps',
          items: [
            {
              title: 'Registra cada venta.',
              text: 'Con su medio de pago: efectivo, Yape, Plin, tarjeta o transferencia.',
            },
            {
              title: 'Cierra todos los días.',
              text: 'Compara lo vendido con lo que hay en caja y en cada cuenta.',
            },
            {
              title: 'Anota las salidas.',
              text: 'Un vuelto, una compra rápida, un adelanto. Lo que no se anota descuadra.',
            },
          ],
        },
      ],
    },
    {
      heading: '¿Cuándo pasar a un sistema?',
      blocks: [
        {
          kind: 'checklist',
          items: [
            'La hoja la usan varias personas y se desordena.',
            'Pasas más tiempo anotando que vendiendo.',
            'Necesitas saber stock o ventas desde el celular, en cualquier momento.',
            'Tus clientes preguntan por su pedido y no tienes la respuesta a la mano.',
          ],
        },
        {
          kind: 'note',
          text: 'Si marcaste dos o más, ya te conviene un sistema. A veces basta una herramienta que ya existe; otras, uno hecho a tu medida.',
        },
      ],
    },
  ],
  closing: {
    heading: '¿Quieres saber por dónde empezar?',
    text: 'Cuéntanos cómo trabajas hoy y te decimos qué te conviene: una herramienta que ya existe o un sistema a tu medida.',
  },
}

const google: BlogPost = {
  slug: GOOGLE,
  title: 'Revisa tu negocio en Google Maps en 5 minutos',
  summary:
    'Cómo revisar tu perfil de Google Maps como lo ve tu cliente: verificación, categoría, horario, fotos y reseñas, y qué arreglar primero.',
  cover: image(
    GOOGLE,
    1,
    'Una mano sostiene un celular con Google Maps frente a la costa de Lima de noche.',
  ),
  shareImage: shareImage(
    GOOGLE,
    'Un celular con un mapa y marcadores frente a la costa de Lima de noche.',
  ),
  category: 'Guías',
  tiktokKeyword: 'GOOGLE',
  publishedAt: LAUNCH,
  tiktokDate: '2027-01-20',
  offer: 'perfil-google',
  pdfUrl: pdf(GOOGLE),
  sections: [
    {
      heading: 'Paso 1: búscate como un cliente',
      image: image(
        GOOGLE,
        2,
        'Un perfil de negocio en el celular con fotos, horario y cinco estrellas.',
      ),
      intro:
        'Abre Google Maps y escribe el nombre de tu negocio y tu distrito.',
      blocks: [
        {
          kind: 'steps',
          items: [
            {
              title: '¿Apareces?',
              text: 'Si no apareces, o aparece con datos que no pusiste tú, toca reclamarlo.',
            },
            {
              title: 'Reclámalo.',
              text: 'Entra a business.google.com, busca tu negocio y sigue los pasos para verificarlo.',
            },
            {
              title: 'Verifícalo.',
              text: 'Google pide verificar el perfil para que aparezca en Maps y, a veces, para dejarte editarlo.',
            },
          ],
        },
      ],
    },
    {
      heading: 'Paso 2: lo que el cliente mira primero',
      image: image(
        GOOGLE,
        3,
        'Dos locales en una calle: uno con el perfil vacío y cerrado, otro con fotos y reseñas y un cliente entrando.',
      ),
      intro: 'Fotos, horario y reseñas. En ese orden lo decide.',
      blocks: [
        {
          kind: 'steps',
          items: [
            {
              title: 'Categoría principal.',
              text: 'Elige la que mejor describe tu negocio. Puedes sumar otras después.',
            },
            {
              title: 'Horario real.',
              text: 'Pon tu horario de siempre y usa el horario especial para feriados y fechas cambiadas.',
            },
            {
              title: 'Fotos.',
              text: 'La fachada primero: ayuda a que te reconozcan al llegar. Luego productos e interior.',
            },
          ],
        },
      ],
    },
    {
      heading: 'Paso 3: las reseñas',
      image: image(
        GOOGLE,
        4,
        'Una lista con tres casillas marcadas: fotos, horario y reseñas.',
      ),
      intro: 'Cada reseña es una conversación que otros leen.',
      blocks: [
        {
          kind: 'steps',
          items: [
            {
              title: 'Responde todas.',
              text: 'Las buenas con un gracias corto. Las malas con calma y una solución.',
            },
            {
              title: 'Pide reseñas.',
              text: 'A clientes contentos, con el enlace directo a tu perfil.',
            },
            {
              title: 'Nunca las compres.',
              text: 'Se nota, y Google puede quitarlas.',
            },
          ],
        },
      ],
    },
    {
      heading: 'Qué arreglar primero',
      blocks: [
        {
          kind: 'checklist',
          items: [
            'Tu negocio aparece y está verificado.',
            'El horario es el real, también en feriados.',
            'Tienes foto de fachada y fotos de lo que vendes.',
            'Respondiste las últimas reseñas.',
          ],
        },
        {
          kind: 'note',
          text: 'Ve en este orden. Si el horario está mal, nada de lo demás importa: el cliente llega y encuentra cerrado.',
        },
      ],
    },
  ],
  closing: {
    heading: '¿Te decimos qué arreglar primero?',
    text: 'Mándanos el enlace de tu perfil de Google Maps y te respondemos con lo primero que cambiaríamos.',
  },
}

const web: BlogPost = {
  slug: WEB,
  title: 'Mide la velocidad de tu web en un minuto con PageSpeed Insights',
  summary:
    'Cómo medir y leer la velocidad de tu web con PageSpeed Insights, sin ser programador: la nota, LCP, INP y CLS, y qué revisar primero si sale en rojo.',
  cover: image(
    WEB,
    1,
    'Un joven espera impaciente a que cargue una web en su celular, junto a un reloj de arena.',
  ),
  shareImage: shareImage(
    WEB,
    'Un joven espera impaciente a que cargue una web en su celular.',
  ),
  category: 'Guías',
  tiktokKeyword: 'WEB',
  publishedAt: LAUNCH,
  tiktokDate: '2027-01-22',
  offer: 'diagnostico-web',
  pdfUrl: pdf(WEB),
  sections: [
    {
      heading: 'Paso 1: mide',
      image: image(
        WEB,
        2,
        'Un joven pega la dirección de su web en una laptop que muestra un velocímetro.',
      ),
      intro: 'Es gratis y es de Google.',
      blocks: [
        {
          kind: 'steps',
          items: [
            {
              title: 'Entra a pagespeed.web.dev.',
              text: 'Desde la computadora o el celular.',
            },
            {
              title: 'Pega la dirección de tu web.',
              text: 'Y toca Analizar. Tarda unos segundos.',
            },
            {
              title: 'Mira la pestaña del celular.',
              text: 'La mayoría de tus clientes te visita desde el teléfono.',
            },
          ],
        },
      ],
    },
    {
      heading: 'Paso 2: lee la nota',
      image: image(
        WEB,
        3,
        'Una lupa sobre la lista de mejoras de la web, junto a un medidor en amarillo.',
      ),
      intro: 'Es un número de 0 a 100 con un color.',
      blocks: [
        {
          kind: 'terms',
          items: [
            { label: '90 a 100:', text: 'Bien.' },
            { label: '50 a 89:', text: 'Se puede mejorar.' },
            { label: '0 a 49:', text: 'Lenta.' },
          ],
        },
        {
          kind: 'note',
          text: 'Si dice que no hay suficientes datos de usuarios reales, no pasa nada: mira la nota y la lista de mejoras que aparece debajo.',
        },
      ],
    },
    {
      heading: 'Paso 3: las tres medidas que importan',
      image: image(
        WEB,
        4,
        'Un joven feliz junto a un celular con una web que carga rápido.',
      ),
      intro:
        'Debajo de la nota verás estas tres. Este es el límite de cada una.',
      blocks: [
        {
          kind: 'steps',
          items: [
            {
              title: 'LCP: cuánto tarda en verse lo principal.',
              text: 'Bien hasta 2,5 segundos. Mal si pasa de 4.',
            },
            {
              title: 'INP: cuánto tarda en responder al tocar.',
              text: 'Bien hasta 200 milisegundos. Mal si pasa de 500.',
            },
            {
              title: 'CLS: cuánto se mueve la página al cargar.',
              text: 'Bien hasta 0,1. Mal si pasa de 0,25.',
            },
          ],
        },
      ],
    },
    {
      heading: 'Si sale en rojo, mira primero esto',
      blocks: [
        {
          kind: 'checklist',
          items: [
            'Imágenes pesadas: fotos subidas tal cual salen de la cámara.',
            'Lo que tarda en aparecer arriba: el banner o la foto principal.',
            'Cosas que se cargan de otros sitios: chats, mapas, videos, píxeles.',
            'Cuántas veces sale cada sugerencia en la lista de mejoras.',
          ],
        },
        {
          kind: 'note',
          text: 'Empieza por las imágenes. Suele ser lo que más pesa y lo más fácil de arreglar.',
        },
      ],
    },
  ],
  closing: {
    heading: '¿Quieres ir más a fondo?',
    text: 'Con esta guía mides tu web tú mismo. Si quieres saber qué frena exactamente tu web, hacemos un diagnóstico personalizado con los pasos para mejorarla. Y si quieres, la mejoramos contigo.',
  },
}

const marca: BlogPost = {
  slug: MARCA,
  title: 'Un logo no es una marca: por dónde empezar',
  summary:
    'Lo que la gente recuerda de tu negocio en seis piezas: colores, letras, fotos, tono, trato y piezas. Y una prueba que puedes hacer hoy.',
  cover: image(
    MARCA,
    1,
    'Una tarjeta con un logo flota sola bajo un haz de luz en el espacio.',
  ),
  shareImage: shareImage(
    MARCA,
    'Una tarjeta con un logo flota sola bajo un haz de luz.',
  ),
  category: 'Guías',
  tiktokKeyword: 'MARCA',
  publishedAt: LAUNCH,
  tiktokDate: '2027-01-25',
  offer: 'identidad-de-marca',
  pdfUrl: pdf(MARCA),
  sections: [
    {
      heading: 'Lo que se ve',
      image: image(
        MARCA,
        2,
        'Alrededor de la tarjeta giran una paleta de colores, una bolsa, una caja, un mensaje y una clienta.',
      ),
      intro: 'La gente te reconoce antes de leer tu nombre.',
      blocks: [
        {
          kind: 'steps',
          items: [
            {
              title: 'Colores.',
              text: 'Dos o tres, y siempre los mismos. En el local, el menú, las redes y el empaque.',
            },
            {
              title: 'Letras.',
              text: 'Una o dos tipografías. Una para títulos y otra para textos.',
            },
            {
              title: 'Fotos.',
              text: 'Luz natural, fondo limpio y el mismo estilo. Mejor pocas y buenas.',
            },
          ],
        },
      ],
    },
    {
      heading: 'Lo que se siente',
      image: image(
        MARCA,
        3,
        'Una carta gastada de cebichería se convierte en una carta ordenada con una buena foto del plato.',
      ),
      intro: 'El mismo producto se siente distinto según cómo lo entregas.',
      blocks: [
        {
          kind: 'steps',
          items: [
            {
              title: 'Tono.',
              text: '¿Tú o usted? ¿Cercano o formal? Escríbelo en tres palabras y úsalo siempre.',
            },
            {
              title: 'Trato.',
              text: 'Cómo saludas, cuánto tardas en responder, cómo resuelves un reclamo.',
            },
            {
              title: 'Piezas.',
              text: 'Carta, tarjeta, perfil, empaque, letrero. Que todas parezcan del mismo negocio.',
            },
          ],
        },
      ],
    },
    {
      heading: 'Haz esta prueba hoy',
      image: image(
        MARCA,
        4,
        'Piezas de una misma marca sobre una mesa: afiche, bolsa, caja, tarjetas, sobre y muestras de color.',
      ),
      blocks: [
        {
          kind: 'checklist',
          items: [
            'Pon juntas tus últimas 9 publicaciones. ¿Parecen del mismo negocio?',
            'Compara tu carta o catálogo con tu perfil. ¿Usan los mismos colores?',
            'Lee tus últimas respuestas a clientes. ¿Suenan igual?',
            'Pregunta a tres clientes con qué palabra te describen.',
          ],
        },
        {
          kind: 'note',
          text: 'Donde respondiste que no, ahí empieza tu marca. No hace falta cambiar el logo para arreglarlo.',
        },
      ],
    },
  ],
  closing: {
    heading: '¿Te contamos por dónde empezar?',
    text: 'Mándanos tu perfil o fotos de tus piezas y te decimos qué ordenar primero. Si quieres ir más allá, trabajamos contigo la identidad completa de tu marca.',
  },
}

const tienda: BlogPost = {
  slug: TIENDA,
  title: '¿WhatsApp o tienda en línea? Haz la prueba',
  summary:
    'Cinco preguntas para saber si tu negocio ya necesita una tienda en línea, o si todavía basta con WhatsApp Business bien usado.',
  cover: image(
    TIENDA,
    1,
    'Dos celulares frente a frente: uno con un chat y otro con una tienda en línea, y un signo de pregunta entre ellos.',
  ),
  shareImage: shareImage(
    TIENDA,
    'Un celular con un chat y otro con una tienda en línea, con un signo de pregunta entre ellos.',
  ),
  category: 'Guías',
  tiktokKeyword: 'TIENDA',
  publishedAt: LAUNCH,
  tiktokDate: '2027-01-27',
  offer: 'tienda-en-linea',
  pdfUrl: pdf(TIENDA),
  sections: [
    {
      heading: 'WhatsApp va bien si…',
      image: image(
        TIENDA,
        2,
        'Una artesana responde con calma unos pocos mensajes en su tienda, con una taza de café.',
      ),
      intro:
        'No todos los negocios necesitan una tienda en línea. Y está bien.',
      blocks: [
        {
          kind: 'steps',
          items: [
            {
              title: 'Tienes pocos pedidos al día.',
              text: 'Y puedes atender cada uno con calma.',
            },
            {
              title: 'Los atiendes tú.',
              text: 'Conoces a tus clientes y te gusta hablar con ellos.',
            },
            {
              title: 'Tus productos cambian poco.',
              text: 'Precios y fotos no se mueven cada semana.',
            },
          ],
        },
      ],
    },
    {
      heading: 'La prueba: marca las que te pasan',
      image: image(
        TIENDA,
        3,
        'La artesana se agarra la cabeza ante una lluvia de mensajes mientras su laptop muestra carritos de compra.',
      ),
      blocks: [
        {
          kind: 'checklist',
          items: [
            'Repites los mismos precios muchas veces al día.',
            'Se te pierde algún pedido entre tantos chats.',
            'Te escriben de noche para comprar y respondes al día siguiente.',
            'Pierdes ventas porque no puedes cobrar en el momento.',
            'Tu catálogo tiene más productos de los que caben en un chat.',
          ],
        },
        {
          kind: 'note',
          text: 'Si marcaste dos o más, ya te toca. Si marcaste una, ordena primero tu WhatsApp Business.',
        },
      ],
    },
    {
      heading: 'Si aún no te toca: el paso intermedio',
      image: image(
        TIENDA,
        4,
        'Una clienta recibe feliz su pedido en la puerta de su casa.',
      ),
      intro:
        'Antes de una tienda, saca todo lo que WhatsApp Business ya te da.',
      blocks: [
        {
          kind: 'steps',
          items: [
            {
              title: 'Catálogo.',
              text: 'Sube tus productos con foto y precio, y comparte el enlace del catálogo.',
            },
            {
              title: 'Respuestas rápidas.',
              text: 'Guarda los mensajes que repites y llámalos escribiendo /.',
            },
            {
              title: 'Etiquetas.',
              text: 'Marca cada chat: nuevo pedido, pagado, entregado.',
            },
          ],
        },
      ],
    },
  ],
  closing: {
    heading: '¿Te decimos si ya te toca?',
    text: 'Cuéntanos cuántos pedidos tienes al día y cómo cobras. Te respondemos con honestidad: si aún no necesitas una tienda, también te lo decimos.',
  },
}

const gratis: BlogPost = {
  slug: GRATIS,
  title: '5 trucos gratis de WhatsApp Business',
  summary:
    'Respuestas rápidas, catálogo con enlace, perfil completo, mensajes de bienvenida y ausencia, y etiquetas para ordenar tus chats.',
  cover: image(
    GRATIS,
    1,
    'Un celular con un chat de WhatsApp Business, engranajes y un robot que responde.',
  ),
  shareImage: shareImage(
    GRATIS,
    'Un celular con un chat, engranajes y un robot que responde.',
  ),
  category: 'Guías',
  tiktokKeyword: 'GRATIS',
  publishedAt: LAUNCH,
  tiktokDate: '2027-01-29',
  offer: 'automatizacion',
  pdfUrl: pdf(GRATIS),
  sections: [
    {
      heading: 'Truco 1: respuestas rápidas',
      image: image(
        GRATIS,
        2,
        'Un dedo toca la tecla de barra en el teclado del celular y aparece un mensaje listo.',
      ),
      intro: 'Lo que escribes diez veces al día, escríbelo una sola vez.',
      blocks: [
        {
          kind: 'steps',
          items: [
            {
              title: 'Créala.',
              text: 'Herramientas para empresas, Respuestas rápidas, Añadir. Escribe el mensaje y un atajo, por ejemplo precios.',
            },
            {
              title: 'Úsala.',
              text: 'En cualquier chat escribe / y elige la respuesta. Puedes editarla antes de enviar.',
            },
            {
              title: 'Hasta 50.',
              text: 'Guarda precios, horario, cómo llegar, medios de pago y tiempos de entrega.',
            },
          ],
        },
      ],
    },
    {
      heading: 'Truco 2: catálogo con enlace',
      image: image(
        GRATIS,
        3,
        'Una panadera muestra su catálogo en el celular y comparte el enlace con tres clientes.',
      ),
      intro: 'Tu vitrina dentro de WhatsApp.',
      blocks: [
        {
          kind: 'steps',
          items: [
            {
              title: 'Arma tu catálogo.',
              text: 'En Herramientas para empresas, Catálogo. Sube foto, nombre y precio de cada producto.',
            },
            {
              title: 'Comparte el enlace.',
              text: 'Desde el catálogo puedes compartir su enlace en tus redes o en tu perfil.',
            },
            {
              title: 'Mantenlo al día.',
              text: 'Si un producto se acaba, ocúltalo. Evita la pregunta “¿hay?”.',
            },
          ],
        },
      ],
    },
    {
      heading: 'Trucos 3, 4 y 5',
      image: image(
        GRATIS,
        4,
        'Una artesana descansa con un café mientras un asistente responde por ella y su catálogo queda a la vista.',
      ),
      intro: 'Tres ajustes de cinco minutos.',
      blocks: [
        {
          kind: 'steps',
          items: [
            {
              title: 'Perfil completo.',
              text: 'Horario, dirección y web. WhatsApp los usa como respuestas listas para enviar.',
            },
            {
              title: 'Mensaje de bienvenida y de ausencia.',
              text: 'Saluda a quien te escribe por primera vez y avisa cuando estás fuera de horario.',
            },
            {
              title: 'Etiquetas.',
              text: 'Ordena tus chats: nuevo pedido, por pagar, pagado, entregado.',
            },
          ],
        },
      ],
    },
  ],
  closing: {
    heading: '¿Quieres ir un paso más allá?',
    text: 'Cuando WhatsApp ya no alcanza, te ayudamos a automatizar pedidos, respuestas y cobros. Cuéntanos cómo vendes hoy.',
  },
}

/** The entries of phase 1: the six guides that TikTok sends people to. */
export const BLOG_POSTS: readonly BlogPost[] = [
  sistema,
  google,
  web,
  marca,
  tienda,
  gratis,
]
