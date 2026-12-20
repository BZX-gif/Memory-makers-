import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#11110f",
        paper: "#f3f1eb",
        chalk: "#faf9f5",
        stone: "#d8d4ca",
        muted: "#696760",
        cobalt: "#2447d8",
        /* Premium stage palette — champagne gold on obsidian with ivory type. */
        gold: {
          DEFAULT: "#c9a05a",
          light: "#e7c88a",
          deep: "#9a7738",
        },
        obsidian: "#0b0b0d",
        ivory: "#f4efe6",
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
        soft: "0 1px 2px rgba(17, 17, 15, 0.04), 0 10px 30px -14px rgba(17, 17, 15, 0.14)",
        lift: "0 2px 4px rgba(17, 17, 15, 0.05), 0 26px 52px -22px rgba(17, 17, 15, 0.28)",
        float: "0 4px 10px rgba(17, 17, 15, 0.05), 0 44px 88px -36px rgba(17, 17, 15, 0.32)",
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
