/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Classic Historical Archive palette
        parchment: '#F4EFE6',
        cream: '#EBE3D5',
        paper: '#FAF6EE',
        sepialine: '#C8B8A2',
        ink: '#2B211A',
        sepia: '#5C4B3E',
        maroon: { DEFAULT: '#8B2626', dark: '#6E1D1D' },
        brass: { DEFAULT: '#B88A44', dark: '#94702F' },
        danger: '#A82424',
        success: '#2E6F40',
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        reading: ['Lora', 'Merriweather', 'Georgia', 'serif'],
        ui: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        archive: '0 1px 0 rgba(43,33,26,0.04), 0 8px 24px -12px rgba(43,33,26,0.25)',
      },
      keyframes: {
        fadeIn: { from: { opacity: '0' }, to: { opacity: '1' } },
        riseIn: {
          from: { opacity: '0', transform: 'translateY(12px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        shake: {
          '0%,100%': { transform: 'translateX(0)' },
          '20%,60%': { transform: 'translateX(-6px)' },
          '40%,80%': { transform: 'translateX(6px)' },
        },
      },
      animation: {
        fadeIn: 'fadeIn 200ms ease-out',
        riseIn: 'riseIn 260ms ease-out',
        shake: 'shake 360ms ease-in-out',
      },
    },
  },
  plugins: [],
}
