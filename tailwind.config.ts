import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        paper: '#f5f0e8',
        ink: '#1a1a1a',
        muted: '#888888',
        faded: '#aaaaaa',
        subtle: '#cccccc',
      },
      fontFamily: {
        serif: ['var(--font-noto-serif-jp)', 'Georgia', 'serif'],
        mono: ['var(--font-space-mono)', 'monospace'],
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      animation: {
        shimmer: 'shimmer 2s linear infinite',
      },
    },
  },
  plugins: [],
};

export default config;
