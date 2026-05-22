/**
 * =============================================================================
 * components/DetectionResult.tsx
 * =============================================================================
 * Rôle : Affiche l'image originale ou annotée avec les bounding boxes.
 *        Permet de basculer entre l'image originale et l'image annotée,
 *        et propose un bouton de téléchargement de l'image annotée.
 *
 * Props :
 *   - originalImage    : string — Image originale en base64
 *   - detectionResult  : DetectionResponse | null — Résultats de détection
 *   - isLoading        : boolean — true pendant l'inférence
 *
 * Fonctionnement :
 *   - Affiche un skeleton pendant le chargement
 *   - Bascule entre vue originale / annotée via un toggle
 *   - Affiche les statistiques rapides (nb objets, temps d'inférence)
 *   - Bouton de téléchargement de l'image annotée
 * =============================================================================
 */

"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { downloadAnnotatedImage } from "@/lib/api";
import type { DetectionResponse } from "@/lib/types";
import { CATEGORY_COLORS } from "@/lib/types";

// ---------------------------------------------------------------------------
// Types des props
// ---------------------------------------------------------------------------

interface DetectionResultProps {
  /** Image originale encodée en base64 */
  originalImage: string;
  /** Résultats de la détection (null si pas encore effectuée) */
  detectionResult: DetectionResponse | null;
  /** true pendant l'inférence YOLOv8 */
  isLoading: boolean;
}

// ---------------------------------------------------------------------------
// Composant
// ---------------------------------------------------------------------------

/**
 * Affiche l'image avec ou sans annotations, et les statistiques de détection.
 */
