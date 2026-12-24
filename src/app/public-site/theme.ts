import { fontStack, SiteContent } from '../core/content/content.model';

export function themeVariables(content: SiteContent, heroUrl: string): Record<string, string> {
  const { primary, accent, highlight, dark, background, headingFont, bodyFont } = content.theme;
  return {
    '--teal': primary,
    '--teal-dark': `color-mix(in srgb, ${primary} 75%, #000)`,
    '--coral': accent,
    '--mango': highlight,
    '--plum': dark,
    '--cream': background,
    '--cream2': `color-mix(in srgb, ${background} 95%, ${dark})`,
    '--neon-glow': `color-mix(in srgb, ${primary} 32%, transparent)`,
    '--font-display': fontStack(headingFont),
    '--font-body': fontStack(bodyFont),
    '--hero-image': heroUrl ? `url("${heroUrl}")` : 'none',
  };
}
