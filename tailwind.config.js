/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        'blinkit-yellow': '#FFD400',
        'rapido-yellow': '#FFB400',
        'user-teal': '#0ea5a5',
      },
    },
  },
  plugins: [],
}
