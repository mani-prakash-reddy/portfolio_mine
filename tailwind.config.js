export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#1a1a1a',
        secondary: '#2c2c2c',
        tertiary: '#3f3f3f',
        accent: '#00bcd4',
      },
      backgroundColor: {
        glass: 'rgba(44, 44, 44, 0.25)',
      },
      backdropFilter: {
        'glass': 'blur(16px)',
      },
    },
  },
  plugins: [],
}
