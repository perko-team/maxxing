import type { Config } from "tailwindcss";

export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "var(--color-bg)",
        surface: "var(--color-surface)",
        border: "var(--color-border)",
        "border-input": "var(--color-border-input)",
        text: "var(--color-text)",
        muted: "var(--color-text-muted)",
        accent: "var(--color-accent)",
        "on-accent": "var(--color-on-accent)",
        danger: "var(--color-danger)",
        success: "var(--color-success)",
        warning: "var(--color-warning)",
      },
      fontFamily: { sans: ["var(--font-sans)"] },
      borderRadius: { sm: "6px", md: "10px", lg: "16px" },
      boxShadow: { card: "var(--shadow-card)", pop: "var(--shadow-pop)" },
      fontSize: {
        xs: ["12px", "16px"], sm: ["14px", "20px"], base: ["16px", "24px"],
        lg: ["20px", "28px"], xl: ["28px", "34px"], display: ["40px", "44px"],
      },
    },
  },
} satisfies Config;
