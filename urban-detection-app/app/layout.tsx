/**
 * =============================================================================
 * app/layout.tsx
 * =============================================================================
 * Rôle : Layout racine de l'application Next.js 14.
 *        Configure le dark mode, les métadonnées SEO, les polices Google,
 *        et enveloppe toute l'application dans un fond sombre cohérent.
 *
 * Fonctionnement :
 *   - Applique la classe "dark" sur <html> pour activer le thème sombre Tailwind
 *   - Charge la police Inter depuis Google Fonts
 *   - Définit les métadonnées du projet académique
 * =============================================================================
 */

import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

// Configuration de la police Inter (variable CSS pour Tailwind)
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

/** Métadonnées SEO de l'application */
export const metadata: Metadata = {
  title: "Urban Object Detection — YOLOv8s BDD100K",
  description:
    "Application de détection et classification d'objets urbains pour la conduite autonome. " +
    "Modèle YOLOv8s fine-tuné sur BDD100K — Projet Deep Learning 4ème INFO, UPS.",
  keywords: [
    "YOLOv8",
    "détection objets",
    "conduite autonome",
    "BDD100K",
    "deep learning",
    "computer vision",
  ],
  authors: [{ name: "Université Polytechnique de Sfax — 4ème INFO" }],
};

/**
 * Layout racine — enveloppe toutes les pages de l'application.
 *
 * @param children - Contenu de la page courante
 */
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    // Classe "dark" forcée pour activer le thème sombre Tailwind
    <html lang="fr" className="dark">
      <body
        className={`
          ${inter.variable}
          font-sans
          bg-[#0a0a0f]
          text-gray-100
          antialiased
          min-h-screen
        `}
      >
        {/* Fond avec effet de grille subtile */}
        <div
          className="fixed inset-0 pointer-events-none"
          style={{
            backgroundImage: `
              linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)
            `,
            backgroundSize: "40px 40px",
          }}
          aria-hidden="true"
        />

        {/* Contenu principal */}
        <div className="relative z-10">{children}</div>
      </body>
    </html>
  );
}
