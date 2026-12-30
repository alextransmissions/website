// Todos los textos del sitio, en español e inglés.
// Para cambiar un texto, edítelo aquí y se actualiza en la página correspondiente.

export type Lang = 'es' | 'en';

export const PHONE = '832-215-2762';
export const TEL = 'tel:+18322152762';
export const ADDRESS = '330 W Canino Rd #425';
export const CITY = 'Houston, TX';
export const MAPS_DIRECTIONS = 'https://www.google.com/maps/dir/?api=1&destination=330+W+Canino+Rd+%23425,+Houston,+TX';
export const MAPS_EMBED = 'https://www.google.com/maps?q=330+W+Canino+Rd+%23425,+Houston,+TX&output=embed';
export const GOOGLE_REVIEWS = 'https://www.google.com/maps/search/?api=1&query=Alex+Transmissions+330+W+Canino+Rd+Houston+TX';

/* ------------------------------------------------------------------
   Reseñas reales de Google (capturas enviadas por el cliente).
   `text` es el original tal como lo escribió el cliente.
   `es` / `en` es la traducción que se muestra en la otra versión.
   No editar el original: cambiar reseñas reales es engañoso.
------------------------------------------------------------------- */
export type Review = { name: string; lang: Lang; text: string; es?: string; en?: string; car?: string; featured?: boolean; wide?: boolean };

// El orden de abajo está pensado para que la cuadrícula de 3 columnas quede pareja:
// `wide` ocupa 2 columnas (para la reseña más larga) y `featured` la pinta de amarillo.

export const REVIEWS: Review[] = [
  {
    name: 'Jordy Reyes Estrada',
    lang: 'es',
    text: 'La verdad muy buen taller, tenía rato batallando con la transmisión de mi troka y me ayudaron con el problema. Quedó al tiro y hasta ahorita todo muy bien. Gracias por el buen servicio, mi gente, sí los recomiendo',
    en: "Honestly a really good shop. I'd been struggling with my truck's transmission for a while and they helped me with the problem. It came out perfect and so far everything's great. Thanks for the good service, my people, I definitely recommend them.",
    wide: true,
  },
  {
    name: 'Christian Ruiz',
    lang: 'es',
    text: 'Mi troka me la dejo como nueva, gracias primazo!',
    en: 'He left my truck like new, thanks primazo!',
    featured: true,
  },
  {
    name: 'Ana Franco',
    lang: 'es',
    text: 'Excelente servicio, a mí me explicaron muy bien lo que le pasaba a mi carrito y no me cobraron mucho.',
    en: "Excellent service. They explained really well what was wrong with my car and they didn't charge me much.",
  },
  {
    name: 'Ramon',
    lang: 'es',
    car: 'Chevy Cruze',
    text: 'Lleve hace unos meses mi Chevy Cruze con Alex,exelente servicio y buena comunicación en todo momento me tuvo al tanto a cualquier pregunta,los trabajadores muy amables lo recomiendo',
    en: 'A few months ago I took my Chevy Cruze to Alex. Excellent service and good communication the whole time, he kept me in the loop on every question. The workers are very friendly, I recommend him.',
    featured: true,
  },
  {
    name: 'Jocelyn López',
    lang: 'es',
    text: 'Muy amables, lo dejaron al 100, es una muy buena opción si quieren calidad!',
    en: 'Very friendly, they left it at 100%. A really good option if you want quality!',
  },
  {
    name: 'Joseph Garcia',
    lang: 'es',
    text: 'Muy buen taller,recomiendo hablen con Alex el te explica muy bien el trabajo, y el precio me parecio bueno',
    en: 'Really good shop. I recommend talking to Alex, he explains the work really well, and the price seemed fair to me.',
  },
  {
    name: 'Jessica Briones',
    lang: 'en',
    text: 'Really good costumer service, they fix my car quickly 🙏🏾',
    es: 'Muy buen servicio al cliente, me arreglaron el carro rápido 🙏🏾',
  },
  {
    name: 'Daniel Vargas',
    lang: 'es',
    text: 'son rápidos y muy buenos para aser su trabajo',
    en: "They're fast and really good at what they do.",
  },
];

