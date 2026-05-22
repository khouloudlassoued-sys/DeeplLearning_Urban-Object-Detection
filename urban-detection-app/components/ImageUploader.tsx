/**
 * =============================================================================
 * components/ImageUploader.tsx
 * =============================================================================
 * Rôle : Composant de téléchargement d'image avec support drag & drop.
 *        Permet à l'utilisateur de sélectionner une image via glisser-déposer
 *        ou via le sélecteur de fichiers natif du navigateur.
 *
 * Props :
 *   - onImageSelect : (file: File) => void
 *       Callback appelé quand l'utilisateur sélectionne une image valide.
 *
 * Fonctionnement :
 *   - Écoute les événements dragenter/dragleave/dragover/drop sur la zone
 *   - Affiche un état visuel différent pendant le survol (drag over)
 *   - Valide le type MIME et la taille du fichier avant d'appeler le callback
 *   - Affiche les formats supportés et la taille maximale
 * =============================================================================
 */

"use client";

import { useState, useRef, useCallback, DragEvent, ChangeEvent } from "react";
import { motion } from "framer-motion";

// ---------------------------------------------------------------------------
// Types des props
// ---------------------------------------------------------------------------

interface ImageUploaderProps {
  /** Callback appelé avec le fichier image sélectionné */
  onImageSelect: (file: File) => void;
}

// ---------------------------------------------------------------------------
// Composant
// ---------------------------------------------------------------------------

/**
 * Zone de dépôt d'image avec drag & drop et sélection de fichier.
 */
export default function ImageUploader({ onImageSelect }: ImageUploaderProps) {
  /** true quand l'utilisateur survole la zone avec un fichier */
  const [isDragOver, setIsDragOver] = useState(false);

  /** Message d'erreur de validation locale */
  const [localError, setLocalError] = useState<string | null>(null);

  /** Référence vers l'input file caché */
  const inputRef = useRef<HTMLInputElement>(null);

  // ---------------------------------------------------------------------------
  // Validation locale du fichier
  // ---------------------------------------------------------------------------

  /**
   * Valide le type et la taille du fichier avant de l'envoyer au parent.
   *
   * @param file - Fichier à valider
   * @returns true si valide, false sinon (avec message d'erreur)
   */
  const validateFile = useCallback((file: File): boolean => {
    const SUPPORTED = ["image/jpeg", "image/png", "image/webp", "image/bmp"];
    const MAX_MB = 10;

    if (!SUPPORTED.includes(file.type)) {
      setLocalError(`Format non supporté : ${file.type || "inconnu"}. Utilisez JPG, PNG, WebP ou BMP.`);
      return false;
    }

    if (file.size > MAX_MB * 1024 * 1024) {
      setLocalError(`Image trop volumineuse (${(file.size / 1024 / 1024).toFixed(1)} MB). Maximum : ${MAX_MB} MB.`);
      return false;
    }

    setLocalError(null);
    return true;
  }, []);

  // ---------------------------------------------------------------------------
  // Handlers drag & drop
  // ---------------------------------------------------------------------------

  /** Empêche le comportement par défaut du navigateur (ouvrir le fichier) */
  const handleDragOver = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  }, []);

  /**
   * Gère le dépôt d'un fichier sur la zone.
   * Prend uniquement le premier fichier si plusieurs sont déposés.
   */
  const handleDrop = useCallback(
    (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragOver(false);

      const file = e.dataTransfer.files[0];
      if (file && validateFile(file)) {
        onImageSelect(file);
      }
    },
    [onImageSelect, validateFile]
  );

  /**
   * Gère la sélection via l'input file natif.
   */
  const handleFileChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file && validateFile(file)) {
        onImageSelect(file);
      }
      // Réinitialiser l'input pour permettre de re-sélectionner le même fichier
      e.target.value = "";
    },
    [onImageSelect, validateFile]
  );

  // ---------------------------------------------------------------------------
  // Rendu
  // ---------------------------------------------------------------------------

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="w-full"
    >
      {/* Zone de dépôt principale */}
      <div
        role="button"
        tabIndex={0}
        aria-label="Zone de dépôt d'image — cliquez ou glissez une image ici"
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => e.key === "Enter" && inputRef.current?.click()}
        className={`
          relative w-full min-h-[320px] rounded-2xl border-2 border-dashed
          flex flex-col items-center justify-center gap-5 cursor-pointer
          transition-all duration-300 select-none
          ${isDragOver
            ? "border-blue-500 bg-blue-500/10 scale-[1.01]"
            : "border-[#2a2a3a] bg-[#111118] hover:border-[#3a3a4a] hover:bg-[#16161f]"
          }
        `}
      >
        {/* Icône centrale */}
        <motion.div
          animate={isDragOver ? { scale: 1.15, rotate: 5 } : { scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
          className={`
            w-20 h-20 rounded-2xl flex items-center justify-center
            ${isDragOver ? "bg-blue-500/20" : "bg-[#1c1c28]"}
            transition-colors duration-300
          `}
        >
          <svg
            className={`w-10 h-10 ${isDragOver ? "text-blue-400" : "text-gray-500"} transition-colors`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
            />
          </svg>
        </motion.div>

        {/* Texte principal */}
        <div className="text-center px-6">
          <p className={`text-lg font-medium ${isDragOver ? "text-blue-300" : "text-gray-300"} transition-colors`}>
            {isDragOver ? "Relâchez pour charger l'image" : "Glissez une image ici"}
          </p>
          <p className="text-sm text-gray-500 mt-1">
            ou{" "}
            <span className="text-blue-400 hover:text-blue-300 underline underline-offset-2">
              cliquez pour sélectionner
            </span>
          </p>
        </div>

        {/* Formats supportés */}
        <div className="flex items-center gap-2 flex-wrap justify-center px-6">
          {["JPG", "PNG", "WebP", "BMP"].map((fmt) => (
            <span
              key={fmt}
              className="px-2.5 py-1 rounded-md bg-[#1c1c28] border border-[#2a2a3a] text-xs text-gray-500 font-mono"
            >
              {fmt}
            </span>
          ))}
          <span className="text-xs text-gray-600">· Max 10 MB</span>
        </div>

        {/* Overlay de survol */}
        {isDragOver && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 rounded-2xl bg-blue-500/5 pointer-events-none"
            aria-hidden="true"
          />
        )}
      </div>

      {/* Input file caché */}
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/bmp"
        onChange={handleFileChange}
        className="hidden"
        aria-hidden="true"
      />

      {/* Message d'erreur local */}
      {localError && (
        <motion.p
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-3 text-sm text-red-400 flex items-center gap-2"
          role="alert"
        >
          <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          {localError}
        </motion.p>
      )}

      {/* Exemples d'images suggérées */}
      <div className="mt-4 p-4 rounded-xl bg-[#111118] border border-[#2a2a3a]">
        <p className="text-xs text-gray-500 mb-2">Conseils pour de meilleurs résultats :</p>
        <ul className="space-y-1">
          {[
            "Images de scènes urbaines (rue, carrefour, autoroute)",
            "Résolution recommandée : 640×640 px ou plus",
            "Bonne luminosité et contraste",
          ].map((tip) => (
            <li key={tip} className="flex items-start gap-2 text-xs text-gray-600">
              <span className="text-blue-500 mt-0.5">·</span>
              {tip}
            </li>
          ))}
        </ul>
      </div>
    </motion.div>
  );
}
