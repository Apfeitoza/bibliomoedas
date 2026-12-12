import forms from '@tailwindcss/forms';

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#2563EB', // Azul institucional
          dark: '#1E3A8A',
        },
        accent: {
          DEFAULT: '#DB2777', // Rosa para hover
          light: '#FDF2F8',
        },
        neutral: {
          DEFAULT: '#F8FAFC', // Base neutra clara
          dark: '#FFFFFF',
        },
        bronze: '#FFB300',
        silver: '#B0B0B0',
        gold: '#FFD700',
        diamond: '#8B5CF6',
        success: '#22C55E',
        warning: '#F59E42',
        error: '#EF4444',
        info: '#2563EB',
      },
      borderRadius: {
        md: '0.5rem',
        lg: '1rem',
        full: '9999px',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      spacing: {
        44: '44px',
      },
    },
  },
  plugins: [forms],
}
