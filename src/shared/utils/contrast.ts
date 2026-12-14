/**
 * Color & WCAG AA contrast utilities derived from active LayoutConfig colors.
 */

interface RgbColor {
  r: number;
  g: number;
  b: number;
}

export function parseHexColor(color: string): RgbColor | null {
  const cleaned = color.trim().replace('#', '');
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    const r = parseInt((cleaned[0] ?? '0') + (cleaned[0] ?? '0'), 16);
    const g = parseInt((cleaned[1] ?? '0') + (cleaned[1] ?? '0'), 16);
    const b = parseInt((cleaned[2] ?? '0') + (cleaned[2] ?? '0'), 16);
    return { r, g, b };
  }
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    const r = parseInt(cleaned.slice(0, 2), 16);
    const g = parseInt(cleaned.slice(2, 4), 16);
    const b = parseInt(cleaned.slice(4, 6), 16);
    return { r, g, b };
  }
  return null;
}

function toLinearChannel(channel: number): number {
  const c = channel / 255;
  return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

export function getRelativeLuminance(hex: string): number {
  const rgb = parseHexColor(hex);
  if (!rgb) return 0.5;
  return (
    0.2126 * toLinearChannel(rgb.r) +
    0.7152 * toLinearChannel(rgb.g) +
    0.0722 * toLinearChannel(rgb.b)
  );
}

export function getContrastRatio(fgHex: string, bgHex: string): number {
  const l1 = getRelativeLuminance(fgHex);
  const l2 = getRelativeLuminance(bgHex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Picks whichever candidate foreground color provides higher WCAG contrast on `bgHex`.
 */
export function pickReadableTextColor(
  bgHex: string,
  lightCandidate: string,
  darkCandidate: string
): string {
  const lightRatio = getContrastRatio(lightCandidate, bgHex);
  const darkRatio = getContrastRatio(darkCandidate, bgHex);
  return lightRatio >= darkRatio ? lightCandidate : darkCandidate;
}

export function hexWithAlpha(hex: string, alpha: number): string {
  const rgb = parseHexColor(hex);
  const clamped = Math.max(0, Math.min(1, alpha));
  if (!rgb) return `rgba(0, 0, 0, ${clamped})`;
  return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${clamped})`;
}

export function mixHexColors(hexA: string, hexB: string, weightB: number): string {
  const a = parseHexColor(hexA);
  const b = parseHexColor(hexB);
  if (!a || !b) return hexA;
  const w = Math.max(0, Math.min(1, weightB));
  const r = Math.round(a.r * (1 - w) + b.r * w);
  const g = Math.round(a.g * (1 - w) + b.g * w);
  const bl = Math.round(a.b * (1 - w) + b.b * w);
  const toHex = (n: number) => n.toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(bl)}`.toUpperCase();
}
