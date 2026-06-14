import type { Config } from 'tailwindcss'

export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      boxShadow: {
        panel: 'var(--shadow-panel)',
      },
      borderRadius: {
        panel: '28px',
        topbar: '22px',
      },
      colors: {
        bg: 'var(--color-bg)',
        surface: 'var(--color-surface)',
        'surface-2': 'var(--color-surface-2)',
        border: 'var(--color-border)',
        text: 'var(--color-text)',
        muted: 'var(--color-text-secondary)',
        accent: {
          DEFAULT: 'var(--color-accent)',
          contrast: 'var(--color-accent-contrast)',
          soft: 'var(--color-accent-soft)',
        },
        badge: {
          bg: 'var(--color-badge-bg)',
          text: 'var(--color-badge-text)',
        },
        score: {
          high: 'var(--color-score-high)',
          mid: 'var(--color-score-mid)',
          low: 'var(--color-score-low)',
        },
      },
      fontFamily: {
        display: ['"Chakra Petch"', 'sans-serif'],
        sans: ['"Inter"', 'sans-serif'],
        mono: ['"Space Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
} satisfies Config