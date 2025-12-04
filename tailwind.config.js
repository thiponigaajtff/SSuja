/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./admin.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        serif: ['"Playfair Display"', 'serif'],
        sans: ['"Lato"', 'sans-serif'],
      },
      colors: {
        primary: {
          50: '#fdf2f8',
          100: '#fce7f3',
          500: '#ec4899', // Pink
          600: '#db2777',
          700: '#be185d',
          900: '#831843',
        },
        secondary: {
          500: '#eab308', // Goldish
          600: '#ca8a04',
        },
        accent: {
          500: '#06b6d4', // Cyan/Teal
        }
      }
    },
  },
  plugins: [],
}
