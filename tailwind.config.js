/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        primary: {
          50: "#fff2ed",
          100: "#ffe6db",
          200: "#ffccb7",
          300: "#ffb393",
          400: "#ff996f",
          500: "#ff6633",
          600: "#e65c2e",
          700: "#cc5229",
          800: "#b34724",
          900: "#993d1f",
          950: "#80331a",
        },
        secondary: {
          50: "#f3e6ff",
          100: "#e6ccff",
          200: "#d4b3ff",
          300: "#c199ff",
          400: "#9966cc",
          500: "#663399",
          600: "#5c2e8a",
          700: "#52297a",
          800: "#47246b",
          900: "#3d1f5c",
          950: "#331a4d",
        },
      },
      fontFamily: {
        sans: [
          "Inter",
          "-apple-system",
          "BlinkMacSystemFont",
          '"Segoe UI"',
          "Roboto",
          "sans-serif",
        ],
      },
      animation: {
        "fade-in": "fadeIn 0.5s ease-in-out",
        "slide-up": "slideUp 0.3s ease-out",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { transform: "translateY(20px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
      },
    },
  },
  plugins: [],
};
