const { withAndroidColors, withAndroidColorsNight, AndroidConfig } = require('expo/config-plugins');

const { expo } = require('./app.json');

const { avatarTintPalettes, palettes } = require('./src/design/palette.ts');

const localHttpApi = process.env.EXPO_PUBLIC_API_URL?.startsWith('http://') ?? false;

const ios = { ...expo.ios };

if (localHttpApi) {
  ios.infoPlist = {
    NSAppTransportSecurity: { NSAllowsArbitraryLoads: true },
    NSLocalNetworkUsageDescription: 'Connect to a Splitnext server on your local network.',
  };
}

/** `#rrggbb` stays; `rgba(r, g, b, a)` becomes Android's `#aarrggbb`. */
function androidColor(value) {
  const rgba = value.match(/^rgba\((\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)$/);

  if (!rgba) return value;

  const hex = (number) => Math.round(number).toString(16).padStart(2, '0');

  return `#${hex(Number(rgba[4]) * 255)}${hex(rgba[1])}${hex(rgba[2])}${hex(rgba[3])}`;
}

/** The `sn_*` colors `colors.native.ts` reads on Android, one set per appearance. */
function themeColors(appearance) {
  const resource = (name) => `sn_${name.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`)}`;

  return [
    ...Object.entries(palettes[appearance]).map(([name, value]) => [resource(name), androidColor(value)]),
    ...avatarTintPalettes[appearance].map((value, index) => [resource(`avatar${index}`), value]),
  ];
}

function withThemeColors(config) {
  const write = (appearance) => (resources) => {
    resources.modResults = themeColors(appearance).reduce(
      (xml, [name, value]) => AndroidConfig.Colors.assignColorValue(xml, { name, value }),
      resources.modResults,
    );

    return resources;
  };

  return withAndroidColorsNight(withAndroidColors(config, write('light')), write('dark'));
}

module.exports = {
  expo: {
    ...expo,
    backgroundColor: palettes.light.background,
    primaryColor: palettes.light.ink,
    plugins: [
      ...expo.plugins.map((plugin) => Array.isArray(plugin) && plugin[0] === 'expo-build-properties'
        ? [plugin[0], { ...plugin[1], android: { ...plugin[1].android, usesCleartextTraffic: localHttpApi } }]
        : plugin),
      withThemeColors,
      // The launch screen uses the app's paper colour in each appearance, not the default white.
      ['expo-splash-screen', {
        backgroundColor: palettes.light.background,
        dark: { backgroundColor: palettes.dark.background },
      }],
    ],
    ios,
  },
};
