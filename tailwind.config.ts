import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: "#3155EF",
          50: "#EEF2FF",
          100: "#DCE3FF",
          500: "#3155EF",
          600: "#2748D6",
          700: "#1F3BB0",
        },
      },
      fontFamily: {
        serif: ["ui-serif", "Georgia", "serif"],
      },
    },
  },
  plugins: [],
};

export default config;
