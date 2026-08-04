/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        char: {
          DEFAULT: '#211C18',
          soft: '#2C2620',
          muted: '#3A3228',
        },
        cream: {
          DEFAULT: '#FAF3E7',
          ticket: '#FFFDF8',
        },
        paprika: {
          DEFAULT: '#C1440E',
          dark: '#9E3509',
          soft: '#F3DCCB',
        },
        sage: {
          DEFAULT: '#5F7A52',
          soft: '#E1E8D8',
        },
        danger: {
          DEFAULT: '#C23B3B',
          soft: '#F6DCDC',
        },
        clay: {
          text: '#2A231D',
          muted: '#8A7A6B',
          line: '#E8DFD0',
        },
      },
      fontFamily: {
        display: ['var(--font-display)', 'serif'],
        body: ['var(--font-body)', 'sans-serif'],
        mono: ['var(--font-mono)', 'monospace'],
      },
      borderRadius: {
        ticket: '10px',
      },
      keyframes: {
        pulseDot: {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.5', transform: 'scale(1.4)' },
        },
        clip: {
          '0%': { transform: 'rotate(-8deg) translateY(-2px)' },
          '100%': { transform: 'rotate(-4deg) translateY(0)' },
        },
      },
      animation: {
        pulseDot: 'pulseDot 1.6s ease-in-out infinite',
        clip: 'clip 0.25s ease-out',
      },
    },
  },
  plugins: [],
};
