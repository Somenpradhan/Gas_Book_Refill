/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#14213A',
          50: '#F3F7FC',
          100: '#E7EEF8',
          700: '#243D63',
          800: '#1B2F4E',
          900: '#14213A',
          950: '#0B1424',
        },
        industrial: {
          orange: '#EA580C',
          'orange-hover': '#C2410C',
          'orange-light': '#FFF3E8',
        },
        surface: {
          bg: '#F6F8FC',
          card: '#FFFFFF',
          border: '#DEE7F2',
        },
        ink: {
          primary: '#16243A',
          secondary: '#5E6F86',
        },
        status: {
          success: '#16865C',
          'success-bg': '#ECFDF5',
          warning: '#D97706',
          'warning-bg': '#FFFBEB',
          danger: '#DC2626',
          'danger-bg': '#FEF2F2',
          info: '#2563EB',
          'info-bg': '#EFF6FF',
        },
      },
      fontFamily: {
        heading: ['Outfit', 'system-ui', 'sans-serif'],
        sans: ['Work Sans', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(20, 33, 58, 0.03), 0 10px 24px -18px rgba(20, 33, 58, 0.32)',
        elevated: '0 18px 45px -24px rgba(20, 33, 58, 0.38), 0 3px 12px rgba(20, 33, 58, 0.06)',
      },
    },
  },
  plugins: [],
};

