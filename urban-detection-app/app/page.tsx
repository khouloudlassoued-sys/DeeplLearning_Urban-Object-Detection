/**
 * =============================================================================
 * app/page.tsx
 * =============================================================================
 * Rôle : Page principale de l'application de détection urbaine.
 *        Orchestre tous les composants : sidebar, uploader, résultats,
 *        tableau de détections et métriques du modèle.
 *
 * Fonctionnement :
 *   - Gère l'état global (image uploadée, résultats, historique, seuil)
 *   - Coordonne les appels API via lib/api.ts
 *   - Persiste l'historique dans localStorage
 *   - Affiche les différentes sections selon l'état de l'application
 * =============================================================================
 */

"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";

import ImageUploader from "@/components/ImageUploader";
import DetectionResult from "@/components/DetectionResult";
import DetectionTable from "@/components/DetectionTable";
import MetricsDashboard from "@/components/MetricsDashboard";

import { detectObjects, fileToBase64, validateImageFile, checkHealth } from "@/lib/api";
import type {
  DetectionResponse,
  HistoryEntry,
  LoadingState,
} from "@/lib/types";
import { MAX_HISTORY_ENTRIES, HISTORY_STORAGE_KEY } from "@/lib/types";

// ---------------------------------------------------------------------------
// Composant principal
// ---------------------------------------------------------------------------

