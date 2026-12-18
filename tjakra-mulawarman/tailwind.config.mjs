/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  theme: {
    extend: {
      // Palet warna resmi The Tjakra:
      // - "ink" & "pine": arang kebiruan untuk teks/dark section (kontras tinggi di ivory)
      // - "gold": bronze hangat brand — dipakai hemat untuk aksen, CTA utama, dan ring fokus
      // - "ivory/cream/sand": permukaan terang bergradasi hangat yang konsisten
      colors: {
        ink: '#101216',
        pine: {
          DEFAULT: '#0F3D2E',
          800: '#165B45',
          700: '#1F7358',
          900: '#0B2D22',
        },
        tjakra: {
          emerald: '#0F3D2E',
          forest: '#165B45',
          gold: '#C5A059',
        },
        gold: {
          DEFAULT: '#C5A059',
          light: '#D8BA7C',
          dark: '#8F6F31',
        },
        ivory: '#FAF8F2',
        cream: '#F1EDE2',
        sand: '#E2DCC9',
      },
      fontFamily: {
        // Inter: teks UI & isi (keterbacaan tinggi di ukuran kecil). Lora: display/heading serif elegan.
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        display: ['Lora', 'Georgia', 'serif'],
      },
      // Skala tipografi tunggal — pakai text-display/text-h1/text-h2/text-h3/text-lead agar ukuran konsisten
      fontSize: {
        display: ['clamp(2rem, 4vw, 3rem)', { lineHeight: '1.1', letterSpacing: '-0.02em' }],
        h1: ['clamp(1.625rem, 3.2vw, 2.5rem)', { lineHeight: '1.14', letterSpacing: '-0.015em' }],
        h2: ['clamp(1.375rem, 2.6vw, 2rem)', { lineHeight: '1.2', letterSpacing: '-0.01em' }],
        h3: ['clamp(1.125rem, 2vw, 1.5rem)', { lineHeight: '1.28', letterSpacing: '-0.005em' }],
        lead: ['0.9375rem', { lineHeight: '1.7', letterSpacing: '0em' }],
      },
      boxShadow: {
        lux: '0 24px 60px -24px rgb(16 18 22 / 0.30)',
        card: '0 10px 36px -14px rgb(16 18 22 / 0.22)',
      },
    },
  },
  plugins: [],
};
