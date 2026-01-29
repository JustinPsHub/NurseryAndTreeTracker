module.exports = {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        forest: {
          950: "rgb(var(--forest-950))",
          900: "rgb(var(--forest-900))",
          800: "rgb(var(--forest-800))",
          700: "rgb(var(--forest-700))",
          600: "rgb(var(--forest-600))"
        },
        clay: {
          700: "rgb(var(--clay-700))",
          600: "rgb(var(--clay-600))",
          500: "rgb(var(--clay-500))"
        },
        sun: {
          500: "rgb(var(--sun-500))",
          400: "rgb(var(--sun-400))"
        },
        cream: "rgb(var(--cream))",
        ink: "rgb(var(--ink))",
        mist: "rgb(var(--mist))"
      },
      fontFamily: {
        display: ['"Fraunces"', "serif"],
        body: ['"Space Grotesk"', "sans-serif"]
      },
      boxShadow: {
        card: "0 24px 50px rgba(15, 46, 34, 0.18)",
        soft: "0 12px 30px rgba(15, 46, 34, 0.12)"
      }
    }
  },
  plugins: []
};
