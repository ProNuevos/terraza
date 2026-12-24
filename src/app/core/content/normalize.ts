import { SiteContent } from './content.model';
import { DEFAULT_CONTENT } from './default-content';
import { sanitizeHtml } from './sanitize';

const HEX = /^#[0-9a-f]{6}$/i;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function merge(value: unknown, template: unknown, inList = false): unknown {
  if (Array.isArray(template)) {
    if (!Array.isArray(value)) {
      return inList ? [] : structuredClone(template);
    }
    // An empty template is a list of ids (menu.specialOrder): there is no entry shape to merge against.
    if (!template.length) {
      return value.filter(entry => typeof entry === 'string');
    }
    return value.map(entry => merge(entry, template[0], true));
  }
  if (isRecord(template)) {
    const source = isRecord(value) ? value : {};
    // A missing boolean in a list means true (visible), but a dish is only a specialty when it says so.
    return Object.fromEntries(Object.entries(template).map(([key, child]) =>
      [key, key === 'special' ? source[key] === true : merge(source[key], child, inList)]));
  }
  if (typeof value === typeof template) {
    return value;
  }
  if (!inList) {
    return template;
  }
  return typeof template === 'string' ? '' : typeof template === 'number' ? 0 : true;
}

function clean(value: unknown, key = ''): unknown {
  if (Array.isArray(value)) {
    return value.map(entry => clean(entry, key));
  }
  if (isRecord(value)) {
    return Object.fromEntries(Object.entries(value).map(([name, child]) => [name, clean(child, name)]));
  }
  return typeof value === 'string' && value.includes('<') ? sanitizeHtml(value) : value;
}

const LOCAL_IMAGE = /^(media:[\w-]+|\/images\/[\w.-]+)?$/;

function fixImages(content: SiteContent): SiteContent {
  const local = (ref: string) => LOCAL_IMAGE.test(ref) ? ref : '';
  content.business.logo = local(content.business.logo);
  content.hero.background = local(content.hero.background);
  const holders = [
    content.hero.featured, ...content.hero.cards, ...content.about.images, ...content.gallery.images,
    ...content.menu.categories.flatMap(category => category.items),
  ];
  holders.forEach(holder => holder.image = local(holder.image));
  return content;
}

function fixColors(content: SiteContent): SiteContent {
  const theme = content.theme;
  for (const key of ['primary', 'accent', 'highlight', 'dark', 'background'] as const) {
    if (!HEX.test(theme[key])) {
      theme[key] = DEFAULT_CONTENT.theme[key];
    }
  }
  const colored = [
    ...content.gallery.spaces,
    ...content.menu.categories.flatMap(c => c.items.map(item => ({ get color() { return item.tagColor; }, set color(v) { item.tagColor = v; } }))),
  ];
  colored.filter(entry => !HEX.test(entry.color)).forEach(entry => entry.color = DEFAULT_CONTENT.theme.accent);
  return content;
}

export function normalizeContent(raw: unknown): SiteContent | null {
  if (!isRecord(raw) || raw['schemaVersion'] !== 1) {
    return null;
  }
  return fixImages(fixColors(clean(merge(raw, DEFAULT_CONTENT)) as SiteContent));
}
