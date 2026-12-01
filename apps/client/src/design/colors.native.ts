import { Appearance, DynamicColorIOS, Platform, PlatformColor, type ColorValue } from 'react-native';
import { avatarTintPalettes, palettes, type ColorName } from './palette';

/**
 * Colors on iOS and Android: each token is a system color that resolves on
 * the device and switches with its appearance, so styles built once at import
 * stay right after the user changes it. iOS takes both values inline; Android
 * reads the `sn_*` resources the Expo config writes into `values` and
 * `values-night` (see `app.config.js`).
 *
 * They are opaque platform colors typed as strings so the shared components
 * can take them like any other color. Nothing may parse or concatenate them:
 * `mixColors` and `fadeColor` exist for that.
 */

const resource = (name: string) => `sn_${name.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`)}`;

function asStyleColor(color: ColorValue): string {
  // SAFETY: an opaque platform color goes only into style color props, which
  // take it as React Native does; nothing parses or concatenates these values.
  return color as string;
}

function adaptive(name: string, light: string, dark: string): string {
  return asStyleColor(Platform.OS === 'ios' ? DynamicColorIOS({ light, dark }) : PlatformColor(`@color/${resource(name)}`));
}

// SAFETY: `palettes.light` is a literal table whose keys are exactly `ColorName`.
const names = Object.keys(palettes.light) as ColorName[];

// SAFETY: the entries map every `ColorName`, and only those, to a color.
export const colors = Object.fromEntries(names.map((name) => [name, adaptive(name, palettes.light[name], palettes.dark[name])])) as { readonly [Name in ColorName]: string };

export const avatarTints = avatarTintPalettes.light.map((light, index) => adaptive(`avatar${index}`, light, avatarTintPalettes.dark[index]!));

/** The palette of the appearance the device has right now, for colors that must be computed. */
function current() {
  return palettes[Appearance.getColorScheme() === 'dark' ? 'dark' : 'light'];
}

function channels(hex: string): number[] {
  return [0, 1, 2].map((index) => parseInt(hex.slice(1 + index * 2, 3 + index * 2), 16));
}

/** One color part of the way from one token to another, in the current appearance. */
export function mixColors(from: ColorName, to: ColorName, part: number): string {
  const palette = current();
  const start = channels(palette[from]);
  const end = channels(palette[to]);

  return `rgb(${start.map((value, index) => Math.round(value + (end[index]! - value) * part)).join(', ')})`;
}

/** A token seen through, from clear (0) to solid (1), in the current appearance. */
export function fadeColor(name: ColorName, part: number): string {
  return `rgba(${channels(current()[name]).join(', ')}, ${Math.min(1, Math.max(0, part))})`;
}

/** Only the web needs a stylesheet; native colors adapt by themselves. */
export function colorStyleSheet(): string {
  return '';
}
