/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // 设计文档 §11.1 色板
        bg: '#0a0a0a',
        ink: '#e5e5e5',
        accent: '#00ff9d',
        warn: '#ff6b6b',
        danger: '#ff003c',
        info: '#4ecdc4',
      },
      fontFamily: {
        ui: ['Inter', '"Noto Sans SC"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', '"Fira Code"', 'monospace'],
      },
      transitionDuration: {
        DEFAULT: '200ms',
      },
    },
  },
  plugins: [],
};
