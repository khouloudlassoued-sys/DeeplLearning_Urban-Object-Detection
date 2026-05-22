/**
 * =============================================================================
 * components/DetectionTable.tsx
 * =============================================================================
 * Rôle : Tableau interactif affichant toutes les détections avec leurs
 *        métadonnées. Permet de filtrer par classe et par catégorie,
 *        et affiche un code couleur selon la criticité.
 *
 * Props :
 *   - detections      : Detection[] — Liste des objets détectés
 *   - objectsByClass  : Record<string, number> — Compteur par classe
 *
 * Fonctionnement :
 *   - Filtre les détections par classe sélectionnée
 *   - Trie par confiance décroissante par défaut
 *   - Affiche les badges colorés selon la catégorie (critique/rare/normal)
 *   - Affiche les coordonnées bbox formatées
 * =============================================================================
 */

"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { Detection, ClassFilter } from "@/lib/types";
import { CATEGORY_COLORS, CATEGORY_LABELS } from "@/lib/types";

// ---------------------------------------------------------------------------
// Types des props
// ---------------------------------------------------------------------------

interface DetectionTableProps {
  /** Liste complète des détections */
  detections: Detection[];
  /** Nombre d'objets par classe */
  objectsByClass: Record<string, number>;
}

// ---------------------------------------------------------------------------
// Composant
// ---------------------------------------------------------------------------

/**
 * Tableau filtrable des détections avec code couleur par catégorie.
 */
