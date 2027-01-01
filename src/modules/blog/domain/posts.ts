import type { BlogPost, PostImage } from './post'

/** Every entry goes up with the site, on 1 Jan 2027 in Lima. */
const LAUNCH = '2027-01-01T00:00:00-05:00'

/** The cover is the first illustration, a 3:4 crop in public/blog/img. */
const cover = (slug: string, alt: string): PostImage => ({
  url: `/blog/img/${slug}-1.jpg`,
  width: 1200,
  height: 1600,
  alt,
})

/** 1200×630 crop of the cover, for links shared on social networks. */
const shareImage = (slug: string, alt: string): PostImage => ({
  url: `/blog/img/${slug}-og.jpg`,
  width: 1200,
  height: 630,
  alt,
})

/**
 * The guide as a PDF, in public/blog/pdf. These are the web versions: the
 * cover says only "Guía", with nothing about where the reader came from.
 */
const pdf = (slug: string): string => `/blog/pdf/${slug}.pdf`

const SISTEMA = '3-senales-de-que-tu-negocio-necesita-un-sistema'
const GOOGLE = 'revisa-tu-negocio-en-google-maps'
const WEB = 'mide-la-velocidad-de-tu-web'
const MARCA = 'un-logo-no-es-una-marca'
const TIENDA = 'whatsapp-o-tienda-en-linea'
const GRATIS = 'trucos-gratis-de-whatsapp-business'

const sistema: BlogPost = {
  slug: SISTEMA,
  related: [TIENDA, GRATIS, WEB],
  title: '3 señales de que tu negocio ya necesita un sistema',
  summary:
    'Pedidos que se pierden, stock que cuentas a mano y una caja que no cuadra. Qué hacer hoy, sin gastar, y cuándo dar el salto a un sistema.',
  cover: cover(
    SISTEMA,
    'Una bodeguera revisa de noche un cuaderno lleno de pedidos tachados.',
  ),
  shareImage: shareImage(
    SISTEMA,
    'Una bodeguera revisa de noche un cuaderno lleno de pedidos tachados.',
  ),
  category: 'Guías',
  topic: 'Gestión del negocio',
  tiktokKeyword: 'SISTEMA',
  publishedAt: LAUNCH,
  tiktokDate: '2027-01-18',
  offer: 'sistema-a-medida',
  pdfUrl: pdf(SISTEMA),
  body: `
## Señal 1: los pedidos se pierden

![Un celular lleno de mensajes de pedidos; uno se escapa de la pantalla.](/blog/img/${SISTEMA}-2.jpg)

Anotas en un cuaderno o en WhatsApp, y alguno se queda en el camino.

1. **Una sola lista.** Junta todos los pedidos en un solo lugar. Una hoja de cálculo compartida sirve para empezar.
2. **Un estado para cada pedido.** Recibido, en proceso, entregado. Así sabes qué falta sin preguntar.
3. **Una persona responsable.** Cada pedido tiene un nombre al lado. Si nadie es dueño, nadie lo cierra.

## Señal 2: para saber tu stock, lo cuentas

![La bodeguera cuenta productos en un estante con una tablilla en la mano.](/blog/img/${SISTEMA}-3.jpg)

Si cada vez que te preguntan tienes que ir a contar, el dato no existe.

1. **Anota entradas y salidas.** El mismo día en que pasan, no al final de la semana.
2. **Pon un mínimo por producto.** Cuando llegas a ese número, toca reponer. Te evita quedarte sin nada.
3. **Cuenta una vez al mes.** Compara lo contado con lo anotado. La diferencia te dice dónde se escapa.

## Señal 3: la caja no cuadra

![La bodeguera sonríe frente a una tableta con ventas, stock y caja en orden.](/blog/img/${SISTEMA}-4.jpg)

Cierras el día y los números no coinciden con lo que vendiste.

1. **Registra cada venta.** Con su medio de pago: efectivo, Yape, Plin, tarjeta o transferencia.
2. **Cierra todos los días.** Compara lo vendido con lo que hay en caja y en cada cuenta.
3. **Anota las salidas.** Un vuelto, una compra rápida, un adelanto. Lo que no se anota descuadra.

## ¿Cuándo pasar a un sistema?

- [ ] La hoja la usan varias personas y se desordena.
- [ ] Pasas más tiempo anotando que vendiendo.
- [ ] Necesitas saber stock o ventas desde el celular, en cualquier momento.
- [ ] Tus clientes preguntan por su pedido y no tienes la respuesta a la mano.

> Si marcaste dos o más, ya te conviene un sistema. A veces basta una herramienta que ya existe; otras, uno hecho a tu medida.
`,
  closing: {
    heading: '¿Quieres saber por dónde empezar?',
    text: 'Cuéntanos cómo trabajas hoy y te decimos qué te conviene: una herramienta que ya existe o un sistema a tu medida.',
  },
}

