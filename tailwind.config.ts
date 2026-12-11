import type { Config } from "tailwindcss";

/**
 * DDL 2.0 — "Editorial Precision"
 *
 * Palettes are generated, not hand-picked: neutrals are tinted 8% toward the
 * brand navy so nothing looks dead grey; every ramp is perceptually even so
 * borders, fills and text stay consistent in light *and* dark.
 */

const ink = {
  25: "#F2F5FA", 50: "#E7EDF5", 100: "#D9E2EF", 200: "#C7D4E8", 300: "#9AB2D6",
  400: "#678BC1", 500: "#4B6FA5", 600: "#39557F", 700: "#293D5B", 800: "#1B283C",
  900: "#111A27", 950: "#0A0F17",
};
const brass = { 50: "#F9F5EE", 100: "#F1E9DA", 200: "#E3D2B5", 300: "#D6BC8F", 400: "#C5A163", 500: "#B18841", 600: "#957337", 700: "#7B5E2D" };
const jade = { 50: "#EAF8F3", 100: "#D0F0E5", 300: "#51C89C", 500: "#319B74", 600: "#288060", 700: "#20654B" };
const amber = { 50: "#FDF4EA", 100: "#FBE6D0", 300: "#F19E4B", 500: "#EE851B", 600: "#D17010" };
const crimson = { 50: "#FBEEEF", 100: "#F7DEE0", 300: "#DA626A", 500: "#D03943", 600: "#B62B34" };

const config: Config = {
  darkMode: ["class"],
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Semantic tokens — resolve via CSS variables so light/dark swap without recompiling.
        canvas: "rgb(var(--canvas) / <alpha-value>)",
        surface: "rgb(var(--surface) / <alpha-value>)",
        raised: "rgb(var(--raised) / <alpha-value>)",
        line: "rgb(var(--line) / <alpha-value>)",
        "line-strong": "rgb(var(--line-strong) / <alpha-value>)",
        body: "rgb(var(--body) / <alpha-value>)",
        muted: "rgb(var(--muted) / <alpha-value>)",
        heading: "rgb(var(--heading) / <alpha-value>)",
        brand: "rgb(var(--brand) / <alpha-value>)",
        "brand-fg": "rgb(var(--brand-fg) / <alpha-value>)",
        accent: "rgb(var(--accent) / <alpha-value>)",
        "accent-fg": "rgb(var(--accent-fg) / <alpha-value>)",
        focus: "rgb(var(--focus) / <alpha-value>)",

        ink, brass, jade, amber, crimson,

        // Back-compat aliases (v1/v2 pages still reference these)
        dinort: { navy: ink[900], navyLight: ink[800], gray50: ink[25], gray100: ink[50], gray200: ink[100], gray300: ink[200], gray500: ink[500], gray700: ink[700], gray900: ink[900] },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "Georgia", "serif"],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      fontSize: {
        // A real type scale, tuned for editorial density rather than defaults.
        "2xs": ["0.6875rem", { lineHeight: "1rem", letterSpacing: "0.06em" }],
        xs: ["0.75rem", { lineHeight: "1.125rem" }],
        sm: ["0.8125rem", { lineHeight: "1.375rem" }],
        base: ["0.9375rem", { lineHeight: "1.625rem" }],
        lg: ["1.0625rem", { lineHeight: "1.7rem" }],
        xl: ["1.25rem", { lineHeight: "1.75rem", letterSpacing: "-0.011em" }],
        "2xl": ["1.5rem", { lineHeight: "1.95rem", letterSpacing: "-0.017em" }],
        "3xl": ["1.9375rem", { lineHeight: "2.3rem", letterSpacing: "-0.022em" }],
        "4xl": ["2.5rem", { lineHeight: "2.75rem", letterSpacing: "-0.028em" }],
        "5xl": ["3.25rem", { lineHeight: "3.4rem", letterSpacing: "-0.034em" }],
        "6xl": ["4.25rem", { lineHeight: "4.3rem", letterSpacing: "-0.038em" }],
        "7xl": ["5.5rem", { lineHeight: "5.4rem", letterSpacing: "-0.042em" }],
        "8xl": ["7rem", { lineHeight: "6.7rem", letterSpacing: "-0.045em" }],
      },
      spacing: { 18: "4.5rem", 22: "5.5rem", 30: "7.5rem", 34: "8.5rem" },
      maxWidth: { prose: "68ch", shell: "1320px" },
      borderRadius: { xs: "6px", sm: "9px", md: "12px", lg: "16px", xl: "22px", "2xl": "28px", "3xl": "36px", button: "12px", card: "18px", modal: "26px", input: "12px" },
      boxShadow: {
        // Layered, low-contrast shadows — depth without the "floating card" look.
        hairline: "0 0 0 1px rgb(var(--line) / 0.9)",
        xs: "0 1px 2px rgb(10 15 23 / 0.04)",
        sm: "0 1px 2px rgb(10 15 23 / 0.05), 0 2px 6px -2px rgb(10 15 23 / 0.05)",
        md: "0 2px 4px rgb(10 15 23 / 0.04), 0 8px 20px -8px rgb(10 15 23 / 0.10)",
        lg: "0 4px 10px rgb(10 15 23 / 0.05), 0 18px 40px -16px rgb(10 15 23 / 0.14)",
        xl: "0 8px 22px rgb(10 15 23 / 0.07), 0 32px 70px -28px rgb(10 15 23 / 0.20)",
        "inner-line": "inset 0 0 0 1px rgb(var(--line) / 1)",
        glow: "0 0 0 3px rgb(var(--focus) / 0.16)",
      },
      transitionTimingFunction: {
        // One shared easing — every animation in the product uses it.
        editorial: "cubic-bezier(0.22, 0.61, 0.36, 1)",
        exit: "cubic-bezier(0.4, 0, 1, 1)",
      },
      animation: {
        "fade-in": "fadeIn .4s cubic-bezier(0.22,0.61,0.36,1) both",
        "slide-up": "slideUp .5s cubic-bezier(0.22,0.61,0.36,1) both",
        "scale-in": "scaleIn .35s cubic-bezier(0.22,0.61,0.36,1) both",
        "draw-line": "drawLine 1.1s cubic-bezier(0.22,0.61,0.36,1) both",
        "grow-bar": "growBar .8s cubic-bezier(0.22,0.61,0.36,1) both",
        shimmer: "shimmer 1.8s linear infinite",
        float: "float 7s ease-in-out infinite",
      },
      keyframes: {
        fadeIn: { from: { opacity: "0" }, to: { opacity: "1" } },
        slideUp: { from: { opacity: "0", transform: "translateY(14px)" }, to: { opacity: "1", transform: "translateY(0)" } },
        scaleIn: { from: { opacity: "0", transform: "scale(.975)" }, to: { opacity: "1", transform: "scale(1)" } },
        drawLine: { from: { strokeDashoffset: "1" }, to: { strokeDashoffset: "0" } },
        growBar: { from: { transform: "scaleX(0)" }, to: { transform: "scaleX(1)" } },
        shimmer: { from: { backgroundPosition: "-200% 0" }, to: { backgroundPosition: "200% 0" } },
        float: { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-8px)" } },
      },
      backgroundImage: {
        "grid-fade": "radial-gradient(circle at 50% 0%, rgb(var(--brand) / .07), transparent 62%)",
        "brass-line": "linear-gradient(90deg, transparent, rgb(197 161 99 / .55), transparent)",
      },
    },
  },
  plugins: [],
};
export default config;
