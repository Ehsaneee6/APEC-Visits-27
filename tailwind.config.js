/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        void: "#04030a",
        apec: "#d71f2f",
        crimson: "#ef4444",
        steel: "#9ca3af",
      },
      fontFamily: {
        display: ['"Exo 2"', "system-ui", "sans-serif"],
        body: ['"Rajdhani"', "system-ui", "sans-serif"],
        mono: ['"Share Tech Mono"', "ui-monospace", "monospace"],
      },
    },
  },
  plugins: [],
};