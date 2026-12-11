/**
 * color.ts — Utilitaires couleur et contraste WCAG.
 * Utilisés par l'audit d'accessibilité et le thème global.
 */

export interface RgbColor {
  r: number;
  g: number;
  b: number;
  a: number;
}

const HEX_RE = /^#?([0-9a-f]{3,8})$/i;
const RGB_RE = /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)$/i;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** Convertit une couleur CSS simple (#rgb, #rrggbb, rgb/rgba) en composantes RGB. */
export function parseColor(input: string | null | undefined): RgbColor | null {
  if (!input) return null;
  const value = input.trim();

  const rgbMatch = value.match(RGB_RE);
  if (rgbMatch) {
    return {
      r: clamp(Number(rgbMatch[1]), 0, 255),
      g: clamp(Number(rgbMatch[2]), 0, 255),
      b: clamp(Number(rgbMatch[3]), 0, 255),
      a: rgbMatch[4] === undefined ? 1 : clamp(Number(rgbMatch[4]), 0, 1),
    };
  }

  const hexMatch = value.match(HEX_RE);
  if (!hexMatch) return null;

  let hex = hexMatch[1];
  if (hex.length === 3 || hex.length === 4) {
    hex = hex
      .split('')
      .map((char) => char + char)
      .join('');
  }
  if (hex.length !== 6 && hex.length !== 8) return null;

  return {
    r: parseInt(hex.slice(0, 2), 16),
    g: parseInt(hex.slice(2, 4), 16),
    b: parseInt(hex.slice(4, 6), 16),
    a: hex.length === 8 ? parseInt(hex.slice(6, 8), 16) / 255 : 1,
  };
}

/** Convertit des composantes RGB en hexadécimal (#rrggbb). */
export function rgbToHex({ r, g, b }: RgbColor): string {
  const toHex = (n: number) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

/** Luminance relative WCAG 2.1. */
export function relativeLuminance(color: RgbColor): number {
  const channel = (value: number) => {
    const s = value / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * channel(color.r) + 0.7152 * channel(color.g) + 0.0722 * channel(color.b);
}

/** Ratio de contraste WCAG entre deux couleurs (1 à 21). */
export function contrastRatio(
  foreground: RgbColor | string,
  background: RgbColor | string,
): number {
  const fg = typeof foreground === 'string' ? parseColor(foreground) : foreground;
  const bg = typeof background === 'string' ? parseColor(background) : background;
  if (!fg || !bg) return 1;
  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(bg);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export type WcagLevel = 'AAA' | 'AA' | 'AA-large' | 'fail';

/** Niveau WCAG atteint pour un ratio, avec une taille de texte donnée. */
export function wcagLevel(ratio: number, isLargeText = false): WcagLevel {
  if (ratio >= 7) return 'AAA';
  if (ratio >= 4.5) return 'AA';
  if (isLargeText && ratio >= 3) return 'AA-large';
  return 'fail';
}

export function formatContrast(ratio: number): string {
  return `${Math.round(ratio * 100) / 100}:1`;
}

/** Détermine si une couleur est claire (utile pour choisir un texte lisible). */
export function isLightColor(color: string | RgbColor): boolean {
  const rgb = typeof color === 'string' ? parseColor(color) : color;
  if (!rgb) return true;
  return relativeLuminance(rgb) > 0.179;
}

/** Choisit un texte sombre ou clair lisible sur un fond donné. */
export function readableTextColor(background: string, dark = '#0f172a', light = '#ffffff'): string {
  return isLightColor(background) ? dark : light;
}

/** Mélange deux couleurs (0 = première, 1 = seconde). */
export function mixColors(first: string, second: string, weight = 0.5): string {
  const a = parseColor(first);
  const b = parseColor(second);
  if (!a || !b) return first;
  const w = clamp(weight, 0, 1);
  return rgbToHex({
    r: a.r + (b.r - a.r) * w,
    g: a.g + (b.g - a.g) * w,
    b: a.b + (b.b - a.b) * w,
    a: 1,
  });
}

/** Ajoute de la transparence à une couleur hexadécimale. */
export function withAlpha(color: string, alpha: number): string {
  const rgb = parseColor(color);
  if (!rgb) return color;
  const a = clamp(alpha, 0, 1);
  return `rgba(${Math.round(rgb.r)}, ${Math.round(rgb.g)}, ${Math.round(rgb.b)}, ${Math.round(a * 100) / 100})`;
}

/**
 * Suggère une couleur accessible proche de la couleur source, avec au moins
 * le ratio requis face au fond fourni.
 */
export function ensureAccessibleColor(
  color: string,
  background: string,
  minimumRatio = 4.5,
): string {
  const rgb = parseColor(color);
  const bg = parseColor(background);
  if (!rgb || !bg) return color;

  if (contrastRatio(rgb, bg) >= minimumRatio) return rgbToHex(rgb);

  const darkerIsBetter = !isLightColor(background);
  const target = darkerIsBetter ? { r: 255, g: 255, b: 255, a: 1 } : { r: 0, g: 0, b: 0, a: 1 };
  let best = rgbToHex(rgb);

  for (let step = 1; step <= 20; step += 1) {
    const candidate = mixColors(rgbToHex(rgb), rgbToHex(target), step / 20);
    if (contrastRatio(candidate, bg) >= minimumRatio) {
      best = candidate;
      break;
    }
  }

  return best;
}
