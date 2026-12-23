/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: { 50: '#fff4ed', 100: '#ffe6d5', 200: '#fecaa9', 300: '#fda673', 400: '#fb783b', 500: '#f95716', 600: '#ea3d0c', 700: '#c22d0b', 800: '#9a2711', 900: '#7c2411' },
        ink: { 900: '#1c1917', 700: '#44403c', 500: '#78716c', 300: '#d6d3d1', 100: '#f5f5f4' },
      },
      fontFamily: { sans: ['Poppins', 'ui-sans-serif', 'system-ui', 'sans-serif'] },
      boxShadow: { soft: '0 8px 30px rgba(28,25,23,0.08)', lift: '0 14px 40px rgba(249,87,22,0.18)' },
      keyframes: {
        'fade-up': { '0%': { opacity: 0, transform: 'translateY(14px)' }, '100%': { opacity: 1, transform: 'translateY(0)' } },
        float: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-10px)' } },
      },
      animation: { 'fade-up': 'fade-up .5s ease both', float: 'float 5s ease-in-out infinite' },
    },
  },
  plugins: [],
};
