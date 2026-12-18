/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  theme: {
    extend: {
      colors: {
        ink: '#121417',
        pine: {
          DEFAULT: '#0F3D2E',
          800: '#16523E',
          700: '#1D6B51',
          900: '#0A291F',
        },
        tjakra: {
          emerald: '#0F3D2E',
          forest: '#16523E',
          gold: '#B89352',
        },
        gold: {
          DEFAULT: '#B89352',
          light: '#CEAE73',
          dark: '#8C6C32',
        },
        ivory: '#F9F8F5',
        cream: '#F2EFE9',
        sand: '#DFD9CE',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        display: ['Lora', 'Georgia', 'serif'],
      },
      fontSize: {
        display: ['clamp(2rem, 3.8vw, 3rem)', { lineHeight: '1.08', letterSpacing: '-0.025em' }],
        h1: ['clamp(1.625rem, 3vw, 2.35rem)', { lineHeight: '1.14', letterSpacing: '-0.02em' }],
        h2: ['clamp(1.375rem, 2.4vw, 1.875rem)', { lineHeight: '1.2', letterSpacing: '-0.015em' }],
        h3: ['clamp(1.125rem, 1.8vw, 1.375rem)', { lineHeight: '1.28', letterSpacing: '-0.01em' }],
        lead: ['0.9375rem', { lineHeight: '1.7', letterSpacing: '0em' }],
      },
      boxShadow: {
        lux: '0 12px 32px -12px rgb(18 20 23 / 0.14)',
        card: '0 1px 2px 0 rgb(18 20 23 / 0.04)',
      },
    },
  },
  plugins: [],
};
