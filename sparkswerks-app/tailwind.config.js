import animate from 'tailwindcss-animate';

// Company colours, taken from the Spark⚡werks Quote Builder. The app is written
// with Tailwind's stock colour names, so the brand is applied by redefining
// those names here: neutrals become the navy-tinted ink scale, blue, green and
// yellow become the brand blue ("volt"), red becomes "ember", and emerald is the
// green kept for money saved, paid and signed.
const ink = {
  50: '#F2F5F8', 100: '#E9EEF4', 200: '#D2DCE6', 300: '#B7C5D3', 400: '#738598',
  500: '#5B6E82', 600: '#46586B', 700: '#1E3B58', 800: '#0E2237', 900: '#071526', 950: '#04121F',
};
const volt = {
  50: '#E4F0FA', 100: '#CFE4F6', 200: '#A9D0EF', 300: '#8CCBFA', 400: '#58AEF0',
  500: '#2F86D6', 600: '#1B6FBD', 700: '#12558F', 800: '#0E4373', 900: '#0B3357', 950: '#072440',
};
// Accent on the dark header: the lighter brand blue, with dark text on it.
const spark = { ...volt, 400: '#8CCBFA', 500: '#58AEF0', 600: '#2F86D6' };
const ember = {
  50: '#FBE9EA', 100: '#F6D3D6', 200: '#EFB0B5', 300: '#E98790', 400: '#E8535F',
  500: '#D93A47', 600: '#C0202E', 700: '#9E1824', 800: '#7F141D', 900: '#641118', 950: '#3A1013',
};
const good = {
  50: '#E3F3EB', 100: '#CDEBDC', 200: '#A5D9BF', 300: '#74C39C', 400: '#4FCB92',
  500: '#1F9A60', 600: '#16794A', 700: '#115F3A', 800: '#0E4B2E', 900: '#0A3A24', 950: '#0E2E22',
};

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: { slate: ink, gray: ink, blue: volt, green: volt, yellow: spark, red: ember, emerald: good },
      fontFamily: {
        sans: ['"Source Sans 3"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['Archivo', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [animate],
};