export default function HomePage() {
  // --- États principaux ---
  const [loadingState, setLoadingState] = useState<LoadingState>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [confidence, setConfidence] = useState<number>(0.25);

  // Image sélectionnée par l'utilisateur (base64)
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  // Résultats de la dernière détection
  const [detectionResult, setDetectionResult] = useState<DetectionResponse | null>(null);

  // Historique des 5 dernières détections
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  // Onglet actif dans la zone principale
  const [activeTab, setActiveTab] = useState<"detection" | "metrics">("detection");

  // Statut de connexion à l'API
  const [apiConnected, setApiConnected] = useState<boolean | null>(null);

  // ---------------------------------------------------------------------------
  // Effets — Chargement initial
  // ---------------------------------------------------------------------------

  /** Charger l'historique depuis localStorage au montage */
  useEffect(() => {
    try {
      const stored = localStorage.getItem(HISTORY_STORAGE_KEY);
      if (stored) {
        setHistory(JSON.parse(stored) as HistoryEntry[]);
      }
    } catch {
      // Ignorer les erreurs de parsing localStorage
    }
  }, []);

  /** Vérifier la connexion à l'API au montage */
  useEffect(() => {
    checkHealth().then(setApiConnected);
  }, []);

  // ---------------------------------------------------------------------------
  // Handlers
  // ---------------------------------------------------------------------------

  /**
   * Gère la sélection d'une image par l'utilisateur.
   * Valide le fichier, l'encode en base64, et réinitialise les résultats.
   *
   * @param file - Fichier image sélectionné
   */
  const handleImageSelect = useCallback(async (file: File) => {
    setErrorMessage(null);
    setDetectionResult(null);

    try {
      validateImageFile(file);
      setLoadingState("uploading");
      const base64 = await fileToBase64(file);
      setSelectedImage(base64);
      setLoadingState("idle");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Erreur lors du chargement de l'image");
      setLoadingState("error");
    }
  }, []);

  /**
   * Lance la détection d'objets sur l'image sélectionnée.
   * Envoie l'image à l'API FastAPI et met à jour les résultats.
   */
  const handleDetect = useCallback(async () => {
    if (!selectedImage) return;

    setErrorMessage(null);
    setLoadingState("detecting");

    try {
      const result = await detectObjects(selectedImage, confidence);
      setDetectionResult(result);
      setLoadingState("success");

      // Sauvegarder dans l'historique
      const entry: HistoryEntry = {
        id: Date.now().toString(),
        timestamp: Date.now(),
        originalImage: selectedImage,
        annotatedImage: result.annotated_image,
        detections: result.detections,
        totalObjects: result.total_objects,
        inferenceTimeMs: result.inference_time_ms,
        confidence,
      };

      setHistory((prev) => {
        const updated = [entry, ...prev].slice(0, MAX_HISTORY_ENTRIES);
        try {
          localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updated));
        } catch {
          // Ignorer les erreurs localStorage (quota dépassé, etc.)
        }
        return updated;
      });
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Erreur de détection inconnue";
      setErrorMessage(msg);
      setLoadingState("error");
    }
  }, [selectedImage, confidence]);

  /**
   * Réinitialise l'application pour une nouvelle détection.
   */
  const handleReset = useCallback(() => {
    setSelectedImage(null);
    setDetectionResult(null);
    setErrorMessage(null);
    setLoadingState("idle");
  }, []);

  /**
   * Charge une entrée de l'historique dans la vue principale.
   *
   * @param entry - Entrée d'historique à afficher
   */
  const handleLoadHistory = useCallback((entry: HistoryEntry) => {
    setSelectedImage(entry.originalImage);
    setDetectionResult({
      success: true,
      detections: entry.detections,
      annotated_image: entry.annotatedImage,
      inference_time_ms: entry.inferenceTimeMs,
      total_objects: entry.totalObjects,
      objects_by_class: entry.detections.reduce<Record<string, number>>((acc, d) => {
        acc[d.class_name] = (acc[d.class_name] ?? 0) + 1;
        return acc;
      }, {}),
    });
    setLoadingState("success");
    setActiveTab("detection");
  }, []);

  // ---------------------------------------------------------------------------
  // Rendu
  // ---------------------------------------------------------------------------

  const isDetecting = loadingState === "detecting";

  return (
    <div className="flex min-h-screen bg-[#0a0a0f]">
      {/* ================================================================
          SIDEBAR GAUCHE
          ================================================================ */}
      <aside className="w-64 flex-shrink-0 border-r border-[#2a2a3a] bg-[#0d0d14] flex flex-col">
        {/* Logo / Titre */}
        <div className="p-5 border-b border-[#2a2a3a]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center flex-shrink-0">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
            </div>
            <div>
              <h1 className="text-sm font-semibold text-white leading-tight">Urban Detection</h1>
              <p className="text-xs text-gray-500">YOLOv8s · BDD100K</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="p-3 flex-1">
          <p className="text-xs font-medium text-gray-600 uppercase tracking-wider px-2 mb-2">Navigation</p>
          {[
            { id: "detection" as const, label: "Détection", icon: "M9 3H5a2 2 0 00-2 2v4m6-6h10a2 2 0 012 2v4M9 3v18m0 0h10a2 2 0 002-2V9M9 21H5a2 2 0 01-2-2V9m0 0h18" },
            { id: "metrics" as const, label: "Métriques", icon: "M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all mb-1 ${
                activeTab === tab.id
                  ? "bg-blue-600/20 text-blue-400 border border-blue-600/30"
                  : "text-gray-400 hover:bg-[#1c1c28] hover:text-gray-200"
              }`}
            >
              <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={tab.icon} />
              </svg>
              {tab.label}
            </button>
          ))}
        </nav>

        {/* Seuil de confiance */}
        <div className="p-4 border-t border-[#2a2a3a]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-gray-400">Seuil de confiance</span>
            <span className="text-xs font-mono text-blue-400">{Math.round(confidence * 100)}%</span>
          </div>
          <input
            type="range"
            min={0.1}
            max={0.9}
            step={0.05}
            value={confidence}
            onChange={(e) => setConfidence(parseFloat(e.target.value))}
            className="w-full h-1.5 bg-[#2a2a3a] rounded-full appearance-none cursor-pointer accent-blue-500"
            aria-label="Seuil de confiance pour la détection"
          />
          <div className="flex justify-between text-xs text-gray-600 mt-1">
            <span>10%</span>
            <span>90%</span>
          </div>
        </div>

        {/* Statut API */}
        <div className="p-4 border-t border-[#2a2a3a]">
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${
              apiConnected === null ? "bg-gray-500 animate-pulse" :
              apiConnected ? "bg-green-500" : "bg-red-500"
            }`} />
            <span className="text-xs text-gray-500">
              {apiConnected === null ? "Connexion..." :
               apiConnected ? "API connectée" : "API hors ligne"}
            </span>
          </div>
        </div>

        {/* Historique */}
        {history.length > 0 && (
          <div className="p-3 border-t border-[#2a2a3a]">
            <p className="text-xs font-medium text-gray-600 uppercase tracking-wider px-2 mb-2">
              Historique ({history.length})
            </p>
            <div className="space-y-1">
              {history.map((entry) => (
                <button
                  key={entry.id}
                  onClick={() => handleLoadHistory(entry)}
                  className="w-full flex items-center gap-2 px-2 py-2 rounded-lg hover:bg-[#1c1c28] transition-colors text-left"
                >
                  {/* Miniature */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={entry.annotatedImage}
                    alt="Historique"
                    className="w-8 h-8 rounded object-cover flex-shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-xs text-gray-300 truncate">{entry.totalObjects} objets</p>
                    <p className="text-xs text-gray-600">
                      {new Date(entry.timestamp).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </aside>

      {/* ================================================================
          ZONE PRINCIPALE
          ================================================================ */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* En-tête */}
        <header className="border-b border-[#2a2a3a] px-6 py-4 flex items-center justify-between bg-[#0d0d14]/50 backdrop-blur-sm">
          <div>
            <h2 className="text-base font-semibold text-white">
              {activeTab === "detection" ? "Détection d'objets urbains" : "Métriques du modèle"}
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              {activeTab === "detection"
                ? "Uploadez une image pour détecter les objets urbains avec YOLOv8s"
                : "Performances du modèle YOLOv8s fine-tuné sur BDD100K"}
            </p>
          </div>

          {/* Badge projet */}
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#16161f] border border-[#2a2a3a]">
            <span className="text-xs text-gray-400">4ème INFO · UPS</span>
          </div>
        </header>

        {/* Contenu scrollable */}
        <div className="flex-1 overflow-y-auto p-6">
          <AnimatePresence mode="wait">
            {activeTab === "detection" ? (
              <motion.div
                key="detection"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                {/* Message d'erreur */}
                {errorMessage && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-start gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400"
                    role="alert"
                  >
                    <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                        d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <div>
                      <p className="text-sm font-medium">Erreur</p>
                      <p className="text-sm opacity-80 mt-0.5">{errorMessage}</p>
                    </div>
                    <button
                      onClick={() => setErrorMessage(null)}
                      className="ml-auto text-red-400/60 hover:text-red-400 transition-colors"
                      aria-label="Fermer le message d'erreur"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </motion.div>
                )}

                {/* Uploader ou résultats */}
                {!selectedImage ? (
                  <ImageUploader onImageSelect={handleImageSelect} />
                ) : (
                  <>
                    {/* Boutons d'action */}
                    <div className="flex items-center gap-3">
                      <button
                        onClick={handleDetect}
                        disabled={isDetecting}
                        className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-medium transition-all"
                      >
                        {isDetecting ? (
                          <>
                            <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                            </svg>
                            Détection en cours...
                          </>
                        ) : (
                          <>
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                            Lancer la détection
                          </>
                        )}
                      </button>

                      <button
                        onClick={handleReset}
                        className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#16161f] hover:bg-[#1c1c28] border border-[#2a2a3a] text-gray-400 hover:text-gray-200 text-sm transition-all"
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                            d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                        Nouvelle image
                      </button>
                    </div>

                    {/* Résultat visuel (image annotée) */}
                    <DetectionResult
                      originalImage={selectedImage}
                      detectionResult={detectionResult}
                      isLoading={isDetecting}
                    />

                    {/* Tableau des détections */}
                    {detectionResult && detectionResult.detections.length > 0 && (
                      <DetectionTable
                        detections={detectionResult.detections}
                        objectsByClass={detectionResult.objects_by_class}
                      />
                    )}
                  </>
                )}
              </motion.div>
            ) : (
              <motion.div
                key="metrics"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                <MetricsDashboard />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
