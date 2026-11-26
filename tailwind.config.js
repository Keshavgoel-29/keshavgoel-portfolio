export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Geist', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"Geist Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      keyframes: {
        rise: { '0%': { opacity: 0, transform: 'translateY(18px)' }, '100%': { opacity: 1, transform: 'none' } },
        blink: { '0%,49%': { opacity: 1 }, '50%,100%': { opacity: 0 } },
        scan: { '0%': { transform: 'translateY(-100%)' }, '100%': { transform: 'translateY(400%)' } },
        drift: { '0%,100%': { transform: 'translate(0,0)' }, '50%': { transform: 'translate(30px,-20px)' } },
        slidein: { '0%': { transform: 'translateX(100%)' }, '100%': { transform: 'none' } },
        fade: { '0%': { opacity: 0 }, '100%': { opacity: 1 } },
        grow: { '0%': { transform: 'scaleX(0)' }, '100%': { transform: 'scaleX(1)' } },
      },
      animation: {
        rise: 'rise .7s cubic-bezier(.2,.7,.2,1) both',
        blink: 'blink 1.1s step-end infinite',
        scan: 'scan 3.5s ease-in-out infinite',
        drift: 'drift 14s ease-in-out infinite',
        slidein: 'slidein .35s cubic-bezier(.2,.7,.2,1) both',
        fade: 'fade .25s ease-out both',
        grow: 'grow .9s cubic-bezier(.2,.7,.2,1) both',
      },
    },
  },
};
