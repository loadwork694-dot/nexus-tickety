/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#101829',
        muted: '#64748b',
        brand: { 50: '#eef2ff', 100: '#e0e7ff', 500: '#5b68e8', 600: '#4b55d1', 700: '#3e45ac' },
        surface: '#f5f7fb'
      },
      boxShadow: { card: '0 10px 35px rgba(22, 34, 58, 0.06)' }
    }
  },
  plugins: []
};
