/** @type {import('tailwindcss').Config} */
export default {
  // Only apply `hover:` styles on devices that actually support hover.
  // Prevents "sticky" hover states (lifted cards, tinted buttons) after a tap on phones.
  future: {
    hoverOnlyWhenSupported: true,
  },
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        // Primary brand colors — modern cobalt/indigo
        primary: {
          50:  '#eef3ff',
          100: '#dce5ff',
          200: '#c0ceff',
          300: '#94adff',
          400: '#6082fe',
          500: '#3b5dfb',
          600: '#2544eb',
          700: '#1d34d4',
          800: '#1c2bab',
          900: '#1d2987',
          950: '#141952',
        },
        // Secondary / accent — refined emerald
        accent: {
          50:  '#ecfdf5',
          100: '#d1fae5',
          200: '#a7f3d0',
          300: '#6ee7b7',
          400: '#34d399',
          500: '#10b981',
          600: '#059669',
          700: '#047857',
          800: '#065f46',
          900: '#064e3b',
          950: '#022c22',
        },
        // Neutral surface / background
        surface: {
          50:  '#f8fafc',
          100: '#f1f5f9',
          200: '#e2e8f0',
          300: '#cbd5e1',
          400: '#94a3b8',
          500: '#64748b',
          600: '#475569',
          700: '#334155',
          800: '#1e293b',
          900: '#0f172a',
          950: '#090d16',
        },
      },
      fontSize: {
        'xs':   ['0.75rem',  { lineHeight: '1rem' }],
        'sm':   ['0.875rem', { lineHeight: '1.25rem' }],
        'base': ['1rem',     { lineHeight: '1.5rem' }],
        'lg':   ['1.125rem', { lineHeight: '1.75rem' }],
        'xl':   ['1.25rem',  { lineHeight: '1.75rem' }],
        '2xl':  ['1.5rem',   { lineHeight: '2rem' }],
        '3xl':  ['1.875rem', { lineHeight: '2.25rem' }],
        '4xl':  ['2.25rem',  { lineHeight: '2.4rem' }],
        '5xl':  ['3rem',     { lineHeight: '1.12' }],
      },
      spacing: {
        '4.5': '1.125rem',
        '13':  '3.25rem',
        '15':  '3.75rem',
        '18':  '4.5rem',
        '22':  '5.5rem',
        '30':  '7.5rem',
      },
      borderRadius: {
        'sm':  '0.25rem',
        'md':  '0.375rem',
        'lg':  '0.5rem',
        'xl':  '0.75rem',
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
      boxShadow: {
        'xs':       '0 1px 2px 0 rgb(15 23 42 / 0.04)',
        'sm':       '0 1px 3px 0 rgb(15 23 42 / 0.06), 0 1px 2px -1px rgb(15 23 42 / 0.05)',
        'md':       '0 4px 12px -2px rgb(15 23 42 / 0.07), 0 2px 4px -2px rgb(15 23 42 / 0.04)',
        'lg':       '0 12px 24px -4px rgb(15 23 42 / 0.08), 0 4px 8px -4px rgb(15 23 42 / 0.04)',
        'xl':       '0 20px 32px -8px rgb(15 23 42 / 0.10), 0 8px 12px -6px rgb(15 23 42 / 0.04)',
        '2xl':      '0 25px 50px -12px rgb(15 23 42 / 0.16)',
        'card':     '0 1px 3px 0 rgb(15 23 42 / 0.04), 0 1px 2px -1px rgb(15 23 42 / 0.03), 0 0 0 1px rgb(15 23 42 / 0.05)',
        'elevated': '0 10px 30px -5px rgb(15 23 42 / 0.09), 0 0 0 1px rgb(15 23 42 / 0.05)',
        'glow':     '0 8px 24px -4px rgb(37 68 235 / 0.28)',
        'inner':    'inset 0 2px 4px 0 rgb(15 23 42 / 0.04)',
      },
      keyframes: {
        'fade-in': {
          '0%':   { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in-down': {
          '0%':   { opacity: '0', transform: 'translateY(-8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'slide-up': {
          '0%':   { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'scale-in': {
          '0%':   { opacity: '0', transform: 'scale(0.96)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        'shimmer': {
          '0%':   { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        'train-glide': {
          '0%, 100%': { transform: 'translateX(0px)' },
          '50%':      { transform: 'translateX(6px)' },
        },
      },
      animation: {
        'fade-in':      'fade-in 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
        'fade-in-down': 'fade-in-down 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
        'slide-up':     'slide-up 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
        'scale-in':     'scale-in 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
        'shimmer':      'shimmer 2s infinite linear',
        'train-glide':  'train-glide 4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
