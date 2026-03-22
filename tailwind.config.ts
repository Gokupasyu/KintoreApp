import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#0f766e",
        surface: "#f8fafc"
      }
    }
  },
  plugins: []
} satisfies Config;