/* ------------------------------------------------------------------ */

type Cta = { label: string; href: string; style: 'yellow' | 'ghost' };
type Slide = {
  side: 'left' | 'right';
  kicker: string;
  big: string;
  bigStyle: 'yellow' | 'white';
  tag: string;
  tagStyle: 'yellow' | 'white';
  lead: string;
  ctas: Cta[];
};

export const content = {
  es: {
    htmlLang: 'es',
    ogLocale: 'es_US',
    path: '/',
    alt: { path: '/en/', short: 'EN', label: 'English version' },
    meta: {
      title: 'Alex Transmissions | Transmisiones en Houston, TX · Diagnóstico gratis',
      description: '¿Su troka ya no responde como antes? Alex Transmissions en Houston: reparación y cambio de transmisiones, diagnóstico gratis y plan a pagos. Llame al 832-215-2762.',
      ogTitle: 'Alex Transmissions · Transmisiones en Houston',
      ogDescription: 'Diagnóstico gratis y plan a pagos. ¡Cáigale! 832-215-2762',
    },
    skip: 'Saltar al contenido',
    intro: {
      gear: 'Marcha', unit: 'MPH', skip: 'Saltar',
      steps: ['Arrancando…', 'Metiendo segunda…', 'Tercera…', 'Cuarta, agárrese…', 'Quinta, primo…'],
      go: '¡Vámonos!',
    },
    nav: { home: 'Alex Transmissions, inicio', main: 'Principal', symptoms: '¿Qué trae?', services: 'Servicios', pay: 'Plan a pagos', reviews: 'Clientes', shop: 'El taller' },
    hero: {
      canvas: 'Modelo 3D de una transmisión automática en corte',
      loading: 'Armando la transmisión…',
      loadError: 'No se pudo cargar el modelo',
      scroll: 'Échele scroll ↓',
      slides: [
        { side: 'left', kicker: '¡QUÉ PASÓ, PRIMO! 🚗💨', big: 'Transmisiones', bigStyle: 'yellow', tag: 'en Houston', tagStyle: 'white',
          lead: '¿Su troka ya no responde como antes? ¡No espere a que lo deje tirado! Cáigale a Alex y déjenos revisar qué trae. 🔧',
          ctas: [{ label: 'Llámele a Alex', href: TEL, style: 'yellow' }, { label: '¿Dónde estamos?', href: '#taller', style: 'ghost' }] },
        { side: 'right', kicker: 'Antes de gastarle, sépalo', big: 'Diagnóstico', bigStyle: 'white', tag: 'Gratis', tagStyle: 'yellow',
          lead: 'Tráigala y le decimos derecho qué trae y cuánto sale. Sin compromiso y sin cuentos.', ctas: [] },
        { side: 'left', kicker: '¿No trae todo el billete? ¡No se apure!', big: 'Plan a', bigStyle: 'yellow', tag: 'pagos', tagStyle: 'white',
          lead: 'Le arreglamos la troka y usted la va pagando en partes. Pregúntenos cuando llame.',
          ctas: [{ label: 'Pregunte por el plan', href: TEL, style: 'yellow' }] },
      ] as Slide[],
    },
    brands: { label: 'Marcas: Toyota, RAM, Nissan, Chevrolet', extra: '¡Pregunte por su marca!' },
    symptoms: {
      kicker: 'Chéquele bien', title: '¿Su troka anda', hl: 'así?',
      items: [
        ['Patina', 'Le pisa y sube el motor, pero la troka no avanza.'],
        ['Se jalonea', 'Da tirones o golpes feos al cambiar de velocidad.'],
        ['No entra el cambio', 'Tarda en meter Drive o Reversa, o de plano no entra.'],
        ['Check engine', 'Se le prendió la lucecita y no sabe ni por qué.'],
        ['Ruidos raros', 'Zumbidos, chillidos o golpeteos que antes no hacía.'],
        ['Gotea aceite rojo', 'Manchas rojas debajo de la troka. Eso no es buena señal.'],
      ],
      callout: 'Si le pasa <strong>aunque sea una</strong>, no le busque más.',
      cta: 'Llame antes de que lo deje tirado',
    },
    services: {
      kicker: 'Lo que hacemos', title: 'Aquí le', hl: 'entramos', after: 'a todo', badge: 'Gratis',
      items: [
        ['Diagnóstico', 'Le revisamos la transmisión y le decimos derecho qué trae. Sin compromiso.'],
        ['Reparación', 'Si se puede arreglar, se arregla. No le vendemos lo que no necesita.'],
        ['Reconstrucción', 'La abrimos, le cambiamos lo gastado y queda jalando al cien.'],
        ['Cambio de transmisión', 'Cuando ya no tiene remedio, se la cambiamos y sale rodando.'],
        ['Servicio de aceite', "Cambio de aceite y filtro de transmisión pa' que le dure más."],
      ],
    },
    pay: {
      kicker: '¿El bolsillo anda flojo?', title: ['Plan', 'a pagos'],
      body: [
        'Una transmisión no avisa cuándo se va a descomponer, y el billete no siempre está listo. Por eso Alex le ofrece <strong>financiamiento</strong>: le arreglamos la troka hoy y usted la va pagando en partes.',
        'Échenos un grito y le explicamos las opciones, sin rodeos.',
      ],
    },
    steps: {
      kicker: 'Bien fácil', title: 'Así le', hl: 'hacemos',
      items: [
        ['Échenos un grito', `Llame al <a href="${TEL}">${PHONE}</a> y cuéntenos qué le hace.`],
        ['Cáigale al taller', `${ADDRESS}, aquí en Houston.`],
        ['Diagnóstico gratis', 'Le decimos qué trae y cuánto sale, sin sorpresas.'],
        ['¡A rodar!', 'Se lleva su troka jalando como debe ser.'],
      ],
    },
    reviews: {
      kicker: 'Lo que dice la raza', title: 'Clientes', hl: 'contentos',
      source: 'Reseña de Google', translated: 'Traducida del inglés', stars: '5 de 5 estrellas',
      cta: 'Ver todas en Google',
    },
    shop: {
      title: 'Aquí', hl: 'andamos', phoneNote: "Llame pa' confirmar horario",
      call: 'Llamar ahorita', directions: 'Cómo llegar', mapTitle: `Mapa: Alex Transmissions, ${ADDRESS}, ${CITY}`,
    },
    final: { kicker: '¡No espere a que lo deje tirado!', note: 'Llame, pregunte y cáigale. Aquí lo atendemos como familia.', aria: `Llamar al ${PHONE}` },
    callbar: `¡Llámele a Alex! · ${PHONE}`,
  },

  en: {
    htmlLang: 'en',
    ogLocale: 'en_US',
    path: '/en/',
    alt: { path: '/', short: 'ES', label: 'Versión en español' },
    meta: {
      title: 'Alex Transmissions | Transmission Repair in Houston, TX · Free Diagnosis',
      description: "Truck not shifting like it used to? Alex Transmissions in Houston: transmission repair and replacement, free diagnosis and payment plans. Call 832-215-2762.",
      ogTitle: 'Alex Transmissions · Transmission Repair in Houston',
      ogDescription: 'Free diagnosis and payment plans. Swing by! 832-215-2762',
    },
    skip: 'Skip to content',
    intro: {
      gear: 'Gear', unit: 'MPH', skip: 'Skip',
      steps: ['Starting up…', 'Shifting into second…', 'Third…', 'Fourth, hold on…', 'Fifth gear, primo…'],
      go: "Let's roll!",
    },
    nav: { home: 'Alex Transmissions, home', main: 'Main', symptoms: "What's wrong?", services: 'Services', pay: 'Payment plans', reviews: 'Reviews', shop: 'The shop' },
    hero: {
      canvas: '3D cutaway model of an automatic transmission',
      loading: 'Putting the transmission together…',
      loadError: "Couldn't load the model",
      scroll: 'Scroll down ↓',
      slides: [
        { side: 'left', kicker: "WHAT'S UP, PRIMO! 🚗💨", big: 'Transmissions', bigStyle: 'yellow', tag: 'in Houston', tagStyle: 'white',
          lead: "Truck not responding like it used to? Don't wait for it to leave you stranded! Swing by Alex Transmissions and let us take a look. 🔧",
          ctas: [{ label: 'Call Alex', href: TEL, style: 'yellow' }, { label: 'Where are we?', href: '#taller', style: 'ghost' }] },
        { side: 'right', kicker: 'Know before you spend', big: 'Free', bigStyle: 'white', tag: 'Diagnosis', tagStyle: 'yellow',
          lead: "Bring it in and we'll tell you straight what's wrong and what it costs. No strings, no stories.", ctas: [] },
        { side: 'left', kicker: "Short on cash? Don't sweat it!", big: 'Payment', bigStyle: 'yellow', tag: 'plans', tagStyle: 'white',
          lead: 'We fix your truck and you pay it off in parts. Just ask when you call.',
          ctas: [{ label: 'Ask about the plan', href: TEL, style: 'yellow' }] },
      ] as Slide[],
    },
    brands: { label: 'Brands: Toyota, RAM, Nissan, Chevrolet', extra: 'Ask about your make!' },
    symptoms: {
      kicker: 'Check it out', title: 'Is your truck', hl: 'doing this?',
      items: [
        ['Slipping', 'You hit the gas, the engine revs, but the truck barely moves.'],
        ['Jerking', 'Hard jolts or clunks when it shifts gears.'],
        ["Won't shift", "Slow to go into Drive or Reverse, or it won't go in at all."],
        ['Check engine', "The little light came on and you've got no idea why."],
        ['Weird noises', "Whining, humming or clunking it didn't do before."],
        ['Leaking red fluid', "Red spots under the truck. That's never a good sign."],
      ],
      callout: "If it's doing <strong>even one</strong>, look no further.",
      cta: 'Call before it leaves you stranded',
    },
    services: {
      kicker: 'What we do', title: 'We', hl: 'handle', after: 'it all', badge: 'Free',
      items: [
        ['Diagnosis', "We check your transmission and tell you straight what's wrong. No strings attached."],
        ['Repair', "If it can be fixed, we fix it. We won't sell you what you don't need."],
        ['Rebuild', 'We open it up, replace the worn parts and get it running like new.'],
        ['Replacement', "When there's no saving it, we swap it out and you're back on the road."],
        ['Fluid service', 'Transmission fluid and filter change so it lasts longer.'],
      ],
    },
    pay: {
      kicker: 'Wallet feeling light?', title: ['Payment', 'plans'],
      body: [
        "A transmission never warns you before it goes out, and the cash isn't always ready. That's why Alex offers <strong>financing</strong>: we fix your truck today and you pay it off in parts.",
        "Give us a call and we'll walk you through the options, no runaround.",
      ],
    },
    steps: {
      kicker: 'Super easy', title: "Here's how it", hl: 'works',
      items: [
        ['Give us a call', `Call <a href="${TEL}">${PHONE}</a> and tell us what it's doing.`],
        ['Swing by the shop', `${ADDRESS}, right here in Houston.`],
        ['Free diagnosis', "We tell you what's wrong and what it costs. No surprises."],
        ['Hit the road!', 'Drive off with your truck running the way it should.'],
      ],
    },
    reviews: {
      kicker: 'What folks are saying', title: 'Happy', hl: 'customers',
      source: 'Google review', translated: 'Translated from Spanish', stars: '5 out of 5 stars',
      cta: 'See all on Google',
    },
    shop: {
      title: 'Come', hl: 'see us', phoneNote: 'Call to confirm hours',
      call: 'Call now', directions: 'Get directions', mapTitle: `Map: Alex Transmissions, ${ADDRESS}, ${CITY}`,
    },
    final: { kicker: "Don't wait for it to leave you stranded!", note: "Call, ask, swing by. Here we treat you like family.", aria: `Call ${PHONE}` },
    callbar: `Call Alex! · ${PHONE}`,
  },
};
