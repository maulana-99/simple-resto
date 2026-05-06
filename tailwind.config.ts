import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Primary - Orange
        orange: {
          '50': '#FFF7ED',
          '100': '#FFEDD5',
          '400': '#FB923C',
          '500': '#F97316',
          '600': '#EA580C',
          '800': '#9A3412',
        },
        // Neutral - Gray
        gray: {
          '50': '#F9FAFB',
          '100': '#F3F4F6',
          '300': '#D1D5DB',
          '500': '#6B7280',
          '700': '#374151',
          '800': '#1F2937',
          '900': '#111827',
        },
        // Semantic - Status
        green: {
          '100': '#DCFCE7',
          '700': '#15803D',
        },
        blue: {
          '100': '#DBEAFE',
          '700': '#1D4ED8',
        },
        yellow: {
          '100': '#FEF9C3',
          '700': '#A16207',
        },
        red: {
          '100': '#FEE2E2',
          '700': '#B91C1C',
        },
      },
      typography: {
        DEFAULT: {
          css: {
            '--tw-prose-body': '#374151',
            '--tw-prose-headings': '#111827',
          },
        },
      },
      fontSize: {
        // Typography hierarchy
        caption: ['11px', { lineHeight: '1.4', fontWeight: '600', letterSpacing: '0.08em' }],
        sm: ['13px', { lineHeight: '1.5', fontWeight: '400' }],
        base: ['15px', { lineHeight: '1.6', fontWeight: '400' }],
        lg: ['16px', { lineHeight: '1.5', fontWeight: '500' }],
        xl: ['18px', { lineHeight: '1.5', fontWeight: '500' }],
        '2xl': ['22px', { lineHeight: '1.4', fontWeight: '600' }],
        '3xl': ['28px', { lineHeight: '1.3', fontWeight: '600' }],
      },
      spacing: {
        // Spacing scale
        xs: '4px',
        sm: '8px',
        md: '12px',
        lg: '16px',
        xl: '24px',
        '2xl': '32px',
        '3xl': '48px',
      },
      borderRadius: {
        sm: '4px',
        md: '6px',
        base: '8px',
        lg: '12px',
        pill: '9999px',
      },
      transitionDuration: {
        fast: '180ms',
      },
    },
  },
  plugins: [],
}
export default config
