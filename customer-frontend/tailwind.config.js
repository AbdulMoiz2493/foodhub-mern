/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#e63946",
        secondary: "#f4a261",
        dark: "#1d3557",
      }
    }
  },
  plugins: []
}
