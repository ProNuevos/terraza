import { sanitizeHtml } from './sanitize';

describe('sanitizeHtml', () => {
  it('removes scripts, handlers and javascript links', () => {
    const out = sanitizeHtml('<p onclick="x()">a<script>x()</script><img src=x onerror=x()><a href="javascript:x()">b</a></p>');
    expect(out).not.toMatch(/script|onerror|onclick|javascript|<img/i);
    expect(out).toContain('a');
  });

  it('keeps allowed text styles and drops the rest', () => {
    const out = sanitizeHtml('<p style="text-align: center"><span style="color: var(--coral); font-family: Lora; font-size: 24px; position: fixed; background: url(x)">a</span></p>');
    expect(out).toContain('text-align: center');
    expect(out).toContain('color: var(--coral)');
    expect(out).toContain('font-size: 24px');
    expect(out).not.toMatch(/position|url/);
  });
});
