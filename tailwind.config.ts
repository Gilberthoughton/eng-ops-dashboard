import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Semantic surface palette for the dashboard's dark UI.
        surface: {
          DEFAULT: "#0f1419",
          raised: "#161b22",
          overlay: "#1c2430",
          border: "#26303d",
        },
        brand: {
          DEFAULT: "#3b82f6",
          muted: "#1d4ed8",
        },
        status: {
          success: "#22c55e",
          warning: "#f59e0b",
          danger: "#ef4444",
          info: "#38bdf8",
          neutral: "#94a3b8",
        },
      },
      fontFamily: {
        sans: [
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "Helvetica",
          "Arial",
          "sans-serif",
        ],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
    },
  },
  plugins: [],
};

export default config;
