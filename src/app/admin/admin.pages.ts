import { IconName } from './shared/icon';

interface AdminPage {
  path: string & IconName;
  title: string;
  group: 'Contenido' | 'Ajustes';
  intro: string;
}

export const ADMIN_PAGES: AdminPage[] = [
  { path: 'portada', title: 'Portada', group: 'Contenido', intro: 'Lo primero que ve quien entra a la web, y la cinta de frases.' },
  { path: 'nosotros', title: 'Nosotros', group: 'Contenido', intro: 'La historia del local, sus fotos y cifras.' },
  { path: 'carta', title: 'Carta', group: 'Contenido', intro: 'Categorías y productos. Ocultá lo que no haya hoy sin borrarlo.' },
  { path: 'ambiente', title: 'Ambiente', group: 'Contenido', intro: 'Galería de fotos, espacios y promociones.' },
  { path: 'reservas', title: 'Reservas', group: 'Contenido', intro: 'El formulario y el mensaje que llega por WhatsApp.' },
  { path: 'negocio', title: 'Negocio', group: 'Ajustes', intro: 'Datos del local, contacto, pie de página y cómo aparece en buscadores.' },
  { path: 'apariencia', title: 'Apariencia', group: 'Ajustes', intro: 'Colores y tipos de letra de toda la web.' },
  { path: 'secciones', title: 'Secciones', group: 'Ajustes', intro: 'Elegí qué bloques se muestran y los nombres del menú superior.' },
  { path: 'fotos', title: 'Fotos', group: 'Ajustes', intro: 'Las fotos que subiste a este navegador.' },
  { path: 'respaldo', title: 'Respaldo', group: 'Ajustes', intro: 'Guardá una copia: si se borran los datos del navegador, se pierde todo.' },
];

export const ADMIN_GROUPS = (['Contenido', 'Ajustes'] as const)
  .map(name => ({ name, pages: ADMIN_PAGES.filter(page => page.group === name) }));