export default function DetectionResult({
  originalImage,
  detectionResult,
  isLoading,
}: DetectionResultProps) {
  /** Afficher l'image annotée (true) ou originale (false) */
  const [showAnnotated, setShowAnnotated] = useState(true);

  // Image à afficher selon le toggle
  const displayImage =
    showAnnotated && detectionResult?.annotated_image
      ? detectionResult.annotated_image
      : originalImage;

  // ---------------------------------------------------------------------------
  // Rendu — État de chargement (skeleton)
  // ---------------------------------------------------------------------------

  if (isLoading) {
    return (
      <div className="w-full rounded-2xl overflow-hidden bg-[#111118] border border-[#2a2a3a]">
        {/* Barre d'outils skeleton */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-[#2a2a3a]">
          <div className="h-4 w-32 rounded shimmer" />
          <div className="h-8 w-24 rounded-lg shimmer" />
        </div>

        {/* Image skeleton avec animation */}
        <div className="relative aspect-video w-full shimmer flex items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <svg className="w-10 h-10 text-gray-600 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            <p className="text-sm text-gray-500">Inférence YOLOv8s en cours...</p>
          </div>
        </div>

        {/* Stats skeleton */}
        <div className="grid grid-cols-3 gap-px bg-[#2a2a3a]">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-[#111118] p-4">
              <div className="h-3 w-16 rounded shimmer mb-2" />
              <div className="h-6 w-10 rounded shimmer" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // Rendu — Image sans résultats (avant détection)
  // ---------------------------------------------------------------------------

  if (!detectionResult) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full rounded-2xl overflow-hidden bg-[#111118] border border-[#2a2a3a]"
      >
        <div className="px-4 py-3 border-b border-[#2a2a3a]">
          <p className="text-sm text-gray-400">Image chargée — prête pour la détection</p>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={originalImage}
          alt="Image sélectionnée pour la détection"
          className="w-full object-contain max-h-[500px]"
        />
      </motion.div>
    );
  }

  // ---------------------------------------------------------------------------
  // Rendu — Résultats disponibles
  // ---------------------------------------------------------------------------

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full rounded-2xl overflow-hidden bg-[#111118] border border-[#2a2a3a]"
    >
      {/* Barre d'outils */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#2a2a3a] flex-wrap gap-2">
        <div className="flex items-center gap-2">
          {/* Toggle original / annoté */}
          {detectionResult.annotated_image && (
            <div className="flex items-center bg-[#1c1c28] rounded-lg p-0.5 border border-[#2a2a3a]">
              <button
                onClick={() => setShowAnnotated(false)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                  !showAnnotated
                    ? "bg-[#2a2a3a] text-white"
                    : "text-gray-500 hover:text-gray-300"
                }`}
                aria-pressed={!showAnnotated}
              >
                Original
              </button>
              <button
                onClick={() => setShowAnnotated(true)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                  showAnnotated
                    ? "bg-blue-600 text-white"
                    : "text-gray-500 hover:text-gray-300"
                }`}
                aria-pressed={showAnnotated}
              >
                Annoté
              </button>
            </div>
          )}
        </div>

        {/* Bouton téléchargement */}
        {detectionResult.annotated_image && (
          <button
            onClick={() =>
              downloadAnnotatedImage(
                detectionResult.annotated_image,
                `detection_${Date.now()}.png`
              )
            }
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#1c1c28] hover:bg-[#2a2a3a] border border-[#2a2a3a] text-gray-400 hover:text-gray-200 text-xs transition-all"
            aria-label="Télécharger l'image annotée"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Télécharger
          </button>
        )}
      </div>

      {/* Image principale */}
      <div className="relative">
        <AnimatePresence mode="wait">
          <motion.img
            key={showAnnotated ? "annotated" : "original"}
            src={displayImage}
            alt={showAnnotated ? "Image avec bounding boxes de détection" : "Image originale"}
            className="w-full object-contain max-h-[500px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          />
        </AnimatePresence>

        {/* Badge "Annoté" */}
        {showAnnotated && (
          <div className="absolute top-3 left-3 px-2 py-1 rounded-md bg-black/60 backdrop-blur-sm text-xs text-green-400 border border-green-500/30">
            ✓ Annoté
          </div>
        )}
      </div>

      {/* Statistiques rapides */}
      <div className="grid grid-cols-3 gap-px bg-[#2a2a3a]">
        {/* Nombre d'objets détectés */}
        <div className="bg-[#111118] p-4">
          <p className="text-xs text-gray-500 mb-1">Objets détectés</p>
          <p className="text-2xl font-bold text-white">{detectionResult.total_objects}</p>
        </div>

        {/* Temps d'inférence */}
        <div className="bg-[#111118] p-4">
          <p className="text-xs text-gray-500 mb-1">Temps d'inférence</p>
          <p className="text-2xl font-bold text-white">
            {detectionResult.inference_time_ms.toFixed(0)}
            <span className="text-sm font-normal text-gray-500 ml-1">ms</span>
          </p>
        </div>

        {/* Classes uniques */}
        <div className="bg-[#111118] p-4">
          <p className="text-xs text-gray-500 mb-1">Classes uniques</p>
          <p className="text-2xl font-bold text-white">
            {Object.keys(detectionResult.objects_by_class).length}
          </p>
        </div>
      </div>

      {/* Compteur par classe avec progress bars */}
      {Object.keys(detectionResult.objects_by_class).length > 0 && (
        <div className="p-4 border-t border-[#2a2a3a]">
          <p className="text-xs text-gray-500 mb-3">Répartition par classe</p>
          <div className="space-y-2">
            {Object.entries(detectionResult.objects_by_class)
              .sort(([, a], [, b]) => b - a)
              .map(([className, count]) => {
                // Déterminer la catégorie pour la couleur
                const detection = detectionResult.detections.find(
                  (d) => d.class_name === className
                );
                const category = detection?.category ?? "normal";
                const colors = CATEGORY_COLORS[category];
                const maxCount = Math.max(...Object.values(detectionResult.objects_by_class));
                const percentage = (count / maxCount) * 100;

                return (
                  <div key={className} className="flex items-center gap-3">
                    <span className="text-xs text-gray-400 w-24 truncate capitalize">{className}</span>
                    <div className="flex-1 h-1.5 bg-[#2a2a3a] rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${percentage}%` }}
                        transition={{ duration: 0.6, ease: "easeOut" }}
                        className="h-full rounded-full"
                        style={{ backgroundColor: colors.hex }}
                      />
                    </div>
                    <span className={`text-xs font-mono font-medium w-4 text-right ${colors.text}`}>
                      {count}
                    </span>
                  </div>
                );
              })}
          </div>
        </div>
      )}
    </motion.div>
  );
}
