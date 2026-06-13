import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // EMERALD (primary accent)
        brand: {
          50: '#ecf6f2', 100: '#d2ebe2', 200: '#a6d7c6', 300: '#6fbca4',
          400: '#3f9e83', 500: '#1f8268', 600: '#0e5e4e', 700: '#0b4a3e',
          800: '#0c3c33', 900: '#0c3029',
        },
        // Deep green-black (gradients & dark sections)
        violet: { 50: '#eef3f1', 100: '#dbe7e2', 500: '#123a31', 600: '#0c1612', 700: '#080f0c' },
        // GOLD micro-accent (prices, highlights)
        amber: {
          50: '#fbf6e6', 100: '#f4e8c2', 200: '#e9d28a', 300: '#dcb957',
          400: '#cda537', 500: '#c9a227', 600: '#a8851d', 700: '#876a18',
        },
        cream: '#f6f3ea',
        tan: { 100: '#f1ede0', 200: '#e6dec8', 300: '#d6c9a6' },
        // Near-black green neutrals for text & surfaces
        cocoa: { 600: '#3c4a45', 700: '#25302c', 800: '#16201c', 900: '#0c1410' },
        ink: '#08110e',
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        display: ['var(--font-display)', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 6px 28px -10px rgba(14, 94, 78, 0.22)',
        card: '0 1px 3px rgba(0,0,0,0.05), 0 8px 24px -14px rgba(0,0,0,0.14)',
      },
      borderRadius: { xl: '0.9rem', '2xl': '1.25rem' },
    },
  },
  plugins: [],
};

export default config;
