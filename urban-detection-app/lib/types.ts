/**
 * =============================================================================
 * lib/types.ts
 * =============================================================================
 * Rôle : Définit toutes les interfaces et types TypeScript utilisés dans
 *        l'application. Assure la cohérence des données entre le frontend
 *        et l'API FastAPI backend.
 *
 * Auteur : Projet Deep Learning — 4ème INFO, Université Polytechnique de Sfax
 * =============================================================================
 */

// ---------------------------------------------------------------------------
// Types de base — Catégories et classes
// ---------------------------------------------------------------------------

/** Catégorie de criticité d'une classe détectée */
export type DetectionCategory = "critical" | "rare" | "normal";

/** Noms des 9 classes du dataset BDD100K */
export type ClassName =
  | "person"
  | "rider"
  | "car"
  | "bus"
  | "truck"
  | "bike"
  | "motor"
  | "traffic light"
  | "traffic sign";

// ---------------------------------------------------------------------------
// Structures de données — Détections
// ---------------------------------------------------------------------------

/**
 * Coordonnées et dimensions d'une bounding box.
 * Toutes les valeurs sont en pixels absolus.
 */
export interface BoundingBox {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  width: number;
  height: number;
}

/**
 * Une détection individuelle retournée par l'API.
 * Contient la classe, la confiance, la catégorie et la bbox.
 */
export interface Detection {
  id: number;
  class_name: string;
  category: DetectionCategory;
  confidence: number;   // Entre 0 et 1
  bbox: BoundingBox;
}

/**
 * Réponse complète de l'endpoint POST /detect.
 */
export interface DetectionResponse {
  success: boolean;
  detections: Detection[];
  annotated_image: string;        // Image annotée en base64
  inference_time_ms: number;
  total_objects: number;
  objects_by_class: Record<string, number>;
}

/**
 * Corps de la requête envoyée à POST /detect.
 */
export interface DetectionRequest {
  image: string;        // Image encodée en base64
  confidence: number;   // Seuil de confiance (0.1 → 0.9)
}

// ---------------------------------------------------------------------------
// Structures de données — Métriques
// ---------------------------------------------------------------------------

/**
 * Métriques de performance d'une classe individuelle.
 */
export interface ClassMetric {
  name: string;
  category: DetectionCategory;
  ap: number;   // Average Precision (%)
}

/**
 * Réponse de l'endpoint GET /metrics.
 * Contient les métriques globales et par classe du modèle YOLOv8s.
 */
export interface ModelMetrics {
  map50: number;              // mAP@0.5 baseline v1
  map50_v2: number;           // mAP@0.5 version améliorée v2
  fps: number;                // Frames par seconde
  total_images: number;       // Taille du dataset
  classes: ClassMetric[];
  improvements: Record<string, number>;  // Améliorations par classe (%)
}

// ---------------------------------------------------------------------------
// Structures de données — Historique
// ---------------------------------------------------------------------------

/**
 * Entrée dans l'historique des détections (stocké en localStorage).
 * Conserve les 5 dernières détections effectuées.
 */
export interface HistoryEntry {
  id: string;                   // Identifiant unique (timestamp)
  timestamp: number;            // Date de la détection (ms depuis epoch)
  originalImage: string;        // Image originale en base64
  annotatedImage: string;       // Image annotée en base64
  detections: Detection[];
  totalObjects: number;
  inferenceTimeMs: number;
  confidence: number;           // Seuil utilisé pour cette détection
}

// ---------------------------------------------------------------------------
// Types utilitaires — UI
// ---------------------------------------------------------------------------

/**
 * État de chargement de l'application.
 */
export type LoadingState = "idle" | "uploading" | "detecting" | "error" | "success";

/**
 * Filtre actif dans le tableau de résultats.
 * "all" affiche toutes les détections.
 */
export type ClassFilter = ClassName | "all";

/**
 * Configuration des couleurs par catégorie (pour TailwindCSS et inline styles).
 */
export interface CategoryColors {
  bg: string;       // Classe Tailwind pour le fond
  text: string;     // Classe Tailwind pour le texte
  border: string;   // Classe Tailwind pour la bordure
  hex: string;      // Couleur hexadécimale pour les canvas/SVG
  badge: string;    // Classes Tailwind complètes pour le badge
}

/**
 * Mapping complet des couleurs par catégorie.
 */
export type CategoryColorMap = Record<DetectionCategory, CategoryColors>;

// ---------------------------------------------------------------------------
// Constantes exportées
// ---------------------------------------------------------------------------

/** Mapping des catégories vers leurs couleurs UI */
export const CATEGORY_COLORS: CategoryColorMap = {
  critical: {
    bg: "bg-red-500/20",
    text: "text-red-400",
    border: "border-red-500/40",
    hex: "#ef4444",
    badge: "bg-red-500/20 text-red-400 border border-red-500/40",
  },
  rare: {
    bg: "bg-orange-500/20",
    text: "text-orange-400",
    border: "border-orange-500/40",
    hex: "#f97316",
    badge: "bg-orange-500/20 text-orange-400 border border-orange-500/40",
  },
  normal: {
    bg: "bg-blue-500/20",
    text: "text-blue-400",
    border: "border-blue-500/40",
    hex: "#3b82f6",
    badge: "bg-blue-500/20 text-blue-400 border border-blue-500/40",
  },
};

/** Labels français pour les catégories */
export const CATEGORY_LABELS: Record<DetectionCategory, string> = {
  critical: "Critique",
  rare: "Rare",
  normal: "Normal",
};

/** Toutes les classes BDD100K avec leur catégorie */
export const CLASS_CATEGORIES: Record<string, DetectionCategory> = {
  person:          "critical",
  "traffic light": "critical",
  "traffic sign":  "critical",
  rider:           "rare",
  bus:             "rare",
  motor:           "rare",
  car:             "normal",
  truck:           "normal",
  bike:            "normal",
};

/** Nombre maximum d'entrées dans l'historique */
export const MAX_HISTORY_ENTRIES = 5;

/** Clé localStorage pour l'historique */
export const HISTORY_STORAGE_KEY = "urban-detection-history";
