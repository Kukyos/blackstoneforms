/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          900: '#0B1220',
          800: '#111A2E',
          700: '#1B2742',
          600: '#2A3656',
          500: '#475174',
          400: '#7E8AA5',
          300: '#A8B1C7',
          200: '#D7DCE7',
          100: '#EEF1F7',
          50:  '#F7F8FC',
        },
        gold: {
          50:  '#FBF6EC',
          100: '#F5E9C8',
          200: '#EAD08A',
          300: '#DDB654',
          400: '#D4A24C',
          500: '#B6863A',
          600: '#8C652A',
        },
        status: {
          draft:   '#94A3B8',
          submit:  '#3B82F6',
          review:  '#F59E0B',
          quoted:  '#10B981',
          closed:  '#64748B',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(11,18,32,0.04), 0 4px 16px rgba(11,18,32,0.06)',
        pop:  '0 8px 32px rgba(11,18,32,0.18)',
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.25rem',
      },
    },
  },
  plugins: [],
}
