/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        maroon: {
          DEFAULT: '#702B38',
          dark: '#521D27',
          light: '#8E3D4C',
        },
        gold: {
          DEFAULT: '#C49A50',
          light: '#DFC07D',
          dark: '#9F7A36',
        },
        ivory: {
          DEFAULT: '#F7F0E4',
          soft: '#FCF8F1',
          warm: '#EDE2CF',
        },
        peacock: {
          DEFAULT: '#176B68',
          dark: '#0F4D4B',
          light: '#228B87',
        },
        brown: {
          DEFAULT: '#493326',
          muted: '#735847',
        },
      },
      fontFamily: {
        display: ['"Playfair Display"', '"Noto Sans Devanagari"', 'serif'],
        sans: ['Inter', '"Noto Sans Devanagari"', 'system-ui', 'sans-serif'],
        devanagari: ['"Noto Sans Devanagari"', 'sans-serif'],
      },
      boxShadow: {
        sacred: '0 10px 30px -10px rgba(112, 43, 56, 0.14)',
        gold: '0 8px 24px -6px rgba(196, 154, 80, 0.28)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'gentle-glow': {
          '0%, 100%': { boxShadow: '0 0 24px rgba(196, 154, 80, 0.28)' },
          '50%': { boxShadow: '0 0 38px rgba(196, 154, 80, 0.5)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.65s ease-out both',
        'gentle-glow': 'gentle-glow 4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};

