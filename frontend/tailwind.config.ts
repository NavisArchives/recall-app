import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Roboto", "Helvetica", "Arial", "sans-serif"],
        mono: ['"Roboto Mono"', "ui-monospace", "monospace"],
      },
      colors: {
        fg: "var(--fg)",
        "fg-muted": "var(--fg-muted)",
        "fg-faint": "var(--fg-faint)",
        accent: "var(--accent)",
        "accent-soft": "var(--accent-soft)",
        "accent-tint": "var(--accent-tint)",
        line: "var(--line)",
        "line-soft": "var(--line-soft)",
      },
      borderRadius: {
        card: "var(--radius-card)",
      },
      height: {
        header: "var(--header-h)",
      },
      minHeight: {
        content: "calc(100vh - var(--header-h))",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;
