/**
 * The raw values behind Splitnext's colors, one set per appearance. Light is
 * near-black ink on warm paper; dark turns it over, warm paper-white ink on a
 * warm near-black page, so the same roles read the same way in both.
 *
 * Screens never read these. They take `colors` from `tokens.ts`, whose values
 * follow the device's appearance on every platform. This file imports nothing,
 * so build scripts and the Expo config can read it in plain Node.
 */

/** Every color the app paints, named for its role. */
export const palettes = {
  light: {
    /** The page, everything on it, and text on ink: nothing sits on a card. */
    background: '#f6f5f1',
    /** Text, icons, strong rules, and the main action's solid block. */
    ink: '#141413',
    /** Secondary text, labels, and quiet actions. */
    muted: '#5c5b56',
    /** Placeholders, unchecked controls, resting underlines, idle actions' text, and a left group. */
    faint: '#8b8a83',
    /** Hairlines between rows, and an action that cannot be pressed yet. */
    rule: '#dddbd3',
    /** A quiet fill: your own row, a pressed row, a bar's empty track, a neutral notice, the offline strip. */
    tint: '#ebe9e2',
    /** Text of money someone gets back, and of everyone being square. */
    owed: '#00683d',
    /** Text of money someone owes, failures, and destructive actions. */
    danger: '#9c3a11',
    /** Behind a failure. */
    dangerSurface: '#f6e4dc',
    /** Fills that mean good: money back in a bar, someone online, an action on ink. */
    positive: '#3db07c',
    /** Fills that ask for attention: money owed in a bar, counts, new and review marks. */
    alert: '#d4663f',
    /** What dims the page behind anything above it: a dialog or a drawer. */
    scrim: 'rgba(20, 20, 19, 0.36)',
  },
  dark: {
    background: '#151513',
    ink: '#f1efe8',
    muted: '#aeaca4',
    faint: '#868479',
    rule: '#2e2d29',
    tint: '#23221f',
    owed: '#5ccf95',
    danger: '#f2906a',
    dangerSurface: '#3a2219',
    positive: '#3db07c',
    alert: '#d4663f',
    scrim: 'rgba(0, 0, 0, 0.6)',
  },
} as const;

export type Appearance = keyof typeof palettes;

export type ColorName = keyof typeof palettes.light;

/**
 * Fills behind a person's initials, one per member in the order they were
 * added, repeating after the last. Initials on them are always ink, so dark
 * takes deeper versions of the same hues: each person keeps their color.
 */
export const avatarTintPalettes = {
  light: ['#f6d3b8', '#cfe6c6', '#c9dcf2', '#e4d3f1', '#f3d0d5', '#cde9e6', '#efe3b5', '#d9d6f0'],
  dark: ['#6b4a33', '#3f5e44', '#3a5578', '#58456f', '#6d4450', '#356360', '#625b30', '#4a4770'],
} as const;

/** One color per person in an expense's split bar, in member order; mid-tones that read on either page. */
export const splitHues = ['#3db07c', '#549de5', '#a584dc', '#d2833b', '#dd7577', '#00afb8'] as const;
