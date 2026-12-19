/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#101D30',
          50: '#F1F5F9',
          100: '#E2E8F0',
          700: '#1D2F4A',
          800: '#16253C',
          900: '#101D30',
          950: '#0A1320',
        },
        industrial: {
          orange: '#F97316',
          'orange-hover': '#EA580C',
          'orange-light': '#FFF7ED',
        },
        surface: {
          bg: '#F5F7FA',
          card: '#FFFFFF',
          border: '#E2E8F0',
        },
        ink: {
          primary: '#172033',
          secondary: '#64748B',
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
        heading: ['Manrope', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px 0 rgba(16, 29, 48, 0.04)',
        elevated: '0 4px 12px -2px rgba(16, 29, 48, 0.08)',
      },
    },
  },
  plugins: [],
};

