import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: { DEFAULT: "#0B1F3A", 800: "#13294B", 700: "#1B3760" },
        gold: { DEFAULT: "#C9A227", 400: "#D9B74A" },
      },
      borderRadius: { card: "14px" },
    },
  },
  plugins: [],
};
export default config;