const google: BlogPost = {
  slug: GOOGLE,
  related: [WEB, GRATIS, MARCA],
  title: 'Revisa tu negocio en Google Maps en 5 minutos',
  summary:
    'Cómo revisar tu perfil de Google Maps como lo ve tu cliente: verificación, categoría, horario, fotos y reseñas, y qué arreglar primero.',
  cover: cover(
    GOOGLE,
    'Una mano sostiene un celular con Google Maps frente a la costa de Lima de noche.',
  ),
  shareImage: shareImage(
    GOOGLE,
    'Un celular con un mapa y marcadores frente a la costa de Lima de noche.',
  ),
  category: 'Guías',
  topic: 'Google Maps',
  tiktokKeyword: 'GOOGLE',
  publishedAt: LAUNCH,
  tiktokDate: '2027-01-20',
  offer: 'perfil-google',
  pdfUrl: pdf(GOOGLE),
  body: `
## Paso 1: búscate como un cliente

![Un perfil de negocio en el celular con fotos, horario y cinco estrellas.](/blog/img/${GOOGLE}-2.jpg)

Abre Google Maps y escribe el nombre de tu negocio y tu distrito.

1. **¿Apareces?** Si no apareces, o aparece con datos que no pusiste tú, toca reclamarlo.
2. **Reclámalo.** Entra a business.google.com, busca tu negocio y sigue los pasos para verificarlo.
3. **Verifícalo.** Google pide verificar el perfil para que aparezca en Maps y, a veces, para dejarte editarlo.

## Paso 2: lo que el cliente mira primero

![Dos locales en una calle: uno con el perfil vacío y cerrado, otro con fotos y reseñas y un cliente entrando.](/blog/img/${GOOGLE}-3.jpg)

Fotos, horario y reseñas. En ese orden lo decide.

1. **Categoría principal.** Elige la que mejor describe tu negocio. Puedes sumar otras después.
2. **Horario real.** Pon tu horario de siempre y usa el horario especial para feriados y fechas cambiadas.
3. **Fotos.** La fachada primero: ayuda a que te reconozcan al llegar. Luego productos e interior.

## Paso 3: las reseñas

![Una lista con tres casillas marcadas: fotos, horario y reseñas.](/blog/img/${GOOGLE}-4.jpg)

Cada reseña es una conversación que otros leen.

1. **Responde todas.** Las buenas con un gracias corto. Las malas con calma y una solución.
2. **Pide reseñas.** A clientes contentos, con el enlace directo a tu perfil.
3. **Nunca las compres.** Se nota, y Google puede quitarlas.

## Qué arreglar primero

- [ ] Tu negocio aparece y está verificado.
- [ ] El horario es el real, también en feriados.
- [ ] Tienes foto de fachada y fotos de lo que vendes.
- [ ] Respondiste las últimas reseñas.

> Ve en este orden. Si el horario está mal, nada de lo demás importa: el cliente llega y encuentra cerrado.
`,
  closing: {
    heading: '¿Te decimos qué arreglar primero?',
    text: 'Mándanos el enlace de tu perfil de Google Maps y te respondemos con lo primero que cambiaríamos.',
  },
}

