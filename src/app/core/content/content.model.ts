export type Html = string;
export type ImageRef = string;

export const FONTS = [
  { id: 'Inter', fallback: 'system-ui, sans-serif' },
  { id: 'Montserrat', fallback: 'system-ui, sans-serif' },
  { id: 'Oswald', fallback: 'system-ui, sans-serif' },
  { id: 'Bebas Neue', fallback: 'Impact, sans-serif' },
  { id: 'Fraunces', fallback: 'Georgia, serif' },
  { id: 'Playfair Display', fallback: 'Georgia, serif' },
  { id: 'Lora', fallback: 'Georgia, serif' },
  { id: 'Caveat', fallback: 'cursive' },
] as const;

export function fontStack(id: string): string {
  const font = FONTS.find(f => f.id === id) ?? FONTS[0];
  return `'${font.id}', ${font.fallback}`;
}

export const BUILTIN_IMAGES: ImageRef[] = [
  'restaurant', 'steak', 'burger', 'seafood', 'tacos', 'wings', 'vegetariano',
  'negroni', 'margarita', 'old-fashioned', 'beer', 'chocolate', 'cheesecake',
].map(name => `/images/${name}.jpg`).concat('/images/taita.jpeg');

export interface Photo {
  image: ImageRef;
  alt: string;
}

export interface Stat {
  value: number;
  label: string;
}

export interface MenuItem {
  id: string;
  name: string;
  description: Html;
  price: number;
  tag: string;
  tagColor: string;
  image: ImageRef;
  visible: boolean;
}

export interface Category {
  id: string;
  name: string;
  visible: boolean;
  items: MenuItem[];
}

export interface SpaceCard {
  id: string;
  title: Html;
  text: Html;
  color: string;
}

export interface SiteContent {
  schemaVersion: 1;
  business: {
    name: string;
    subtitle: string;
    logo: ImageRef;
    whatsapp: string;
    phone: string;
    email: string;
    address: string;
    hours: string;
    currency: string;
    seoTitle: string;
    seoDescription: string;
  };
  theme: {
    primary: string;
    accent: string;
    highlight: string;
    dark: string;
    background: string;
    headingFont: string;
    bodyFont: string;
  };
  sections: {
    marquee: boolean;
    about: boolean;
    menu: boolean;
    gallery: boolean;
    reservations: boolean;
    footer: boolean;
  };
  nav: { about: string; menu: string; gallery: string; contact: string; reserve: string };
  hero: {
    kicker: Html;
    title: Html;
    description: Html;
    menuButton: string;
    whatsappButton: string;
    caption: string;
    background: ImageRef;
    featured: Photo;
    cards: Photo[];
  };
  marquee: string[];
  about: { kicker: Html; title: Html; text: Html; images: Photo[]; stats: Stat[] };
  menu: { kicker: Html; title: Html; categories: Category[] };
  gallery: { kicker: Html; title: Html; images: Photo[]; spaces: SpaceCard[] };
  reservations: {
    kicker: Html;
    title: Html;
    intro: Html;
    areas: string[];
    people: string[];
    button: string;
    note: string;
    messageTemplate: string;
  };
  footer: {
    tagline: Html;
    hoursTitle: string;
    contactTitle: string;
    whatsappButton: string;
    legal: string;
  };
}

export function newId(): string {
  // randomUUID no existe en contextos no seguros, como abrir la web por http desde un teléfono en la red local.
  return Array.from(globalThis.crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, '0')).join('');
}
