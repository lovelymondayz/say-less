/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    // The dark token set of this project (DESIGN.md). No other colours exist.
    colors: {
      transparent: 'transparent',
      current: 'currentColor',
      bg: '#1C1815',
      surface: '#27211D',
      'surface-alt': '#332B26',
      border: '#453B34',
      'border-strong': '#8A7C6E',
      text: '#F6F0E6',
      'text-muted': '#BDB2A3',
      primary: '#F2C14E',
      'primary-hover': '#F6D076',
      'primary-active': '#DDAA33',
      'on-primary': '#1C1815',
      success: '#9CCB8C',
      danger: '#F29A8B',
    },
    extend: {
      fontFamily: {
        sans: ['"Inter Variable"', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Young Serif"', 'Georgia', 'serif'],
      },
      fontSize: {
        // The user's sentence on tablets and up. On phones it uses 2xl to 4xl.
        'sentence-sm': ['2.5rem', '3rem'],
        sentence: ['3rem', '3.5rem'],
        'sentence-lg': ['4rem', '4.5rem'],
      },
      borderRadius: {
        sm: '0.375rem',
        md: '0.5rem',
        lg: '0.75rem',
        xl: '1rem',
      },
      transitionDuration: { fast: '120ms', base: '200ms' },
      keyframes: {
        enter: { from: { opacity: '0', transform: 'translateY(8px)' } },
      },
      animation: { enter: 'enter 480ms ease-out both' },
    },
  },
  plugins: [],
}
