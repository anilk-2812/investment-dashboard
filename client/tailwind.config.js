/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eef6f4",
          100: "#d3e9e3",
          500: "#0f6b58",
          600: "#0c5747",
          700: "#0a4839",
        },
      },
    },
  },
  plugins: [],
};
