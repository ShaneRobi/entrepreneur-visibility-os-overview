import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0f172a",
        steel: "#1f2937",
        mist: "#e2e8f0",
        accent: "#0ea5e9",
        sunrise: "#f97316",
      },
      boxShadow: {
        panel: "0 12px 30px -18px rgba(15,23,42,0.55)",
      },
      animation: {
        "fade-in": "fadeIn 0.45s ease-out",
      },
      keyframes: {
        fadeIn: {
          from: { opacity: "0", transform: "translateY(8px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [],
} satisfies Config;
