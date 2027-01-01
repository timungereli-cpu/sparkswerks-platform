import animate from 'tailwindcss-animate';
import plugin from 'tailwindcss/plugin';
import defaults from 'tailwindcss/colors';

// Company colours, sampled from the Spark⚡werks logo: the blue of the S, the
// red of the stripes, the deep navy behind it and white.
//
// The app is written with Tailwind's stock colour names, so the brand is applied
// by redefining those names: slate/gray are the navy neutrals, blue and green
// are the brand blue, red is the brand red, emerald is the green kept for paid,
// saved and signed.
//
// Every colour is a CSS variable with three roles (background, text, line), so
// dark mode is one switch: `:root.dark` swaps the variables. Light surfaces turn
// navy, dark text turns light, and the dark bars stay dark. `.theme-light`
// keeps the light values inside it (paper: print sheets, the drawing canvas,
// the signature box).
const navy = {
  50: '#F4F6F9', 100: '#E9EDF2', 200: '#D3DAE3', 300: '#B6C1CE', 400: '#74849A',
  500: '#5A6B80', 600: '#435368', 700: '#16304F', 800: '#0A1A30', 900: '#030C1B', 950: '#01070F',
};
const blue = {
  50: '#EAF4FE', 100: '#D6EBFC', 200: '#B3DAFA', 300: '#7CC0F7', 400: '#3BA0F0',
  500: '#1279E0', 600: '#0560C7', 700: '#044C9E', 800: '#063D7D', 900: '#072F5E', 950: '#051F3F',
};
const red = {
  50: '#FEF0ED', 100: '#FDE0DA', 200: '#FBC4B9', 300: '#F79683', 400: '#F36244',
  500: '#E41505', 600: '#D01305', 700: '#AE1006', 800: '#8A0E07', 900: '#6E0C07', 950: '#3F0703',
};
const good = {
  50: '#E3F3EB', 100: '#CDEBDC', 200: '#A5D9BF', 300: '#74C39C', 400: '#4FCB92',
  500: '#1F9A60', 600: '#16794A', 700: '#115F3A', 800: '#0E4B2E', 900: '#0A3A24', 950: '#0E2E22',
};
// The light accent used on the dark header.
const spark = { ...blue, 400: '#7CC0F7', 500: '#3BA0F0', 600: '#1279E0' };

const HUES = {
  slate: navy, gray: navy, blue, green: blue, yellow: spark, red, emerald: good,
  amber: defaults.amber, orange: defaults.orange, indigo: defaults.indigo, violet: defaults.violet, purple: defaults.purple,
};
const SHADES = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
const NEUTRAL = new Set(['slate', 'gray']);

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const mix = (a, b, t) => rgb(a).map((x, i) => Math.round(x * (1 - t) + rgb(b)[i] * t));
const triplet = (v) => (Array.isArray(v) ? v : rgb(v)).join(' ');

const PAGE = '#07111F';
const SURFACE = '#0D1B2E';
const DARK = {
  neutral: {
    b: { 50: PAGE, 100: '#13243B', 200: '#1B3150', 300: '#27426A', 700: '#16304F', 800: '#081526', 900: '#030C1B' },
    t: { 400: '#8496AD', 500: '#9FB0C4', 600: '#B7C5D5', 700: '#CDD7E3', 800: '#E4EAF1', 900: '#F1F4F8', 950: '#FFFFFF' },
    l: { 50: '#10203A', 100: '#14263F', 200: '#1D3352', 300: '#2B4568', 400: '#3C5878' },
  },
  // For a colour: tinted backgrounds become dark tints, strong text becomes its light shade.
  hue: (h) => ({
    b: { 50: mix(PAGE, h[600], 0.16), 100: mix(PAGE, h[600], 0.24), 200: mix(PAGE, h[600], 0.34) },
    t: { 500: h[400], 600: h[400], 700: h[300], 800: h[200], 900: h[100], 950: h[50] },
    l: { 100: mix(PAGE, h[600], 0.25), 200: mix(PAGE, h[600], 0.35), 300: mix(PAGE, h[600], 0.5) },
  }),
};

const light = { '--b-white': '255 255 255', '--t-black': '0 0 0' };
const dark = { '--b-white': triplet(SURFACE), '--t-black': triplet('#F1F4F8') };
const role = (r) => Object.fromEntries(Object.keys(HUES).map((name) => [name, Object.fromEntries(SHADES.map((s) => [s, `rgb(var(--${r}-${name}-${s}) / <alpha-value>)`]))]));
Object.entries(HUES).forEach(([name, h]) => {
  const d = NEUTRAL.has(name) ? DARK.neutral : DARK.hue(h);
  SHADES.forEach((s) => ['b', 't', 'l'].forEach((r) => {
    light[`--${r}-${name}-${s}`] = triplet(h[s]);
    dark[`--${r}-${name}-${s}`] = triplet(d[r][s] ?? h[s]);
  }));
});

const bg = { ...role('b'), white: 'rgb(var(--b-white) / <alpha-value>)' };
const text = { ...role('t'), black: 'rgb(var(--t-black) / <alpha-value>)' };

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      // Fixed colours, for rings, checkboxes and anything that must not flip.
      colors: { ...HUES, night: '#030C1B' },
      backgroundColor: bg,
      gradientColorStops: bg,
      textColor: text,
      placeholderColor: text,
      borderColor: role('l'),
      divideColor: role('l'),
      fontFamily: {
        sans: ['"Source Sans 3"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['Archivo', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [
    animate,
    plugin(({ addBase }) => addBase({
      ':root, .theme-light': light,
      ':root.dark': { ...dark, 'color-scheme': 'dark' },
      ':root.dark .theme-light': { ...light, 'color-scheme': 'light' },
    })),
  ],
};
