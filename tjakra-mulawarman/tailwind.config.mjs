/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  theme: {
    extend: {
      colors: {
        ink: '#121417',
        pine: {
          DEFAULT: '#171B1F',
          800: '#21272D',
          700: '#2E363E',
        },
        gold: {
          DEFAULT: '#B08D5F',
          light: '#C9AE82',
          dark: '#856838',
        },
        ivory: '#FAFAF7',
        cream: '#F2F0EA',
        sand: '#E3DFD3',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Lora', 'Georgia', 'serif'],
      },
      boxShadow: {
        lux: '0 24px 60px -24px rgb(18 20 23 / 0.28)',
        card: '0 10px 36px -14px rgb(18 20 23 / 0.22)',
      },
    },
  },
  plugins: [],
};
