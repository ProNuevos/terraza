import { MenuItem, SiteContent } from './content.model';

function item(id: string, name: string, description: string, price: number, tag: string, tagColor: string, image: string): MenuItem {
  return { id, name, description: `<p>${description}</p>`, price, tag, tagColor, image, visible: true, special: false };
}

const accent = (text: string) => `<em><span style="color: var(--coral)">${text}</span></em>`;

export const DEFAULT_CONTENT: SiteContent = {
  schemaVersion: 1,
  business: {
    name: 'El Taita',
    subtitle: 'Cafetería / Restaurante',
    logo: '/images/taita.jpeg',
    whatsapp: '59896909509',
    phone: '+52 55 1234 5678',
    email: '',
    address: 'Av. de los Cerezos 42, Centro',
    hours: 'Martes – Jueves · 6 pm – 1 am\nViernes – Sábado · 6 pm – 3 am\nDomingo · 1 pm – 10 pm',
    currency: '$',
    seoTitle: 'El Taita | Cafetería y Restaurante',
    seoDescription: 'El Taita: cafetería, restaurante y cocina al fuego. Vení a compartir buenos momentos y reservá tu mesa por WhatsApp.',
  },
  theme: {
    primary: '#72F34A',
    accent: '#FF542E',
    highlight: '#FFC928',
    dark: '#10140F',
    background: '#F4F2E9',
    headingFont: 'Fraunces',
    bodyFont: 'Inter',
  },
  sections: { marquee: true, about: true, menu: true, gallery: true, reservations: true, footer: true },
  nav: { about: 'Nosotros', menu: 'Menú', gallery: 'Ambiente', contact: 'Contacto', reserve: 'Reservar' },
  hero: {
    kicker: '<p>Parrilla · Cafetería · Restaurante</p>',
    title: '<p>Donde la noche<br><em><span style="color: var(--mango)">sabe mejor</span></em></p>',
    description: '<p>Fuego, sabor y buenos momentos alrededor de la mesa. Vení a disfrutar una experiencia con identidad propia y reservá directo por WhatsApp.</p>',
    menuButton: 'Ver el menú',
    whatsappButton: 'Reservar por WhatsApp',
    caption: 'Una noche para disfrutar',
    background: '/images/taita.jpeg',
    featured: { image: '/images/restaurant.jpg', alt: 'Bar cálido con una amplia selección de bebidas' },
    cards: [
      { image: '/images/negroni.jpg', alt: '' },
      { image: '/images/tacos.jpg', alt: '' },
      { image: '/images/chocolate.jpg', alt: '' },
    ],
  },
  marquee: ['Coctelería de autor', 'Cocina de temporada', 'Música en vivo', 'Happy hour 2x1', 'Reservas por WhatsApp'],
  about: {
    kicker: '<p>Nuestra esencia</p>',
    title: `<p>Sabor a fuego,<br>${accent('alma Taita')}</p>`,
    text: '<p>Un lugar para encontrarse, compartir y disfrutar de una cocina con carácter. El fuego, los ingredientes y la calidez de nuestra gente hacen que cada visita tenga su propio sabor.</p>',
    images: [
      { image: '/images/restaurant.jpg', alt: 'Bar con iluminación cálida y una gran selección de bebidas' },
      { image: '/images/negroni.jpg', alt: 'Cóctel preparado con cítricos frescos' },
      { image: '/images/steak.jpg', alt: 'Plato a la parrilla servido para compartir' },
    ],
    stats: [
      { value: 14, label: 'Años de historia' },
      { value: 120, label: 'Destilados' },
      { value: 35, label: 'Platos y cocteles' },
    ],
  },
  menu: {
    kicker: '<p>Hecho para disfrutar</p>',
    title: `<p>La carta ${accent('Taita')}</p>`,
    specialTitle: 'Especialidad de la casa',
    specialOrder: [],
    categories: [
      {
        id: 'cocteles',
        name: 'Cocteles',
        visible: true,
        items: [
          item('cocteles-1', 'Negroni de la Casa', 'Gin, vermut rojo y bitter artesanal, servido en roca grande.', 180, 'Clásico', '#0E8388', '/images/negroni.jpg'),
          item('cocteles-2', 'Margarita de Mango & Tajín', 'Tequila reposado, mango natural, lima y escarchado de tajín.', 160, 'De temporada', '#FF5C39', '/images/margarita.jpg'),
          item('cocteles-3', 'Old Fashioned Ahumado', 'Bourbon, bitters de cacao y humo de roble al momento.', 210, 'Firma', '#FFB020', '/images/old-fashioned.jpg'),
          item('cocteles-4', 'Mezcalita de Frutos Rojos', 'Mezcal joven, mermelada de frutos rojos y toque de habanero.', 175, 'Picante', '#E63946', '/images/negroni.jpg'),
          item('cocteles-5', 'Espresso Martini', 'Vodka, licor de café y espresso doble cremoso.', 170, 'Post-cena', '#3D1D2E', '/images/margarita.jpg'),
          item('cocteles-6', 'Spritz de la Terraza', 'Aperitivo de la casa, prosecco y soda con romero quemado.', 150, 'Refrescante', '#0E8388', '/images/old-fashioned.jpg'),
        ],
      },
      {
        id: 'destilados',
        name: 'Destilados & Cervezas',
        visible: true,
        items: [
          item('destilados-1', 'Whisky Single Malt 12 años', '2 oz · servido solo o en las rocas.', 220, 'Escocia', '#3D1D2E', '/images/old-fashioned.jpg'),
          item('destilados-2', 'Mezcal Artesanal Joven', '2 oz · ensamble espadín-cuishe, acompañado de sal de gusano.', 190, 'Oaxaca', '#FF5C39', '/images/negroni.jpg'),
          item('destilados-3', 'Tequila Reposado', '2 oz · barrica de roble blanco, notas de vainilla.', 180, 'Jalisco', '#0E8388', '/images/margarita.jpg'),
          item('destilados-4', 'Ron Añejo 15 años', '2 oz · Caribe, madera dulce y especias.', 200, 'Premium', '#FFB020', '/images/old-fashioned.jpg'),
          item('destilados-5', 'Cerveza Artesanal de la Casa', 'Lager o IPA de cervecería local, 355 ml.', 95, 'Local', '#0E8388', '/images/beer.jpg'),
          item('destilados-6', 'Vino de la Semana', 'Copa 5 oz · selección rotativa de nuestra cava.', 140, 'Cava', '#7A3FA0', '/images/restaurant.jpg'),
        ],
      },
      {
        id: 'entrantes',
        name: 'Entrantes',
        visible: true,
        items: [
          item('entrantes-1', 'Tacos de Arrachera (3 pzas)', 'Tortilla de maíz, guacamole, cebolla curtida y salsa de la casa.', 165, 'Para compartir', '#FF5C39', '/images/tacos.jpg'),
          item('entrantes-2', 'Alitas BBQ & Miel Chipotle', '500 g, aderezo ranch casero.', 180, 'Favorito', '#FFB020', '/images/wings.jpg'),
          item('entrantes-3', 'Carpaccio de Salmón', 'Aceite de trufa, alcaparras, rúgula y parmesano.', 190, 'Fresco', '#0E8388', '/images/seafood.jpg'),
          item('entrantes-4', 'Nachos La Terraza', 'Totopos, queso fundido, frijoles, pico de gallo y crema.', 150, 'Para compartir', '#FF5C39', '/images/tacos.jpg'),
          item('entrantes-5', 'Croquetas de Jamón Ibérico', 'Con alioli de limón asado (6 piezas).', 145, 'Entrada', '#3D1D2E', '/images/wings.jpg'),
          item('entrantes-6', 'Queso Fundido con Chorizo', 'Queso manchego gratinado, chorizo español y tortillas.', 160, 'Clásico', '#0E8388', '/images/tacos.jpg'),
        ],
      },
      {
        id: 'principales',
        name: 'Platos principales',
        visible: true,
        items: [
          item('principales-1', 'Rib Eye 400 g', 'Corte madurado 28 días, mantequilla de hierbas y papas rústicas.', 480, 'A la parrilla', '#E63946', '/images/steak.jpg'),
          item('principales-2', 'Pulpo Anticuchero', 'Papa confitada, emulsión de ají amarillo y brotes.', 390, 'Del mar', '#0E8388', '/images/seafood.jpg'),
          item('principales-3', 'Risotto de Hongos', 'Arborio, tres hongos, parmesano y aceite de trufa.', 320, 'Vegetariano', '#3E9B4F', '/images/vegetariano.jpg'),
          item('principales-4', 'Burger La Terraza', '200 g de res, queso cheddar madurado, tocino y papas trufadas.', 290, 'Firma', '#FFB020', '/images/burger.jpg'),
          item('principales-5', 'Salmón a la Parrilla', 'Mantequilla de miso, espárragos y limón asado.', 360, 'Del mar', '#0E8388', '/images/seafood.jpg'),
          item('principales-6', 'Costillas BBQ (1 kg)', 'Cocción lenta 8 horas, salsa BBQ de la casa y elote.', 420, 'Para compartir', '#FF5C39', '/images/steak.jpg'),
        ],
      },
      {
        id: 'postres',
        name: 'Postres',
        visible: true,
        items: [
          item('postres-1', 'Volcán de Chocolate', 'Centro líquido, helado de vainilla y frutos rojos.', 130, 'Caliente', '#E63946', '/images/chocolate.jpg'),
          item('postres-2', 'Crème Brûlée de Café', 'Azúcar caramelizada y biscotti de almendra.', 120, 'Clásico', '#0E8388', '/images/cheesecake.jpg'),
          item('postres-3', 'Cheesecake de Maracuyá', 'Base de galleta, coulis de maracuyá natural.', 125, 'Ácido-dulce', '#FF5C39', '/images/cheesecake.jpg'),
          item('postres-4', 'Churros con Chocolate', 'Canela, azúcar y chocolate espeso caliente (6 piezas).', 110, 'Para compartir', '#FF5C39', '/images/chocolate.jpg'),
        ],
      },
    ],
  },
  gallery: {
    kicker: '<p>El ambiente</p>',
    title: `<p>Un lugar para ${accent('quedarse')}</p>`,
    images: [
      { image: '/images/restaurant.jpg', alt: 'Bar acogedor con luces cálidas' },
      { image: '/images/margarita.jpg', alt: 'Cóctel fresco preparado al momento' },
      { image: '/images/wings.jpg', alt: 'Botana de alitas para compartir' },
    ],
    spaces: [
      { id: 'terraza', title: '<p>Terraza exterior</p>', text: '<p>Aire libre, luz cálida y música en vivo los viernes.</p>', color: '#FF542E' },
      { id: 'salon', title: '<p>Salón privado</p>', text: '<p>Hasta 20 personas. Ideal celebraciones y eventos.</p>', color: '#37B82F' },
      { id: 'happy', title: '<p>Happy hour</p>', text: '<p>Martes a jueves, 6 a 8 pm. 2x1 en cocteles de la casa.</p>', color: '#D99E00' },
    ],
  },
  reservations: {
    kicker: '<p>Tu mesa te espera</p>',
    title: `<p>Reservá tu lugar ${accent('por WhatsApp')}</p>`,
    intro: '<p>Completa los datos y te abriremos WhatsApp con tu reserva lista para enviar. Respuesta en menos de 5 minutos.</p>',
    areas: ['Sin preferencia', 'Terraza exterior', 'Salón interior', 'Barra', 'Salón privado'],
    people: ['2', '3', '4', '5', '6', '8', '10', '+10 (evento)'],
    button: 'Enviar reserva por WhatsApp',
    note: 'Al enviar se abrirá WhatsApp con el mensaje de tu reserva listo.',
    messageTemplate: 'Hola, quisiera hacer una reserva en {negocio}.\n\nNombre: {nombre}\nFecha: {fecha}\nHora: {hora}\nPersonas: {personas}\nZona: {zona}\n{extras}\n\nQuedo pendiente de su confirmación. ¡Gracias!',
  },
  footer: {
    tagline: '<p>Fuego, sabor y buenos momentos alrededor de la mesa.</p>',
    hoursTitle: 'Horarios',
    contactTitle: 'Contacto',
    whatsappButton: 'Escríbenos por WhatsApp',
    legal: '© 2026 El Taita. Todos los derechos reservados.',
  },
};
