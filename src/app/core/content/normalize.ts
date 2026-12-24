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
    return value.map(entry => merge(entry, template[0], true));
  }
  if (isRecord(template)) {
    const source = isRecord(value) ? value : {};
    return Object.fromEntries(Object.entries(template).map(([key, child]) => [key, merge(source[key], child, inList)]));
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
  return fixColors(clean(merge(raw, DEFAULT_CONTENT)) as SiteContent);
}
