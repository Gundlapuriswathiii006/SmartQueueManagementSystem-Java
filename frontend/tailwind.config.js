/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        syne: ['Syne', 'sans-serif'],
        dm:   ['DM Sans', 'sans-serif'],
      },
      colors: {
        accent:  '#e8ff47',
        accent2: '#47ffe0',
        danger:  '#ff4f6b',
        surface: '#111118',
        base:    '#0a0a0f',
      },
      animation: {
        'pulse-ring': 'pulse-ring 2.5s ease-out infinite',
        'slide-in':   'slide-in 0.3s ease',
        'fade-in':    'fade-in 0.3s ease',
        'popup':      'popup 0.35s cubic-bezier(0.34,1.56,0.64,1)',
      },
      keyframes: {
        'pulse-ring': { '0%': { transform:'scale(0.95)', opacity:'0.6' }, '100%': { transform:'scale(1.15)', opacity:'0' } },
        'slide-in':   { from: { opacity:'0', transform:'translateX(-12px)' }, to: { opacity:'1', transform:'translateX(0)' } },
        'fade-in':    { from: { opacity:'0' }, to: { opacity:'1' } },
        'popup':      { from: { transform:'scale(0.85)', opacity:'0' }, to: { transform:'scale(1)', opacity:'1' } },
      }
    },
  },
  plugins: [],
}
