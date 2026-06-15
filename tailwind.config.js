/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  safelist: [
    'bg-white/90',
    'bg-white/95',
    'bg-white/80',
    'dark:bg-gray-800/90',
    'dark:bg-gray-800/95',
    'dark:bg-gray-800/80',
    'backdrop-blur-sm',
    'bg-blue-500/90',
    'dark:bg-blue-600/90'
  ],
  theme: {
    extend: {},
  },
  plugins: []
}