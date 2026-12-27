/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        surface: '#282828',
        accent: '#ff6336',
      },
      fontFamily: {
        display: ['Space Grotesk Variable', 'sans-serif'],
        body: ['Geist Variable', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