export default function DetectionTable({
  detections,
  objectsByClass,
}: DetectionTableProps) {
  /** Filtre de classe actif ("all" = toutes les classes) */
  const [activeFilter, setActiveFilter] = useState<ClassFilter>("all");

  /** Colonne de tri actuelle */
  const [sortBy, setSortBy] = useState<"confidence" | "class_name" | "category">("confidence");

  /** Ordre de tri */
  const [sortAsc, setSortAsc] = useState(false);

  // ---------------------------------------------------------------------------
  // Calcul des classes disponibles pour les filtres
  // ---------------------------------------------------------------------------

  /** Liste unique des classes présentes dans les détections */
  const availableClasses = useMemo(() => {
    const classes = [...new Set(detections.map((d) => d.class_name))];
    return classes.sort();
  }, [detections]);

  // ---------------------------------------------------------------------------
  // Filtrage et tri des détections
  // ---------------------------------------------------------------------------

  /** Détections filtrées et triées */
  const filteredDetections = useMemo(() => {
    let result = activeFilter === "all"
      ? detections
      : detections.filter((d) => d.class_name === activeFilter);

    // Tri
    result = [...result].sort((a, b) => {
      let comparison = 0;
      if (sortBy === "confidence") {
        comparison = a.confidence - b.confidence;
      } else if (sortBy === "class_name") {
        comparison = a.class_name.localeCompare(b.class_name);
      } else if (sortBy === "category") {
        const order = { critical: 0, rare: 1, normal: 2 };
        comparison = order[a.category] - order[b.category];
      }
      return sortAsc ? comparison : -comparison;
    });

    return result;
  }, [detections, activeFilter, sortBy, sortAsc]);

  // ---------------------------------------------------------------------------
  // Handler de tri
  // ---------------------------------------------------------------------------

  /**
   * Change la colonne de tri ou inverse l'ordre si déjà sélectionnée.
   *
   * @param column - Colonne sur laquelle trier
   */
  const handleSort = (column: typeof sortBy) => {
    if (sortBy === column) {
      setSortAsc((prev) => !prev);
    } else {
      setSortBy(column);
      setSortAsc(false);
    }
  };

  // ---------------------------------------------------------------------------
  // Rendu
  // ---------------------------------------------------------------------------

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full rounded-2xl overflow-hidden bg-[#111118] border border-[#2a2a3a]"
    >
      {/* En-tête du tableau */}
      <div className="px-4 py-3 border-b border-[#2a2a3a] flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-2">
          <svg className="w-4 h-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
          <h3 className="text-sm font-medium text-gray-300">
            Résultats de détection
          </h3>
          <span className="px-2 py-0.5 rounded-full bg-[#1c1c28] text-xs text-gray-500 border border-[#2a2a3a]">
            {filteredDetections.length} / {detections.length}
          </span>
        </div>

        {/* Légende des catégories */}
        <div className="flex items-center gap-3">
          {(["critical", "rare", "normal"] as const).map((cat) => (
            <div key={cat} className="flex items-center gap-1.5">
              <div
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: CATEGORY_COLORS[cat].hex }}
              />
              <span className="text-xs text-gray-500">{CATEGORY_LABELS[cat]}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Filtres par classe */}
      <div className="px-4 py-2.5 border-b border-[#2a2a3a] flex items-center gap-2 overflow-x-auto">
        <span className="text-xs text-gray-600 flex-shrink-0">Filtrer :</span>

        {/* Bouton "Toutes" */}
        <button
          onClick={() => setActiveFilter("all")}
          className={`flex-shrink-0 px-3 py-1 rounded-full text-xs font-medium transition-all ${
            activeFilter === "all"
              ? "bg-gray-600 text-white"
              : "bg-[#1c1c28] text-gray-500 hover:text-gray-300 border border-[#2a2a3a]"
          }`}
        >
          Toutes ({detections.length})
        </button>

        {/* Bouton par classe */}
        {availableClasses.map((className) => {
          const det = detections.find((d) => d.class_name === className);
          const category = det?.category ?? "normal";
          const colors = CATEGORY_COLORS[category];
          const count = objectsByClass[className] ?? 0;

          return (
            <button
              key={className}
              onClick={() => setActiveFilter(className as ClassFilter)}
              className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium transition-all border ${
                activeFilter === className
                  ? `${colors.bg} ${colors.text} ${colors.border}`
                  : "bg-[#1c1c28] text-gray-500 hover:text-gray-300 border-[#2a2a3a]"
              }`}
            >
              <span className="capitalize">{className}</span>
              <span className="opacity-70">({count})</span>
            </button>
          );
        })}
      </div>

      {/* Tableau */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm" role="table" aria-label="Tableau des détections">
          {/* En-têtes de colonnes */}
          <thead>
            <tr className="border-b border-[#2a2a3a]">
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-10">
                #
              </th>

              {/* Colonne Classe — triable */}
              <th className="px-4 py-3 text-left">
                <button
                  onClick={() => handleSort("class_name")}
                  className="flex items-center gap-1 text-xs font-medium text-gray-500 uppercase tracking-wider hover:text-gray-300 transition-colors"
                >
                  Classe
                  <SortIcon active={sortBy === "class_name"} asc={sortAsc} />
                </button>
              </th>

              {/* Colonne Catégorie — triable */}
              <th className="px-4 py-3 text-left">
                <button
                  onClick={() => handleSort("category")}
                  className="flex items-center gap-1 text-xs font-medium text-gray-500 uppercase tracking-wider hover:text-gray-300 transition-colors"
                >
                  Catégorie
                  <SortIcon active={sortBy === "category"} asc={sortAsc} />
                </button>
              </th>

              {/* Colonne Confiance — triable */}
              <th className="px-4 py-3 text-left">
                <button
                  onClick={() => handleSort("confidence")}
                  className="flex items-center gap-1 text-xs font-medium text-gray-500 uppercase tracking-wider hover:text-gray-300 transition-colors"
                >
                  Confiance
                  <SortIcon active={sortBy === "confidence"} asc={sortAsc} />
                </button>
              </th>

              {/* Coordonnées bbox */}
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Bounding Box (x1, y1, x2, y2)
              </th>

              {/* Dimensions */}
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Dimensions
              </th>
            </tr>
          </thead>

          {/* Corps du tableau */}
          <tbody>
            <AnimatePresence>
              {filteredDetections.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-gray-600 text-sm">
                    Aucune détection pour ce filtre
                  </td>
                </tr>
              ) : (
                filteredDetections.map((detection, index) => {
                  const colors = CATEGORY_COLORS[detection.category];
                  const confidencePct = (detection.confidence * 100).toFixed(1);

                  return (
                    <motion.tr
                      key={detection.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 10 }}
                      transition={{ delay: index * 0.03 }}
                      className="border-b border-[#1c1c28] hover:bg-[#16161f] transition-colors"
                    >
                      {/* Index */}
                      <td className="px-4 py-3 text-xs text-gray-600 font-mono">
                        {String(index + 1).padStart(2, "0")}
                      </td>

                      {/* Classe */}
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div
                            className="w-2 h-2 rounded-full flex-shrink-0"
                            style={{ backgroundColor: colors.hex }}
                          />
                          <span className="text-sm text-gray-200 capitalize font-medium">
                            {detection.class_name}
                          </span>
                        </div>
                      </td>

                      {/* Catégorie — badge coloré */}
                      <td className="px-4 py-3">
                        <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${colors.badge}`}>
                          {CATEGORY_LABELS[detection.category]}
                        </span>
                      </td>

                      {/* Confiance — barre de progression */}
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-1.5 bg-[#2a2a3a] rounded-full overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all"
                              style={{
                                width: `${detection.confidence * 100}%`,
                                backgroundColor: colors.hex,
                              }}
                            />
                          </div>
                          <span className={`text-xs font-mono font-medium ${colors.text}`}>
                            {confidencePct}%
                          </span>
                        </div>
                      </td>

                      {/* Coordonnées bbox */}
                      <td className="px-4 py-3">
                        <span className="text-xs font-mono text-gray-500">
                          ({detection.bbox.x1.toFixed(0)}, {detection.bbox.y1.toFixed(0)},{" "}
                          {detection.bbox.x2.toFixed(0)}, {detection.bbox.y2.toFixed(0)})
                        </span>
                      </td>

                      {/* Dimensions */}
                      <td className="px-4 py-3">
                        <span className="text-xs font-mono text-gray-500">
                          {detection.bbox.width.toFixed(0)} × {detection.bbox.height.toFixed(0)} px
                        </span>
                      </td>
                    </motion.tr>
                  );
                })
              )}
            </AnimatePresence>
          </tbody>
        </table>
      </div>

      {/* Pied de tableau — résumé */}
      {filteredDetections.length > 0 && (
        <div className="px-4 py-3 border-t border-[#2a2a3a] flex items-center justify-between">
          <p className="text-xs text-gray-600">
            {filteredDetections.length} détection{filteredDetections.length > 1 ? "s" : ""} affichée{filteredDetections.length > 1 ? "s" : ""}
          </p>
          <div className="flex items-center gap-4">
            {(["critical", "rare", "normal"] as const).map((cat) => {
              const count = filteredDetections.filter((d) => d.category === cat).length;
              if (count === 0) return null;
              return (
                <div key={cat} className="flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: CATEGORY_COLORS[cat].hex }} />
                  <span className="text-xs text-gray-600">{count} {CATEGORY_LABELS[cat].toLowerCase()}{count > 1 ? "s" : ""}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </motion.div>
  );
}

// ---------------------------------------------------------------------------
// Sous-composant — Icône de tri
// ---------------------------------------------------------------------------

/**
 * Icône de tri affichant la direction (ascendant/descendant) ou neutre.
 *
 * @param active - true si cette colonne est la colonne de tri active
 * @param asc - true si le tri est ascendant
 */
function SortIcon({ active, asc }: { active: boolean; asc: boolean }) {
  return (
    <svg
      className={`w-3 h-3 transition-colors ${active ? "text-blue-400" : "text-gray-600"}`}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      aria-hidden="true"
    >
      {active ? (
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d={asc ? "M5 15l7-7 7 7" : "M19 9l-7 7-7-7"}
        />
      ) : (
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M7 16V4m0 0L3 8m4-4l4 4M17 8v12m0 0l4-4m-4 4l-4-4"
        />
      )}
    </svg>
  );
}
