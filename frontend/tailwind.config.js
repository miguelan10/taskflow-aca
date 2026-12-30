/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        navy: {
          900: '#142842',
          800: '#1E3A5F',
          700: '#2B5B84',
          50: '#F0F5FA',
        },
        cun: {
          green: '#1B6B46',
          light: '#EBF5F0',
        },
      },
    },
  },
  plugins: [],
};
