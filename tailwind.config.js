export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: '#299DD5',
        ink: '#1D1D1F',
        surface: '#FFFFFF',
        canvas: '#F5F5F7',
        muted: '#6E6E73',
        line: 'rgba(29,29,31,0.1)',
        glass: 'rgba(255,255,255,0.72)',
      },
      fontFamily: {
        display: ['Inter', 'SF Pro Display', 'Helvetica Neue', 'Arial', 'sans-serif'],
        sans: ['Inter', 'SF Pro Text', 'Helvetica Neue', 'Arial', 'sans-serif'],
      },
      letterSpacing: {
        cinematic: '0.24em',
        tightish: '-0.03em',
      },
      boxShadow: {
        glass: '0 8px 40px rgba(0,0,0,0.06)',
        soft: '0 2px 20px rgba(0,0,0,0.04)',
      },
      screens: {
        xs: '480px',
      },
    },
  },
  plugins: [],
}
