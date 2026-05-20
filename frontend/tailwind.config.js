/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        eldar: {
          bg: "#0f0a14",
          panel: "#17111f",
          deep: "#24172f",
          gold: "#d4af37",
          hp: "#b91c1c",
          heal: "#22c55e",
          arcane: "#38bdf8",
          mystic: "#7e22ce",
        },
      },
      fontFamily: {
        display: ["Cinzel", "serif"],
        body: ["Inter", "system-ui", "sans-serif"],
      },
      boxShadow: {
        gold: "0 0 18px rgba(212, 175, 55, 0.35)",
      },
      backgroundImage: {
        "runes":
          "radial-gradient(circle at 20% 20%, rgba(126, 34, 206, 0.15), transparent 40%), radial-gradient(circle at 80% 10%, rgba(56, 189, 248, 0.12), transparent 35%), radial-gradient(circle at 50% 80%, rgba(212, 175, 55, 0.08), transparent 40%)",
      },
    },
  },
  plugins: [],
};
