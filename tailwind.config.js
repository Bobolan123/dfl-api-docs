/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        mono: ['"JetBrains Mono"', '"Fira Code"', 'monospace'],
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
        display: ['"Space Grotesk"', 'sans-serif'],
      },
      colors: {
        brand: {
          50:  '#eef3ff',
          100: '#dce7fe',
          200: '#b9d0fd',
          300: '#89b0fb',
          400: '#5687f7',
          500: '#2f62f2',
          600: '#1d45e7',
          700: '#1834d4',
          800: '#1a2dab',
          900: '#1b2b87',
          950: '#141c54',
        },
        surface: {
          50:  '#f8f9fc',
          100: '#f0f2f7',
          200: '#e4e7ef',
          800: '#1a1d2e',
          900: '#10121f',
          950: '#080a14',
        },
      },
    },
  },
  plugins: [],
}
