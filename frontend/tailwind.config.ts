import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Bebas Neue"', 'cursive'],
        body:    ['"DM Sans"',    'sans-serif'],
        mono:    ['"DM Mono"',    'monospace'],
      },
      colors: {
        neon: { red:'#FF2D20', navy:'#0F1729', gold:'#FFD700', yellow:'#FFBE0B' },
        dark: { base:'#060810', surface:'#0D1117', card:'#111827', border:'rgba(255,255,255,0.06)' },
      },
      animation: {
        float:    'float 6s ease-in-out infinite',
        marquee:  'marquee 25s linear infinite',
        scan:     'scan 3.5s linear infinite',
      },
      keyframes: {
        float:   { '0%,100%':{ transform:'translateY(0)' }, '50%':{ transform:'translateY(-12px)' } },
        marquee: { '0%':{ transform:'translateX(0)' }, '100%':{ transform:'translateX(-50%)' } },
        scan:    { '0%':{ top:'0%' }, '100%':{ top:'100%' } },
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
}

export default config