const web: BlogPost = {
  slug: WEB,
  related: [TIENDA, GOOGLE, SISTEMA],
  featured: true,
  title: 'Mide la velocidad de tu web en un minuto con PageSpeed Insights',
  summary:
    'Cómo medir y leer la velocidad de tu web con PageSpeed Insights, sin ser programador: la nota, LCP, INP y CLS, y qué revisar primero si sale en rojo.',
  cover: cover(
    WEB,
    'Un joven espera impaciente a que cargue una web en su celular, junto a un reloj de arena.',
  ),
  shareImage: shareImage(
    WEB,
    'Un joven espera impaciente a que cargue una web en su celular.',
  ),
  category: 'Guías',
  topic: 'Velocidad web',
  tiktokKeyword: 'WEB',
  publishedAt: LAUNCH,
  tiktokDate: '2027-01-22',
  offer: 'diagnostico-web',
  pdfUrl: pdf(WEB),
  body: `
## Paso 1: mide

![Un joven pega la dirección de su web en una laptop que muestra un velocímetro.](/blog/img/${WEB}-2.jpg)

Es gratis y es de Google.

1. **Entra a pagespeed.web.dev.** Desde la computadora o el celular.
2. **Pega la dirección de tu web.** Y toca Analizar. Tarda unos segundos.
3. **Mira la pestaña del celular.** La mayoría de tus clientes te visita desde el teléfono.

## Paso 2: lee la nota

![Una lupa sobre la lista de mejoras de la web, junto a un medidor en amarillo.](/blog/img/${WEB}-3.jpg)

Es un número de 0 a 100 con un color.

- **90 a 100:** Bien. {bien}
- **50 a 89:** Se puede mejorar. {regular}
- **0 a 49:** Lenta. {mal}

> Si dice que no hay suficientes datos de usuarios reales, no pasa nada: mira la nota y la lista de mejoras que aparece debajo.

## Paso 3: las tres medidas que importan

![Un joven feliz junto a un celular con una web que carga rápido.](/blog/img/${WEB}-4.jpg)

Debajo de la nota verás estas tres. Este es el límite de cada una.

1. **LCP: cuánto tarda en verse lo principal.** Bien hasta 2,5 segundos. Mal si pasa de 4.
2. **INP: cuánto tarda en responder al tocar.** Bien hasta 200 milisegundos. Mal si pasa de 500.
3. **CLS: cuánto se mueve la página al cargar.** Bien hasta 0,1. Mal si pasa de 0,25.

## Si sale en rojo, mira primero esto

- [ ] Imágenes pesadas: fotos subidas tal cual salen de la cámara.
- [ ] Lo que tarda en aparecer arriba: el banner o la foto principal.
- [ ] Cosas que se cargan de otros sitios: chats, mapas, videos, píxeles.
- [ ] Cuántas veces sale cada sugerencia en la lista de mejoras.

> Empieza por las imágenes. Suele ser lo que más pesa y lo más fácil de arreglar.
`,
  closing: {
    heading: '¿Quieres ir más a fondo?',
    text: 'Con esta guía mides tu web tú mismo. Si quieres saber qué frena exactamente tu web, hacemos un diagnóstico personalizado con los pasos para mejorarla. Y si quieres, la mejoramos contigo.',
  },
}

