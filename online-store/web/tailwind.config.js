/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Official Rafiq Desktop Dark Mode Tokens
        'canvas-dark': '#0E1312',
        'surface-dark': {
          DEFAULT: '#151B1A',
          pure: '#151B1A',
          lowest: '#0A0F0E',
          low: '#181D1B',
          2: '#1C2423',
          3: '#243230',
          high: '#262B2A',
        },
        'line-dark': {
          DEFAULT: '#2A3532',
          hover: '#3E4945',
          strong: '#4A5A56',
        },
        'ink-dark': {
          DEFAULT: '#E6ECEA',
          muted: '#93A19D',
        },
        'brand-bright': '#5FBFA2',
        'paid-bright': '#34D399',
        store: {
          primary: 'rgb(var(--store-primary-rgb, 0 77 63) / <alpha-value>)',
          'primary-ink': 'var(--store-primary-ink, var(--store-primary, #004D3F))',
          'primary-hover': 'var(--store-primary-hover, #00372D)',
          'primary-light': 'rgb(var(--store-primary-light-rgb, 230 242 237) / <alpha-value>)',
          'primary-contrast': 'var(--store-primary-contrast, #FFFFFF)',
          secondary: 'rgb(var(--store-secondary-rgb, 0 109 65) / <alpha-value>)',
          'secondary-hover': 'var(--store-secondary-hover, #004D3F)',
          'secondary-light': 'var(--store-secondary-light, #E6F2ED)',
          'secondary-contrast': 'var(--store-secondary-contrast, #FFFFFF)',
          accent: 'rgb(var(--store-accent-rgb, 206 212 106) / <alpha-value>)',
          'accent-hover': 'var(--store-accent-hover, #B7BE4F)',
          'accent-light': 'var(--store-accent-light, #FEF3C7)',
          'accent-contrast': 'var(--store-accent-contrast, #0F172A)',
          bg: 'rgb(var(--store-bg-rgb, 248 250 252) / <alpha-value>)',
          card: 'rgb(var(--store-card-bg-rgb, 255 255 255) / <alpha-value>)',
          'card-subtle': 'rgb(var(--store-card-subtle-rgb, 248 250 252) / <alpha-value>)',
          header: 'rgb(var(--store-card-bg-rgb, 255 255 255) / <alpha-value>)',
          'footer-bg': 'rgb(var(--store-footer-bg-rgb, 3 31 23) / <alpha-value>)',
          'footer-card': 'var(--store-footer-card, #1E293B)',
          'footer-text': 'var(--store-footer-text, #F8FAFC)',
          'footer-muted': 'var(--store-footer-muted, #94A3B8)',
          'footer-line': 'var(--store-footer-line, #334155)',
          'drawer-bg': 'var(--store-drawer-bg, #FFFFFF)',
          'drawer-header': 'var(--store-drawer-header, #F8FAFC)',
          text: 'var(--store-text, #0F172A)',
          muted: 'rgb(var(--store-muted-rgb, 82 96 93) / <alpha-value>)',
          line: 'rgb(var(--store-line-rgb, 226 232 240) / <alpha-value>)',
        },
      },
      borderRadius: {
        'store-card': 'var(--store-radius-card, 24px)',
        'store-surface': 'var(--store-radius-surface, 16px)',
        'store-btn': 'var(--store-radius-btn, 14px)',
      },
      fontFamily: {
        sans: ['Readex Pro', 'Segoe UI', 'Tahoma', 'sans-serif'],
      },
      transitionTimingFunction: {
        rafiq: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
      animation: {
        pop: 'pop 0.3s cubic-bezier(0.22, 1, 0.36, 1)',
        shimmer: 'shimmer 2s infinite linear',
        'fade-in-up': 'fadeInUp 0.5s cubic-bezier(0.22, 1, 0.36, 1) forwards',
        'scale-in': 'scaleIn 0.3s cubic-bezier(0.22, 1, 0.36, 1) forwards',
        'toast-in': 'toastIn 0.3s cubic-bezier(0.22, 1, 0.36, 1) forwards',
      },
      keyframes: {
        pop: {
          '0%': { transform: 'scale(0.92)' },
          '50%': { transform: 'scale(1.06)' },
          '100%': { transform: 'scale(1)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        fadeInUp: {
          '0%': { transform: 'translateY(16px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        scaleIn: {
          '0%': { transform: 'scale(0.96)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        toastIn: {
          '0%': { transform: 'translateY(-12px) scale(0.96)', opacity: '0' },
          '100%': { transform: 'translateY(0) scale(1)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
};
