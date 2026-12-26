import type { Config } from 'tailwindcss';

/**
 * ENGLISH HUB — EDITORIAL PREMIUM DESIGN SYSTEM
 * -------------------------------------------------
 * Warm ivory + deep charcoal neutrals, refined cobalt accent,
 * muted teal secondary accent and an editorial serif for display type.
 */
const config: Config = {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          '"Plus Jakarta Sans"',
          '"Inter"',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'Roboto',
          'sans-serif',
        ],
        display: [
          '"Plus Jakarta Sans"',
          '"Inter"',
          'system-ui',
          'sans-serif',
        ],
        serif: ['"Fraunces"', 'Georgia', '"Times New Roman"', 'serif'],
      },
      colors: {
        // Warm graphite neutrals (overrides Tailwind slate for a warmer editorial feel)
        slate: {
          50: '#FAF8F3',
          100: '#F4F1E9',
          200: '#E9E4D8',
          300: '#D5CEBE',
          400: '#A69E8D',
          500: '#7B7364',
          600: '#5B5446',
          700: '#423C31',
          800: '#2A2620',
          900: '#1B1914',
          950: '#100F0C',
        },
        // Refined cobalt accent
        brand: {
          50: '#F0F3FC',
          100: '#E1E7F8',
          200: '#C4CFF1',
          300: '#9DAFE6',
          400: '#6E86D6',
          500: '#4761C4',
          600: '#2E48A8',
          700: '#243A88',
          800: '#1F3270',
          900: '#1C2C5C',
          950: '#131E3D',
        },
        // Muted teal secondary accent
        cyanbrand: {
          50: '#EEF6F5',
          100: '#D6EBE9',
          200: '#AFD7D3',
          300: '#7FBDB8',
          400: '#4FA29C',
          500: '#31867F',
          600: '#266C67',
          700: '#205954',
          800: '#1C4744',
          900: '#183A38',
          950: '#0E2322',
        },
        surface: {
          light: '#FAF8F3',
          card: '#FFFFFF',
          dark: '#121110',
          darkcard: '#1C1A16',
          darkelevated: '#24221C',
        },
        // Semantic editorial tokens
        accent: {
          DEFAULT: '#2E48A8',
          soft: '#EEF2FC',
        },
        sand: {
          DEFAULT: '#E9E4D8',
          deep: '#D5CEBE',
        },
      },
      boxShadow: {
        soft: '0 1px 2px 0 rgb(27 25 20 / 0.04), 0 1px 3px -1px rgb(27 25 20 / 0.05)',
        elevated:
          '0 12px 30px -12px rgb(27 25 20 / 0.12), 0 4px 10px -6px rgb(27 25 20 / 0.08)',
        glow: '0 0 0 3px rgb(46 72 168 / 0.15)',
      },
      letterSpacing: {
        eyebrow: '0.16em',
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'slide-in-right': {
          '0%': { opacity: '0', transform: 'translateX(16px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.28s ease-out',
        'slide-in-right': 'slide-in-right 0.22s ease-out',
      },
    },
  },
  plugins: [],
};

export default config;