const marca: BlogPost = {
  slug: MARCA,
  related: [GOOGLE, WEB, TIENDA],
  title: 'Un logo no es una marca: por dónde empezar',
  summary:
    'Lo que la gente recuerda de tu negocio en seis piezas: colores, letras, fotos, tono, trato y piezas. Y una prueba que puedes hacer hoy.',
  cover: cover(
    MARCA,
    'Una tarjeta con un logo flota sola bajo un haz de luz en el espacio.',
  ),
  shareImage: shareImage(
    MARCA,
    'Una tarjeta con un logo flota sola bajo un haz de luz.',
  ),
  category: 'Guías',
  topic: 'Marca',
  tiktokKeyword: 'MARCA',
  publishedAt: LAUNCH,
  tiktokDate: '2027-01-25',
  offer: 'identidad-de-marca',
  pdfUrl: pdf(MARCA),
  body: `
## Lo que se ve

![Alrededor de la tarjeta giran una paleta de colores, una bolsa, una caja, un mensaje y una clienta.](/blog/img/${MARCA}-2.jpg)

La gente te reconoce antes de leer tu nombre.

1. **Colores.** Dos o tres, y siempre los mismos. En el local, el menú, las redes y el empaque.
2. **Letras.** Una o dos tipografías. Una para títulos y otra para textos.
3. **Fotos.** Luz natural, fondo limpio y el mismo estilo. Mejor pocas y buenas.

## Lo que se siente

![Una carta gastada de cebichería se convierte en una carta ordenada con una buena foto del plato.](/blog/img/${MARCA}-3.jpg)

El mismo producto se siente distinto según cómo lo entregas.

1. **Tono.** ¿Tú o usted? ¿Cercano o formal? Escríbelo en tres palabras y úsalo siempre.
2. **Trato.** Cómo saludas, cuánto tardas en responder, cómo resuelves un reclamo.
3. **Piezas.** Carta, tarjeta, perfil, empaque, letrero. Que todas parezcan del mismo negocio.

## Haz esta prueba hoy

![Piezas de una misma marca sobre una mesa: afiche, bolsa, caja, tarjetas, sobre y muestras de color.](/blog/img/${MARCA}-4.jpg)

- [ ] Pon juntas tus últimas 9 publicaciones. ¿Parecen del mismo negocio?
- [ ] Compara tu carta o catálogo con tu perfil. ¿Usan los mismos colores?
- [ ] Lee tus últimas respuestas a clientes. ¿Suenan igual?
- [ ] Pregunta a tres clientes con qué palabra te describen.

> Donde respondiste que no, ahí empieza tu marca. No hace falta cambiar el logo para arreglarlo.
`,
  closing: {
    heading: '¿Te contamos por dónde empezar?',
    text: 'Mándanos tu perfil o fotos de tus piezas y te decimos qué ordenar primero. Si quieres ir más allá, trabajamos contigo la identidad completa de tu marca.',
  },
}

const tienda: BlogPost = {
  slug: TIENDA,
  related: [GRATIS, SISTEMA, WEB],
  title: '¿WhatsApp o tienda en línea? Haz la prueba',
  summary:
    'Cinco preguntas para saber si tu negocio ya necesita una tienda en línea, o si todavía basta con WhatsApp Business bien usado.',
  cover: cover(
    TIENDA,
    'Dos celulares frente a frente: uno con un chat y otro con una tienda en línea, y un signo de pregunta entre ellos.',
  ),
  shareImage: shareImage(
    TIENDA,
    'Un celular con un chat y otro con una tienda en línea, con un signo de pregunta entre ellos.',
  ),
  category: 'Guías',
  topic: 'Tienda en línea',
  tiktokKeyword: 'TIENDA',
  publishedAt: LAUNCH,
  tiktokDate: '2027-01-27',
  offer: 'tienda-en-linea',
  pdfUrl: pdf(TIENDA),
  body: `
## WhatsApp va bien si…

![Una artesana responde con calma unos pocos mensajes en su tienda, con una taza de café.](/blog/img/${TIENDA}-2.jpg)

No todos los negocios necesitan una tienda en línea. Y está bien.

1. **Tienes pocos pedidos al día.** Y puedes atender cada uno con calma.
2. **Los atiendes tú.** Conoces a tus clientes y te gusta hablar con ellos.
3. **Tus productos cambian poco.** Precios y fotos no se mueven cada semana.

## La prueba: marca las que te pasan

![La artesana se agarra la cabeza ante una lluvia de mensajes mientras su laptop muestra carritos de compra.](/blog/img/${TIENDA}-3.jpg)

- [ ] Repites los mismos precios muchas veces al día.
- [ ] Se te pierde algún pedido entre tantos chats.
- [ ] Te escriben de noche para comprar y respondes al día siguiente.
- [ ] Pierdes ventas porque no puedes cobrar en el momento.
- [ ] Tu catálogo tiene más productos de los que caben en un chat.

> Si marcaste dos o más, ya te toca. Si marcaste una, ordena primero tu WhatsApp Business.

## Si aún no te toca: el paso intermedio

![Una clienta recibe feliz su pedido en la puerta de su casa.](/blog/img/${TIENDA}-4.jpg)

Antes de una tienda, saca todo lo que WhatsApp Business ya te da.

1. **Catálogo.** Sube tus productos con foto y precio, y comparte el enlace del catálogo.
2. **Respuestas rápidas.** Guarda los mensajes que repites y llámalos escribiendo /.
3. **Etiquetas.** Marca cada chat: nuevo pedido, pagado, entregado.
`,
  closing: {
    heading: '¿Te decimos si ya te toca?',
    text: 'Cuéntanos cuántos pedidos tienes al día y cómo cobras. Te respondemos con honestidad: si aún no necesitas una tienda, también te lo decimos.',
  },
}

