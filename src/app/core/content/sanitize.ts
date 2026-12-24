import DOMPurify from 'dompurify';

const STYLES = ['color', 'font-family', 'font-size', 'text-align'];
const purifier = DOMPurify(window);

purifier.addHook('uponSanitizeAttribute', (_node, data) => {
  if (data.attrName !== 'style') {
    return;
  }
  data.attrValue = data.attrValue
    .split(';')
    .map(rule => rule.trim())
    .filter(rule => {
      const [property, ...value] = rule.split(':');
      return STYLES.includes(property.trim().toLowerCase()) && !/url\(|expression|\\/i.test(value.join(':'));
    })
    .join('; ');
  data.keepAttr = !!data.attrValue;
});

export function sanitizeHtml(html: string): string {
  return purifier.sanitize(html, {
    ALLOWED_TAGS: ['p', 'br', 'strong', 'b', 'em', 'i', 'u', 's', 'span', 'ul', 'ol', 'li', 'a'],
    ALLOWED_ATTR: ['style', 'href', 'target', 'rel'],
  });
}
