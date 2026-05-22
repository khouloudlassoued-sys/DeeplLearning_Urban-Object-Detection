/**
 * =============================================================================
 * components/MetricsDashboard.tsx
 * =============================================================================
 * Rôle : Dashboard des métriques de performance du modèle YOLOv8s.
 *        Affiche les KPIs globaux (mAP, FPS), les améliorations par classe,
 *        et un graphique en barres des AP par classe via Recharts.
 *
 * Props : Aucune — les données sont chargées depuis l'API /metrics.
 *
 * Fonctionnement :
 *   - Charge les métriques au montage via useEffect
 *   - Affiche un skeleton pendant le chargement
 *   - Graphique Recharts avec code couleur par catégorie
 *   - Cartes KPI animées avec Framer Motion
 * =============================================================================
 */

"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { getMetrics } from "@/lib/api";
import type { ModelMetrics, ClassMetric } from "@/lib/types";
import { CATEGORY_COLORS, CATEGORY_LABELS } from "@/lib/types";

// ---------------------------------------------------------------------------
// Composant principal
// ---------------------------------------------------------------------------

/**
 * Dashboard complet des métriques du modèle YOLOv8s fine-tuné sur BDD100K.
 */
export default function MetricsDashboard() {
  /** Métriques chargées depuis l'API */
  const [metrics, setMetrics] = useState<ModelMetrics | null>(null);

  /** État de chargement */
  const [isLoading, setIsLoading] = useState(true);

  /** Message d'erreur si l'API est indisponible */
  const [error, setError] = useState<string | null>(null);

  // ---------------------------------------------------------------------------
  // Chargement des métriques
  // ---------------------------------------------------------------------------

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        setIsLoading(true);
        const data = await getMetrics();
        setMetrics(data);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Impossible de charger les métriques"
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchMetrics();
  }, []);

  // ---------------------------------------------------------------------------
  // Rendu — Chargement
  // ---------------------------------------------------------------------------

  if (isLoading) {
    return (
      <div className="space-y-6">
        {/* KPI skeletons */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="rounded-2xl bg-[#111118] border border-[#2a2a3a] p-5">
              <div className="h-3 w-20 rounded shimmer mb-3" />
              <div className="h-8 w-16 rounded shimmer mb-2" />
              <div className="h-2 w-24 rounded shimmer" />
            </div>
          ))}
        </div>
        {/* Graphique skeleton */}
        <div className="rounded-2xl bg-[#111118] border border-[#2a2a3a] p-5">
          <div className="h-4 w-40 rounded shimmer mb-6" />
          <div className="h-64 rounded shimmer" />
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // Rendu — Erreur
  // ---------------------------------------------------------------------------

  if (error || !metrics) {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-4">
        <div className="w-16 h-16 rounded-2xl bg-red-500/10 flex items-center justify-center">
          <svg className="w-8 h-8 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <p className="text-gray-400 text-sm">{error ?? "Erreur inconnue"}</p>
        <p className="text-gray-600 text-xs">Vérifiez que l'API FastAPI est démarrée sur le port 8000</p>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // Préparation des données pour Recharts
  // ---------------------------------------------------------------------------

  /** Données formatées pour le graphique en barres */
  const chartData = metrics.classes.map((cls: ClassMetric) => ({
    name: cls.name,
    ap: cls.ap,
    category: cls.category,
    color: CATEGORY_COLORS[cls.category].hex,
  }));

  // ---------------------------------------------------------------------------
  // Rendu — Dashboard complet
  // ---------------------------------------------------------------------------

  return (
    <div className="space-y-6">
      {/* ================================================================
          SECTION 1 — KPIs globaux
          ================================================================ */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* mAP@0.5 v1 */}
        <KpiCard
          label="mAP@0.5 (v1)"
          value={`${metrics.map50}%`}
          subtitle="Baseline — BDD100K"
          icon="📊"
          delay={0}
          color="text-gray-300"
        />

        {/* mAP@0.5 v2 */}
        <KpiCard
          label="mAP@0.5 (v2)"
          value={`${metrics.map50_v2}%`}
          subtitle={`+${(metrics.map50_v2 - metrics.map50).toFixed(1)}% vs v1`}
          icon="📈"
          delay={0.1}
          color="text-green-400"
        />

        {/* FPS */}
        <KpiCard
          label="FPS"
          value={`${metrics.fps}`}
          subtitle="Temps réel ✓"
          icon="⚡"
          delay={0.2}
          color="text-blue-400"
        />

        {/* Dataset */}
        <KpiCard
          label="Dataset"
          value="100K"
          subtitle="Images BDD100K"
          icon="🗂️"
          delay={0.3}
          color="text-purple-400"
        />
      </div>

      {/* ================================================================
          SECTION 2 — Graphique AP par classe
          ================================================================ */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="rounded-2xl bg-[#111118] border border-[#2a2a3a] p-5"
      >
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="text-sm font-medium text-gray-300">Average Precision par classe</h3>
            <p className="text-xs text-gray-600 mt-0.5">AP@0.5 — Modèle YOLOv8s fine-tuné</p>
          </div>
          {/* Légende */}
          <div className="flex items-center gap-3">
            {(["critical", "rare", "normal"] as const).map((cat) => (
              <div key={cat} className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: CATEGORY_COLORS[cat].hex }} />
                <span className="text-xs text-gray-500">{CATEGORY_LABELS[cat]}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Graphique Recharts */}
        <ResponsiveContainer width="100%" height={260}>
          <BarChart
            data={chartData}
            margin={{ top: 5, right: 10, left: -10, bottom: 5 }}
            barSize={28}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#2a2a3a"
              vertical={false}
            />
            <XAxis
              dataKey="name"
              tick={{ fill: "#6b7280", fontSize: 11 }}
              axisLine={{ stroke: "#2a2a3a" }}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: "#6b7280", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              domain={[0, 60]}
              tickFormatter={(v: number) => `${v}%`}
            />
            <Tooltip
              content={<CustomTooltip />}
              cursor={{ fill: "rgba(255,255,255,0.03)" }}
            />
            <Bar dataKey="ap" radius={[4, 4, 0, 0]}>
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} fillOpacity={0.85} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </motion.div>

      {/* ================================================================
          SECTION 3 — Améliorations classes rares (v1 → v2)
          ================================================================ */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="rounded-2xl bg-[#111118] border border-[#2a2a3a] p-5"
      >
        <h3 className="text-sm font-medium text-gray-300 mb-1">
          Améliorations v1 → v2 (classes rares)
        </h3>
        <p className="text-xs text-gray-600 mb-4">
          Gains obtenus après fine-tuning sur les classes sous-représentées
        </p>

        <div className="space-y-3">
          {Object.entries(metrics.improvements).map(([className, improvement], i) => (
            <motion.div
              key={className}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 + i * 0.1 }}
              className="flex items-center gap-4"
            >
              <span className="text-sm text-gray-400 capitalize w-28">{className}</span>
              <div className="flex-1 h-2 bg-[#2a2a3a] rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min((improvement / 30) * 100, 100)}%` }}
                  transition={{ duration: 0.8, delay: 0.6 + i * 0.1, ease: "easeOut" }}
                  className="h-full rounded-full bg-orange-500"
                />
              </div>
              <span className="text-sm font-mono font-semibold text-orange-400 w-14 text-right">
                +{improvement}%
              </span>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* ================================================================
          SECTION 4 — Tableau AP par classe
          ================================================================ */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="rounded-2xl bg-[#111118] border border-[#2a2a3a] overflow-hidden"
      >
        <div className="px-5 py-3 border-b border-[#2a2a3a]">
          <h3 className="text-sm font-medium text-gray-300">Détail par classe</h3>
        </div>
        <table className="w-full text-sm" aria-label="Métriques par classe">
          <thead>
            <tr className="border-b border-[#2a2a3a]">
              <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Classe</th>
              <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Catégorie</th>
              <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">AP@0.5</th>
              <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Barre</th>
            </tr>
          </thead>
          <tbody>
            {metrics.classes.map((cls: ClassMetric, i: number) => {
              const colors = CATEGORY_COLORS[cls.category];
              return (
                <motion.tr
                  key={cls.name}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.6 + i * 0.05 }}
                  className="border-b border-[#1c1c28] hover:bg-[#16161f] transition-colors"
                >
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full" style={{ backgroundColor: colors.hex }} />
                      <span className="text-gray-200 capitalize">{cls.name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3">
                    <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${colors.badge}`}>
                      {CATEGORY_LABELS[cls.category]}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <span className={`text-sm font-mono font-semibold ${colors.text}`}>
                      {cls.ap.toFixed(1)}%
                    </span>
                  </td>
                  <td className="px-5 py-3 w-40">
                    <div className="h-1.5 bg-[#2a2a3a] rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${(cls.ap / 60) * 100}%` }}
                        transition={{ duration: 0.8, delay: 0.7 + i * 0.05 }}
                        className="h-full rounded-full"
                        style={{ backgroundColor: colors.hex }}
                      />
                    </div>
                  </td>
                </motion.tr>
              );
            })}
          </tbody>
        </table>
      </motion.div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Sous-composants
// ---------------------------------------------------------------------------

/**
 * Carte KPI animée pour les métriques globales.
 */
function KpiCard({
  label,
  value,
  subtitle,
  icon,
  delay,
  color,
}: {
  label: string;
  value: string;
  subtitle: string;
  icon: string;
  delay: number;
  color: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="rounded-2xl bg-[#111118] border border-[#2a2a3a] p-5 hover:border-[#3a3a4a] transition-colors"
    >
      <div className="flex items-start justify-between mb-3">
        <span className="text-xs text-gray-500 font-medium">{label}</span>
        <span className="text-lg" aria-hidden="true">{icon}</span>
      </div>
      <p className={`text-3xl font-bold ${color} mb-1`}>{value}</p>
      <p className="text-xs text-gray-600">{subtitle}</p>
    </motion.div>
  );
}

/**
 * Tooltip personnalisé pour le graphique Recharts.
 */
function CustomTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ value: number; payload: { category: string; color: string } }>;
  label?: string;
}) {
  if (!active || !payload || payload.length === 0) return null;

  const data = payload[0];
  const category = data.payload.category as keyof typeof CATEGORY_COLORS;
  const colors = CATEGORY_COLORS[category];

  return (
    <div className="bg-[#1c1c28] border border-[#2a2a3a] rounded-xl px-3 py-2.5 shadow-xl">
      <p className="text-xs text-gray-400 capitalize mb-1">{label}</p>
      <p className={`text-sm font-bold ${colors.text}`}>
        AP : {data.value.toFixed(1)}%
      </p>
      <span className={`inline-flex px-1.5 py-0.5 rounded text-xs mt-1 ${colors.badge}`}>
        {CATEGORY_LABELS[category]}
      </span>
    </div>
  );
}
