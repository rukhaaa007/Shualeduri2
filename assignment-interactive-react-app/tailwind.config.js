/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: [
          '"Noto Sans Georgian"',
          'Inter',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'sans-serif',
        ],
      },
      colors: {
        autox: {
          darkBg: '#0B0D10',
          darkSurface: '#14171C',
          darkCard: '#1B1F26',
          darkText: '#F8FAFC',
          darkMuted: '#9CA3AF',
          darkAccent: '#3B82F6',
          darkBorder: '#2A303A',
          lightBg: '#F5F7FA',
          lightCard: '#FFFFFF',
          lightText: '#111827',
          lightMuted: '#64748B',
          lightAccent: '#2563EB',
          lightBorder: '#E2E8F0',
        },
      },
    },
  },
  plugins: [],
};
