import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#12110f",
        paper: "#f4f1e9",
        chalk: "#faf9f5",
        stone: "#d8d4ca",
        muted: "#696760",
        cobalt: "#2447d8",
        /* Understated champagne against the warm ivory and obsidian palette. */
        gold: {
          DEFAULT: "#c7ad7c",
          light: "#dfcca5",
          deep: "#9a804d",
        },
        obsidian: "#111110",
        ivory: "#f4f1e9",
        warm: "#a39a8b",
      },
      fontFamily: {
        sans: ["Archivo Variable", "Arial", "sans-serif"],
        serif: ["Instrument Serif", "Georgia", "serif"],
      },
      letterSpacing: {
        tightest: "-0.065em",
      },
      maxWidth: {
        frame: "1600px",
      },
      transitionTimingFunction: {
        editorial: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
      boxShadow: {
        soft: "0 1px 2px rgba(18, 17, 15, 0.04)",
        lift: "0 8px 20px -16px rgba(18, 17, 15, 0.22)",
        float: "0 18px 40px -30px rgba(18, 17, 15, 0.28)",
      },
      keyframes: {
        marquee: {
          from: { transform: "translateX(0)" },
          to: { transform: "translateX(-50%)" },
        },
      },
      animation: {
        marquee: "marquee 28s linear infinite",
      },
    },
  },
  plugins: [],
} satisfies Config;
