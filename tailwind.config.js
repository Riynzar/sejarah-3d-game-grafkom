/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        parchment: '#F4EFE6',
        cream: '#F1E9D9',
        paper: '#FFFAF0',
        sepialine: '#D4C6AD',
        ink: '#302C26',
        sepia: '#655C50',
        forest: { DEFAULT: '#405B46', dark: '#2B4232', light: '#E4ECDF' },
        maroon: { DEFAULT: '#A04732', dark: '#7D3325' },
        brass: { DEFAULT: '#C49A45', dark: '#805914' },
        danger: '#A13229',
        success: '#28623E',
      },
      fontFamily: {
        display: ['Alegreya', 'Georgia', 'serif'],
        reading: ['"Nunito Sans"', 'system-ui', 'sans-serif'],
        ui: ['"Nunito Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        archive: '0 4px 14px rgba(48,44,38,0.12)',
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
        riseIn: 'riseIn 200ms ease-out',
        shake: 'shake 230ms ease-in-out',
      },
    },
  },
  plugins: [],
}
