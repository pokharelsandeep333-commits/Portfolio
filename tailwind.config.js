/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        accent: 'rgb(var(--accent-rgb) / <alpha-value>)',
        surface: 'rgb(var(--panel-rgb) / <alpha-value>)',
        canvas: 'rgb(var(--canvas-rgb) / <alpha-value>)',
        dsuBlue: 'rgb(var(--panel-rgb) / <alpha-value>)',
        dsuGold: 'rgb(var(--accent-rgb) / <alpha-value>)',
        dsuBlueDark: '#001a3d',
        dsuBlueLight: '#003d8a',
      },
      fontFamily: {
        display: ['var(--font-display)'],
        body: ['var(--font-body)'],
        outfit: ['Outfit Variable', 'sans-serif'],
        inter: ['Inter Variable', 'sans-serif'],
      },
      animation: {
        'scroll-bounce': 'scrollBounce 1.5s ease-in-out infinite',
      },
      keyframes: {
        scrollBounce: {
          '0%, 100%': { transform: 'translateY(0)', opacity: '1' },
          '50%': { transform: 'translateY(8px)', opacity: '0.5' },
        },
      },
    },
  },
  plugins: [],
}
