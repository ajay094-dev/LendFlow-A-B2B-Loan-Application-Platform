/** @type {import('tailwindcss').Config} */
const defaultTheme = require('tailwindcss/defaultTheme');
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
    "./public/index.html",
  ],
  theme: {
    extend: {
      // 1. Define the Font Family
      fontFamily: {
        sans: ['Inter', ...defaultTheme.fontFamily.sans],
      },
      // 2. Define the Color Palette
      colors: {
        brand: {
          primary: 'rgba(89, 79, 238, 1)', // The main violet/purple color
          secondary: 'rgb(138, 66, 213)',
        },
        text: {
          primary: 'rgb(15, 15, 15)',    // Primary dark text
          secondary: 'rgb(99, 99, 99)', // Lighter gray text
        },
        surface: {
          light: 'hsl(0, 0%, 100%)',   // White background
          medium: 'rgb(250, 250, 250)', // Off-white
          dark: 'rgb(227, 227, 227)',   // Gray for borders/dividers
        },
      },
      // 3. Define Spacing, Radius, etc. for consistency
      borderRadius: {
        'lg': '12px', // Larger, modern border radius
      },
      gap: {
        '180': '180px', // Custom gap from the CSS
      },
      animation: {
        'marquee': 'marquee 20s linear infinite',
        'marquee-reverse': 'marquee-reverse 20s linear infinite',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          // FIX: Change this value from -100% to -50%
          '100%': { transform: 'translateX(-50%)' },
        },
        'marquee-reverse': {
          // FIX: Change this value from -100% to -50%
          '0%': { transform: 'translateX(-50%)' },
          '100%': { transform: 'translateX(0%)' },
        }
      },
    },
  },
  plugins: [],
}

