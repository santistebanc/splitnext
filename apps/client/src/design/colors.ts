import { avatarTintPalettes, palettes, type ColorName } from './palette';

/**
 * Colors on the web: each token is a CSS variable, set for light on `:root`
 * and for dark under `prefers-color-scheme`, so a server-rendered page paints
 * in the right appearance before any script runs and follows the system
 * when it changes, without re-rendering anything.
 *
 * React Native Web passes any color starting with `var(` straight through.
 */

const variable = (name: string) => `--sn-${name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}`;

// SAFETY: `palettes.light` is a literal table whose keys are exactly `ColorName`.
const names = Object.keys(palettes.light) as ColorName[];

// SAFETY: the entries map every `ColorName`, and only those, to a string.
export const colors = Object.fromEntries(names.map((name) => [name, `var(${variable(name)})`])) as { readonly [Name in ColorName]: string };

/** Avatar fills, one per member in order; see `avatarTintPalettes`. */
export const avatarTints = avatarTintPalettes.light.map((_, index) => `var(${variable(`avatar${index}`)})`);

/**
 * One color part of the way from one token to another. A value that does not
 * start with `var(` would be dropped by React Native Web, so the mix sits in
 * the fallback of a variable that is never set.
 */
export function mixColors(from: ColorName, to: ColorName, part: number): string {
  const percent = Math.round(Math.min(1, Math.max(0, part)) * 1000) / 10;

  return `var(--sn-unset, color-mix(in srgb, var(${variable(from)}), var(${variable(to)}) ${percent}%))`;
}

/** A token seen through, from clear (0) to solid (1), so nothing behind it is covered. */
export function fadeColor(name: ColorName, part: number): string {
  const percent = Math.round(Math.min(1, Math.max(0, part)) * 1000) / 10;

  return `var(--sn-unset, color-mix(in srgb, var(${variable(name)}) ${percent}%, transparent))`;
}

function declarations(appearance: 'light' | 'dark'): string {
  const palette = palettes[appearance];
  const tints = avatarTintPalettes[appearance];

  return [
    ...names.map((name) => `${variable(name)}:${palette[name]}`),
    ...tints.map((tint, index) => `${variable(`avatar${index}`)}:${tint}`),
  ].join(';');
}

/** The stylesheet that defines every color variable, for a document's head. */
export function colorStyleSheet(): string {
  return `:root{color-scheme:light dark;${declarations('light')}}@media (prefers-color-scheme: dark){:root{${declarations('dark')}}}`;
}
