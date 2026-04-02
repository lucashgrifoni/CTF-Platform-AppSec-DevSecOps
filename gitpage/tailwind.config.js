/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        deep: '#0c124c',
        mist: '#d5d8dd',
        accent: '#08b98b',
        steel: '#5a6876',
        slate: '#7c8394',
      },
      fontFamily: {
        sans: ['Outfit', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
      },
      backgroundImage: {
        'radial-glow':
          'radial-gradient(ellipse 80% 50% at 50% -20%, rgba(8,185,139,0.25), transparent 55%)',
        'mesh-gradient':
          'radial-gradient(at 40% 20%, rgba(8,185,139,0.12) 0px, transparent 50%), radial-gradient(at 80% 0%, rgba(124,131,148,0.15) 0px, transparent 45%), radial-gradient(at 0% 50%, rgba(12,18,76,0.9) 0px, transparent 50%)',
      },
      boxShadow: {
        glow: '0 0 60px -12px rgba(8,185,139,0.45)',
        'glow-sm': '0 0 24px -8px rgba(8,185,139,0.35)',
        card: '0 25px 50px -12px rgba(0,0,0,0.45)',
      },
      animation: {
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        float: 'float 6s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
      },
    },
  },
  plugins: [],
};
