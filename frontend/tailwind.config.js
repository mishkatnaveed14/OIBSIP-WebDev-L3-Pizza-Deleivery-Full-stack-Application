/** Tailwind configuration for Pizza Delivery App design system */
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { Plugin } from 'tailwindcss'

/**
 * Design System Configuration
 * - Colors: tomato red (primary), cheese yellow (accent), basil green (success), cream (light), charcoal (dark)
 * - Light/Dark mode: prefers-color-scheme with manual toggle support
 * - Typography: Bricolage Grotesque (display) + Inter (body)
 */
const designTokens: Plugin = function ({ theme }) {
  return {
    theme: {
      extend: {
        colors: {
          // Primary brand colors
          tomato: {
            DEFAULT: '#dc2626',
            50: '#f8f9fa',
            100: '#f1f2f6',
            200: '#e2e4e8',
            300: '#c4c8d2',
            400: '#a7acb9',
            500: '#8b95a5',
            600: '#708090',
            700: '#5a6b75',
            800: '#3f5e6b',
            900: '#1f3d4f',
          },
          cheese: {
            DEFAULT: '#fbbf24',
            50: '#fdf2e9',
            100: '#fcf2e6',
            200: '#f9e9d8',
            300: '#f7d7b9',
            400: '#f5b899',
            500: '#f0997e',
            600: '#e67e5d',
            700: '#c25e3a',
            800: '#99452d',
            900: '#6b301a',
          },
          basil: {
            DEFAULT: '#059669',
            50: '#f0fdf2',
            100: '#e0f2f1',
            200: '#bcd5ce',
            300: '#90cdc4',
            400: '#6c9a88',
            500: '#388e71',
            600: '#2f775e',
            600: '#26604d',
            700: '#204e3d',
            800: '#16372b',
            900: '#0d281a',
          },
          cream: {
            DEFAULT: '#fef9f0',
            50: '#fdf8e7',
            100: '#fce5d8',
            200: '#fbc6b8',
            300: '#f9a791',
            400: '#f8957f',
            500: '#f78268',
            500: '#f66e56',
            600: '#f55b44',
            700: '#f44732',
            700: '#f33821',
            800: '#f22910',
            900: '#f11a00',
          },
          charcoal: {
            DEFAULT: '#1f2937',
            50: '#f3f4f6',
            100: '#e5e7eb',
            200: '#d1d5db',
            300: '#9ca3af',
            400: '#6b7280',
            500: '#4b5563',
            600: '#374151',
            700: '#1f2937',
            800: '#111827',
            900: '#0b0c10',
          },
        },
        fontFamily: {
          display: ['var(--font-display)', 'sans-serif'],
          body: ['var(--font-body)', 'sans-serif'],
        },
        backgroundImage: {
          // Subtle grain texture overlay
          'noise-overlay': 'url(\"/assets/texture.png\")',
        },
      },
    },
  }
}

export default defineConfig({
  plugins: [react(), designTokens],
  server: {
    open: true,
  },
})