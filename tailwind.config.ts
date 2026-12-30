import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Named after the CSS variables in app/globals.css
        background: 'var(--background)',
        foreground: 'var(--foreground)',
        primary: {
          DEFAULT: 'var(--primary)',
          foreground: 'var(--primary-foreground)',
        },
        surface: {
          DEFAULT: 'var(--surface)',
          hover: 'var(--surface-hover)',
        },
        border: 'var(--border)',
        muted: 'var(--muted)',
        accent: 'var(--accent)',
        cyan: {
          50: '#f0f9fb',
          100: '#e0f2f7',
          200: '#b8e1f0',
          300: '#89cde8',
          400: '#4fb3e3',
          500: '#1896d6',
          600: '#0f7bb3',
          700: '#0b5a8a',
          800: '#084062',
          900: '#052a3f',
        },
      },
      fontFamily: {
        sans: ['system-ui', 'sans-serif'],
      },
      animation: {
        fadeIn: 'fadeIn 0.3s ease-in',
        slideUp: 'slideUp 0.3s ease-out',
      },
    },
  },
  plugins: [],
};

export default config;
