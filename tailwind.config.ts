import type { Config } from 'tailwindcss'

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        cabinet: '#D8CDB4',
        'cabinet-shadow': '#A89A7C',
        phosphor: '#8FE3C4',
        'screen-bg': '#0E2A24',
        'xp-blue': '#245EDC',
        'register-ink': '#1B3A6B',
        'bill-red': '#C1352A',
      },
      fontFamily: {
        screen: ['VT323', 'Silkscreen', 'monospace'],
        register: ['Caveat', 'cursive'],
        chrome: ['Tahoma', 'Verdana', 'sans-serif'],
      },
    },
  },
  plugins: [],
} satisfies Config