const gratis: BlogPost = {
  slug: GRATIS,
  related: [TIENDA, GOOGLE, SISTEMA],
  title: '5 trucos gratis de WhatsApp Business',
  summary:
    'Respuestas rápidas, catálogo con enlace, perfil completo, mensajes de bienvenida y ausencia, y etiquetas para ordenar tus chats.',
  cover: cover(
    GRATIS,
    'Un celular con un chat de WhatsApp Business, engranajes y un robot que responde.',
  ),
  shareImage: shareImage(
    GRATIS,
    'Un celular con un chat, engranajes y un robot que responde.',
  ),
  category: 'Guías',
  topic: 'WhatsApp Business',
  tiktokKeyword: 'GRATIS',
  publishedAt: LAUNCH,
  tiktokDate: '2027-01-29',
  offer: 'automatizacion',
  pdfUrl: pdf(GRATIS),
  body: `
## Truco 1: respuestas rápidas

![Un dedo toca la tecla de barra en el teclado del celular y aparece un mensaje listo.](/blog/img/${GRATIS}-2.jpg)

Lo que escribes diez veces al día, escríbelo una sola vez.

1. **Créala.** Herramientas para empresas, Respuestas rápidas, Añadir. Escribe el mensaje y un atajo, por ejemplo precios.
2. **Úsala.** En cualquier chat escribe / y elige la respuesta. Puedes editarla antes de enviar.
3. **Hasta 50.** Guarda precios, horario, cómo llegar, medios de pago y tiempos de entrega.

## Truco 2: catálogo con enlace

![Una panadera muestra su catálogo en el celular y comparte el enlace con tres clientes.](/blog/img/${GRATIS}-3.jpg)

Tu vitrina dentro de WhatsApp.

1. **Arma tu catálogo.** En Herramientas para empresas, Catálogo. Sube foto, nombre y precio de cada producto.
2. **Comparte el enlace.** Desde el catálogo puedes compartir su enlace en tus redes o en tu perfil.
3. **Mantenlo al día.** Si un producto se acaba, ocúltalo. Evita la pregunta “¿hay?”.

## Trucos 3, 4 y 5

![Una artesana descansa con un café mientras un asistente responde por ella y su catálogo queda a la vista.](/blog/img/${GRATIS}-4.jpg)

Tres ajustes de cinco minutos.

1. **Perfil completo.** Horario, dirección y web. WhatsApp los usa como respuestas listas para enviar.
2. **Mensaje de bienvenida y de ausencia.** Saluda a quien te escribe por primera vez y avisa cuando estás fuera de horario.
3. **Etiquetas.** Ordena tus chats: nuevo pedido, por pagar, pagado, entregado.
`,
  closing: {
    heading: '¿Quieres ir un paso más allá?',
    text: 'Cuando WhatsApp ya no alcanza, te ayudamos a automatizar pedidos, respuestas y cobros. Cuéntanos cómo vendes hoy.',
  },
}

/** The entries of the blog, in the order the index lists them. */
export const BLOG_POSTS: readonly BlogPost[] = [
  sistema,
  google,
  web,
  marca,
  tienda,
  gratis,
]
