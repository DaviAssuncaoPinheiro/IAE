/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#F5F2EA',
        sunken: '#EDE9DF',
        line: { DEFAULT: '#DDD7C9', strong: '#C4BBA7' },
        ink: { DEFAULT: '#16181D', 2: '#474C57', 3: '#61656F', 950: '#0F1115', 900: '#16181D', 800: '#1F232A', 700: '#2B3039' },
        brand: { DEFAULT: '#0E5E57', hover: '#0A4B45', soft: '#DDEFEA', ink: '#0A4640', 300: '#7FC2B6' },
        marker: { DEFAULT: '#F6C453', soft: '#FCEFC7', ink: '#7A5200' },
        tutor: { DEFAULT: '#5B3FD1', soft: '#ECE8FB', ink: '#3F2A9E' },
        ok: { DEFAULT: '#1F7A45', soft: '#DFF2E6' },
        warn: { DEFAULT: '#8F5600', soft: '#FDF0D5' },
        bad: { DEFAULT: '#B4321F', soft: '#FBE6E1' },
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['"Instrument Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      fontSize: {
        '2xs': ['0.6875rem', { lineHeight: '1rem', letterSpacing: '0.04em' }],
      },
      borderRadius: { card: '14px' },
      boxShadow: {
        card: '0 1px 0 rgba(22,24,29,0.03), 0 1px 3px rgba(22,24,29,0.06)',
        lift: '0 2px 4px rgba(22,24,29,0.04), 0 12px 28px -8px rgba(22,24,29,0.16)',
        modal: '0 24px 64px -16px rgba(15,17,21,0.35), 0 2px 6px rgba(15,17,21,0.08)',
      },
      keyframes: {
        rise: { from: { opacity: '0', transform: 'translateY(6px)' }, to: { opacity: '1', transform: 'none' } },
        fade: { from: { opacity: '0' }, to: { opacity: '1' } },
        pop: { from: { opacity: '0', transform: 'scale(0.97) translateY(4px)' }, to: { opacity: '1', transform: 'none' } },
        blink: { '0%,100%': { opacity: '1' }, '50%': { opacity: '0.25' } },
      },
      animation: {
        rise: 'rise 320ms cubic-bezier(0.2, 0.7, 0.2, 1) both',
        fade: 'fade 200ms ease-out both',
        pop: 'pop 220ms cubic-bezier(0.2, 0.7, 0.2, 1) both',
        blink: 'blink 1.1s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
