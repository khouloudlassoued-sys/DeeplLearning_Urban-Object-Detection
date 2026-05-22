/**
 * =============================================================================
 * lib/api.ts
 * =============================================================================
 * Rôle : Centralise tous les appels HTTP vers l'API FastAPI backend.
 *        Gère l'encodage base64 des images, les erreurs réseau, et les
 *        timeouts. Expose des fonctions typées pour chaque endpoint.
 *
 * Utilisation :
 *   import { detectObjects, getMetrics, checkHealth } from "@/lib/api";
 *
 * Auteur : Projet Deep Learning — 4ème INFO, Université Polytechnique de Sfax
 * =============================================================================
 */

import type {
  DetectionRequest,
  DetectionResponse,
  ModelMetrics,
} from "./types";

// ---------------------------------------------------------------------------
// Configuration de l'API
// ---------------------------------------------------------------------------

/** URL de base de l'API FastAPI (configurable via variable d'environnement) */
const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

/** Timeout des requêtes en millisecondes (30 secondes pour l'inférence) */
const REQUEST_TIMEOUT_MS = 30_000;

// ---------------------------------------------------------------------------
// Utilitaires internes
// ---------------------------------------------------------------------------

/**
 * Effectue une requête fetch avec timeout automatique.
 *
 * @param url - URL complète de la requête
 * @param options - Options fetch standard
 * @returns Promise<Response> — Réponse HTTP
 * @throws Error si le timeout est dépassé ou si la requête échoue
 */
async function fetchWithTimeout(
  url: string,
  options: RequestInit = {}
): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    return response;
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw new Error(
        `Timeout : la requête a dépassé ${REQUEST_TIMEOUT_MS / 1000}s`
      );
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Parse la réponse JSON et lève une erreur si le statut HTTP est en erreur.
 *
 * @param response - Réponse HTTP brute
 * @returns Promise<T> — Données JSON typées
 * @throws Error avec le message d'erreur du serveur
 */
async function parseJsonResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    let errorMessage = `Erreur HTTP ${response.status}`;
    try {
      const errorData = await response.json();
      errorMessage = errorData.detail ?? errorMessage;
    } catch {
      // Ignorer les erreurs de parsing du message d'erreur
    }
    throw new Error(errorMessage);
  }
  return response.json() as Promise<T>;
}

/**
 * Convertit un objet File en chaîne base64.
 *
 * @param file - Fichier image sélectionné par l'utilisateur
 * @returns Promise<string> — Image encodée en base64 (avec préfixe data:image)
 * @throws Error si la lecture du fichier échoue
 */
export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Impossible de lire le fichier image"));
      }
    };

    reader.onerror = () => {
      reject(new Error(`Erreur lecture fichier : ${reader.error?.message}`));
    };

    reader.readAsDataURL(file);
  });
}

/**
 * Valide qu'un fichier est bien une image supportée.
 *
 * @param file - Fichier à valider
 * @returns true si le fichier est une image valide
 * @throws Error si le fichier n'est pas supporté ou trop volumineux
 */
export function validateImageFile(file: File): boolean {
  const SUPPORTED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/bmp"];
  const MAX_SIZE_MB = 10;

  if (!SUPPORTED_TYPES.includes(file.type)) {
    throw new Error(
      `Format non supporté : ${file.type}. Utilisez JPG, PNG, WebP ou BMP.`
    );
  }

  if (file.size > MAX_SIZE_MB * 1024 * 1024) {
    throw new Error(
      `Image trop volumineuse (${(file.size / 1024 / 1024).toFixed(1)} MB). Maximum : ${MAX_SIZE_MB} MB.`
    );
  }

  return true;
}

// ---------------------------------------------------------------------------
// Fonctions API publiques
// ---------------------------------------------------------------------------

/**
 * Vérifie que l'API FastAPI est opérationnelle.
 *
 * @returns Promise<boolean> — true si l'API répond correctement
 */
export async function checkHealth(): Promise<boolean> {
  try {
    const response = await fetchWithTimeout(`${API_BASE_URL}/health`);
    return response.ok;
  } catch {
    return false;
  }
}

/**
 * Récupère les métriques de performance du modèle YOLOv8s.
 *
 * @returns Promise<ModelMetrics> — mAP, FPS, métriques par classe
 * @throws Error si la requête échoue
 */
export async function getMetrics(): Promise<ModelMetrics> {
  const response = await fetchWithTimeout(`${API_BASE_URL}/metrics`);
  return parseJsonResponse<ModelMetrics>(response);
}

/**
 * Envoie une image au backend pour détection d'objets.
 *
 * @param imageBase64 - Image encodée en base64 (avec préfixe data:image)
 * @param confidence - Seuil de confiance entre 0.1 et 0.9 (défaut : 0.25)
 * @returns Promise<DetectionResponse> — Détections + image annotée
 * @throws Error si la détection échoue ou si l'API est indisponible
 */
export async function detectObjects(
  imageBase64: string,
  confidence: number = 0.25
): Promise<DetectionResponse> {
  const requestBody: DetectionRequest = {
    image: imageBase64,
    confidence: Math.max(0.01, Math.min(0.99, confidence)),
  };

  const response = await fetchWithTimeout(`${API_BASE_URL}/detect`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(requestBody),
  });

  return parseJsonResponse<DetectionResponse>(response);
}

/**
 * Télécharge l'image annotée en déclenchant un téléchargement navigateur.
 *
 * @param base64Image - Image annotée en base64
 * @param filename - Nom du fichier téléchargé (défaut : "detection_result.png")
 */
export function downloadAnnotatedImage(
  base64Image: string,
  filename: string = "detection_result.png"
): void {
  // Créer un lien temporaire et simuler un clic pour déclencher le téléchargement
  const link = document.createElement("a");
  link.href = base64Image;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
