/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eefbfb",
          100: "#d5f3f4",
          200: "#aee6e9",
          300: "#78d3d9",
          400: "#3fb6bf",
          500: "#219aa5",
          600: "#1a7c88",
          700: "#19636e",
          800: "#1a505a",
          900: "#19434c",
        },
      },
      fontFamily: {
        sans: [
          "Segoe UI",
          "Rubik",
          "Arial",
          "Helvetica Neue",
          "sans-serif",
        ],
      },
    },
  },
  plugins: [],
};
