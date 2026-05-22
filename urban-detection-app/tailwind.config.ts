/**
 * =============================================================================
 * tailwind.config.ts
 * =============================================================================
 * Rôle : Configuration TailwindCSS avec thème sombre personnalisé,
 *        animations custom et couleurs du projet de détection urbaine.
 * =============================================================================
 */

import type { Config } from "tailwindcss";

const config: Config = {
  // Activer le dark mode via la classe "dark" sur <html>
  darkMode: ["class"],

  // Chemins des fichiers à scanner pour les classes Tailwind
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],

  theme: {
    extend: {
      // Palette de couleurs personnalisée pour le projet
      colors: {
        // Fond principal de l'application (dark mode)
        background: {
          DEFAULT: "#0a0a0f",
          secondary: "#111118",
          card: "#16161f",
          hover: "#1c1c28",
        },
        // Couleurs des catégories de détection
        detection: {
          critical: "#ef4444",    // Rouge — person, traffic light, traffic sign
          rare: "#f97316",        // Orange — rider, bus, motor
          normal: "#3b82f6",      // Bleu — car, truck, bike
        },
        // Bordures et séparateurs
        border: {
          DEFAULT: "#2a2a3a",
          light: "#3a3a4a",
        },
      },

      // Animations personnalisées
      animation: {
        "fade-in": "fadeIn 0.3s ease-in-out",
        "slide-up": "slideUp 0.4s ease-out",
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "bbox-appear": "bboxAppear 0.5s ease-out forwards",
        "shimmer": "shimmer 2s linear infinite",
      },

      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        bboxAppear: {
          "0%": { opacity: "0", transform: "scale(0.95)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },

      // Polices personnalisées
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "Fira Code", "monospace"],
      },

      // Ombres personnalisées pour les cartes
      boxShadow: {
        card: "0 4px 24px rgba(0, 0, 0, 0.4)",
        "card-hover": "0 8px 32px rgba(0, 0, 0, 0.6)",
        glow: "0 0 20px rgba(59, 130, 246, 0.3)",
        "glow-red": "0 0 20px rgba(239, 68, 68, 0.3)",
        "glow-orange": "0 0 20px rgba(249, 115, 22, 0.3)",
      },

      // Arrière-plans avec dégradés
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-dark": "linear-gradient(135deg, #0a0a0f 0%, #111118 100%)",
        "shimmer-gradient":
          "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.05) 50%, transparent 100%)",
      },
    },
  },

  plugins: [],
};

export default config;
