/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        black:    '#0A0A0A',
        ink:      '#171717',
        'gray-900':'#1F1F1F',
        'gray-800':'#2B2B2B',
        'gray-700':'#404040',
        'gray-600':'#525252',
        'gray-500':'#737373',
        'gray-400':'#A3A3A3',
        'gray-300':'#D4D4D4',
        'gray-200':'#E5E5E5',
        'gray-150':'#ECECEC',
        'gray-100':'#F2F2F2',
        'gray-50': '#FAFAFA',
      },
      fontFamily: { sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'] },
      boxShadow: {
        sm: '0 1px 2px rgba(0,0,0,0.05)',
        md: '0 6px 20px rgba(0,0,0,0.07)',
        lg: '0 16px 48px rgba(0,0,0,0.12)',
      },
      borderRadius: { DEFAULT: '12px', sm: '7px', lg: '16px' },
    },
  },
  plugins: [],
};
