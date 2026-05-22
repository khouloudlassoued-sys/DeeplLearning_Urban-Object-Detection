# Urban Object Detection — YOLOv8s × BDD100K

> Application web de détection et classification d'objets urbains pour la conduite autonome.
> Projet académique — 4ème année Informatique, Université Polytechnique de Sfax.

---

## Table des matières

1. [Présentation du projet](#1-présentation-du-projet)
2. [Architecture technique](#2-architecture-technique)
3. [Structure du projet](#3-structure-du-projet)
4. [Prérequis](#4-prérequis)
5. [Installation](#5-installation)
6. [Démarrage de l'application](#6-démarrage-de-lapplication)
7. [Utilisation](#7-utilisation)
8. [API Reference](#8-api-reference)
9. [Modèle YOLOv8s — Résultats](#9-modèle-yolov8s--résultats)
10. [Configuration avancée](#10-configuration-avancée)
11. [Déploiement sur Railway](#11-déploiement-sur-railway)
12. [Dépannage](#12-dépannage)

---

## 1. Présentation du projet

Ce projet propose une interface web complète pour tester en temps réel un modèle **YOLOv8s fine-tuné** sur le dataset **BDD100K** (Berkeley DeepDrive). Il permet de détecter et classifier 9 catégories d'objets urbains critiques pour les systèmes de conduite autonome.

### Fonctionnalités principales

- Upload d'image par **drag & drop** ou sélection de fichier (JPG, PNG, WebP, BMP — max 10 MB)
- Détection d'objets avec **bounding boxes** dessinées par OpenCV côté backend
- **Toggle** entre l'image originale et l'image annotée
- **Tableau de résultats** interactif : filtrable par classe, triable par confiance / catégorie
- **Dashboard de métriques** : KPIs, graphique AP par classe (Recharts), améliorations v1→v2
- **Seuil de confiance ajustable** en temps réel (10% → 90%)
- **Historique** des 5 dernières détections persisté en localStorage
- **Téléchargement** de l'image annotée en PNG
- Indicateur de **statut de connexion** à l'API en temps réel

### Code couleur des classes

| Couleur | Catégorie | Classes détectées |
|---------|-----------|-------------------|
| 🔴 Rouge | Critique | `person`, `traffic light`, `traffic sign` |
| 🟠 Orange | Rare | `rider`, `bus`, `motor` |
| 🔵 Bleu | Normal | `car`, `truck`, `bike` |

---

## 2. Architecture technique

```
┌─────────────────────────────────────────────────────────┐
│                    NAVIGATEUR (port 3000)                │
│                                                         │
│   Next.js 14 (App Router)  ·  TypeScript strict         │
│   TailwindCSS  ·  Framer Motion  ·  Recharts            │
│                                                         │
│   ┌──────────────┐   ┌──────────────┐                   │
│   │ ImageUploader│   │MetricsDash.. │                   │
│   │ drag & drop  │   │ KPIs + Chart │                   │
│   └──────┬───────┘   └──────────────┘                   │
│          │ base64                                        │
│   ┌──────▼───────┐   ┌──────────────┐                   │
│   │DetectionResult│  │DetectionTable│                   │
│   │ image + bbox │   │ filtres + tri│                   │
│   └──────────────┘   └──────────────┘                   │
└──────────────────────┬──────────────────────────────────┘
                       │ HTTP/JSON (POST /detect)
                       │ image base64 + confidence
┌──────────────────────▼──────────────────────────────────┐
│                  FASTAPI (port 8000)                     │
│                                                         │
│   Python 3.12  ·  Uvicorn  ·  Pydantic v2               │
│                                                         │
│   1. Décodage base64 → NumPy BGR (OpenCV)               │
│   2. Inférence YOLOv8s (Ultralytics)                    │
│   3. Dessin bounding boxes (OpenCV)                     │
│   4. Encodage PNG → base64                              │
│   5. Retour JSON structuré                              │
│                                                         │
│   Modèle : best.pt (YOLOv8s fine-tuné BDD100K)         │
└─────────────────────────────────────────────────────────┘
```

### Stack technique

| Couche | Technologie | Version |
|--------|-------------|---------|
| Framework frontend | Next.js (App Router) | 14.2.3 |
| Langage frontend | TypeScript | 5.4.5 |
| Styles | TailwindCSS | 3.4.4 |
| Animations | Framer Motion | 11.2.10 |
| Graphiques | Recharts | 2.12.7 |
| Framework backend | FastAPI | 0.111.0 |
| Serveur ASGI | Uvicorn | 0.30.1 |
| Détection objets | Ultralytics YOLOv8 | 8.2.18 |
| Vision par ordinateur | OpenCV (headless) | 4.9.0.80 |
| Validation données | Pydantic | 2.7.3 |

---

## 3. Structure du projet

```
urban-detection-app/
│
├── backend/                        # API Python FastAPI
│   ├── main.py                     # Serveur FastAPI + logique YOLOv8 + OpenCV
│   ├── best.pt                     # Modèle YOLOv8s fine-tuné (à fournir)
│   ├── requirements.txt            # Dépendances Python (versions épinglées)
│   ├── Procfile                    # Commande de démarrage pour Railway
│   └── railway.json                # Configuration déploiement Railway (backend)
│
├── app/                            # Next.js App Router
│   ├── layout.tsx                  # Layout racine — dark mode, métadonnées SEO
│   ├── page.tsx                    # Page principale — orchestrateur des composants
│   └── globals.css                 # Styles globaux — scrollbar, shimmer, Tailwind
│
├── components/                     # Composants React réutilisables
│   ├── ImageUploader.tsx           # Zone drag & drop avec validation fichier
│   ├── DetectionResult.tsx         # Affichage image annotée + stats + progress bars
│   ├── DetectionTable.tsx          # Tableau filtrable/triable des détections
│   └── MetricsDashboard.tsx        # Dashboard KPIs + graphique Recharts + tableau AP
│
├── lib/                            # Utilitaires partagés
│   ├── types.ts                    # Interfaces TypeScript + constantes (couleurs, labels)
│   └── api.ts                      # Appels HTTP vers FastAPI (fetch + timeout + base64)
│
├── .env.local                      # Variables d'environnement (URL API)
├── next.config.js                  # Configuration Next.js
├── tailwind.config.ts              # Thème Tailwind — couleurs, animations, polices
├── postcss.config.js               # Configuration PostCSS
├── tsconfig.json                   # Configuration TypeScript strict
├── package.json                    # Dépendances Node.js (versions épinglées)
└── railway.json                    # Configuration déploiement Railway (frontend)
```

---

## 4. Prérequis

### Système

- **OS** : Windows 10/11, macOS 12+, ou Linux Ubuntu 20.04+
- **RAM** : 4 GB minimum (8 GB recommandé pour l'inférence YOLOv8)
- **Disque** : 2 GB libres (modèle + dépendances)

### Logiciels requis

| Logiciel | Version minimale | Vérification |
|----------|-----------------|--------------|
| Node.js | 18.0.0 | `node --version` |
| npm | 9.0.0 | `npm --version` |
| Python | 3.10.0 | `python --version` |
| pip | 23.0 | `pip --version` |

### Fichier modèle

Le fichier `best.pt` (poids YOLOv8s fine-tuné sur BDD100K) doit être placé dans `backend/`.
Il est généré automatiquement lors de l'entraînement Ultralytics dans :
```
runs/detect/train/weights/best.pt
```

> Si `best.pt` est absent, l'API utilise automatiquement `yolov8s.pt` (COCO, 80 classes) comme fallback.

---

## 5. Installation

### Backend Python

```bash
# Se placer dans le dossier backend
cd urban-detection-app/backend

# Créer un environnement virtuel isolé
python -m venv venv

# Activer l'environnement (Windows CMD)
venv\Scripts\activate

# Activer l'environnement (Windows PowerShell)
venv\Scripts\Activate.ps1

# Activer l'environnement (Linux / macOS)
source venv/bin/activate

# Installer toutes les dépendances Python
pip install -r requirements.txt
```

> L'installation inclut : FastAPI, Uvicorn, Ultralytics YOLOv8, OpenCV, NumPy, Pydantic.

### Frontend Next.js

```bash
# Se placer à la racine du projet
cd urban-detection-app

# Installer les dépendances Node.js
npm install
```

---

## 6. Démarrage de l'application

L'application nécessite **deux terminaux ouverts simultanément**.

### Terminal 1 — Backend FastAPI

```bash
cd urban-detection-app/backend
venv\Scripts\activate          # Windows
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Sortie attendue :
```
[INFO] Chargement du modèle fine-tuné : best.pt
[INFO] Modèle YOLOv8s chargé avec succès.
INFO:     Uvicorn running on http://0.0.0.0:8000
INFO:     Application startup complete.
```

### Terminal 2 — Frontend Next.js

```bash
cd urban-detection-app
npm run dev
```

Sortie attendue :
```
▲ Next.js 14.2.3
- Local:        http://localhost:3000
- Ready in 2.1s
```

### Accès à l'application

| Interface | URL |
|-----------|-----|
| Application web | http://localhost:3000 |
| API FastAPI | http://localhost:8000 |
| Documentation Swagger | http://localhost:8000/docs |
| Documentation ReDoc | http://localhost:8000/redoc |

---

## 7. Utilisation

### Workflow de détection

1. Ouvrez `http://localhost:3000` dans votre navigateur
2. Vérifiez que l'indicateur **"API connectée"** est vert dans la sidebar
3. Ajustez le **seuil de confiance** (défaut : 25%) selon vos besoins
4. **Glissez une image** dans la zone de dépôt ou cliquez pour sélectionner
5. Cliquez sur **"Lancer la détection"**
6. Visualisez l'image annotée avec les bounding boxes colorées
7. Consultez le **tableau de résultats** pour les détails par objet
8. Utilisez les **filtres par classe** pour isoler une catégorie
9. Cliquez sur **"Télécharger"** pour sauvegarder l'image annotée

### Conseils pour de meilleurs résultats

- Utilisez des images de **scènes urbaines** (rue, carrefour, autoroute, parking)
- Résolution recommandée : **640×640 px** ou supérieure
- Bonne **luminosité et contraste** (éviter les images très sombres ou surexposées)
- Images avec **plusieurs objets visibles** pour des résultats plus riches
- Seuil de confiance bas (15-25%) pour détecter plus d'objets, haut (50%+) pour plus de précision

### Onglet Métriques

L'onglet **"Métriques"** dans la sidebar affiche :
- KPIs globaux : mAP@0.5 v1 (23.5%), mAP@0.5 v2 (27.8%), FPS (65), taille dataset (100K)
- Graphique en barres des AP par classe avec code couleur
- Améliorations v1→v2 pour les classes rares (rider +4%, bus +22.8%, motor +4.4%)
- Tableau détaillé AP@0.5 par classe

---

## 8. API Reference

### GET `/health`

Vérifie l'état de l'API et confirme que le modèle est chargé en mémoire.

**Réponse :**
```json
{
  "status": "ok",
  "model_loaded": true,
  "model_path": "best.pt",
  "classes": ["person", "rider", "car", "bus", "truck", "bike", "motor", "traffic light", "traffic sign"]
}
```

---

### GET `/metrics`

Retourne les métriques de performance du modèle YOLOv8s fine-tuné.

**Réponse :**
```json
{
  "map50": 23.5,
  "map50_v2": 27.8,
  "fps": 65,
  "total_images": 100000,
  "classes": [
    { "name": "person", "category": "critical", "ap": 45.2 },
    { "name": "car",    "category": "normal",   "ap": 52.1 }
  ],
  "improvements": {
    "rider": 4.0,
    "bus": 22.8,
    "motor": 4.4
  }
}
```

---

### POST `/detect`

Effectue la détection d'objets sur une image fournie en base64.

**Corps de la requête :**
```json
{
  "image": "data:image/jpeg;base64,/9j/4AAQSkZJRgAB...",
  "confidence": 0.25
}
```

| Champ | Type | Requis | Description |
|-------|------|--------|-------------|
| `image` | string | oui | Image encodée en base64 (avec ou sans préfixe `data:image`) |
| `confidence` | float | non | Seuil de confiance entre 0.01 et 0.99 (défaut : 0.25) |

**Réponse :**
```json
{
  "success": true,
  "detections": [
    {
      "id": 0,
      "class_name": "car",
      "category": "normal",
      "confidence": 0.8734,
      "bbox": {
        "x1": 120.5, "y1": 200.3,
        "x2": 380.1, "y2": 420.7,
        "width": 259.6, "height": 220.4
      }
    }
  ],
  "annotated_image": "data:image/png;base64,iVBORw0KGgo...",
  "inference_time_ms": 45.23,
  "total_objects": 7,
  "objects_by_class": {
    "car": 4,
    "person": 2,
    "traffic light": 1
  }
}
```

**Codes d'erreur :**

| Code | Description |
|------|-------------|
| 400 | Image invalide ou impossible à décoder |
| 422 | Seuil de confiance hors plage (0.01–0.99) |
| 500 | Erreur interne du serveur |

---

## 9. Modèle YOLOv8s — Résultats

### Dataset BDD100K

| Propriété | Valeur |
|-----------|--------|
| Nom | Berkeley DeepDrive 100K |
| Taille | 100 000 images |
| Résolution | 1280×720 px |
| Domaine | Conduite urbaine (USA) |
| Classes | 9 catégories d'objets urbains |

### Performances du modèle

| Métrique | Valeur |
|----------|--------|
| mAP@0.5 (baseline v1) | 23.5% |
| mAP@0.5 (version v2) | 27.8% |
| FPS (GPU) | 65 fps |
| Inférence CPU | ~45–150 ms/image |
| Taille modèle | ~22 MB |

### Average Precision par classe

| Classe | Catégorie | AP@0.5 |
|--------|-----------|--------|
| car | Normal | 52.1% |
| person | Critique | 45.2% |
| traffic sign | Critique | 41.2% |
| traffic light | Critique | 38.4% |
| bus | Rare | 31.6% |
| truck | Normal | 28.9% |
| bike | Normal | 22.3% |
| rider | Rare | 18.4% |
| motor | Rare | 15.7% |

### Améliorations v1 → v2 (classes rares)

| Classe | Gain AP |
|--------|---------|
| bus | +22.8% |
| rider | +4.0% |
| motor | +4.4% |

---

## 10. Configuration avancée

### Variables d'environnement

**Frontend** (`.env.local`) :

```env
# URL de l'API FastAPI backend
NEXT_PUBLIC_API_URL=http://localhost:8000
```

**Backend** (variables système ou `.env`) :

```env
# Chemin vers le fichier de poids du modèle
YOLO_MODEL_PATH=best.pt
```

Pour utiliser un modèle différent :

```bash
# Windows CMD
set YOLO_MODEL_PATH=C:\chemin\vers\mon_modele.pt
uvicorn main:app --reload --port 8000

# Linux / macOS
export YOLO_MODEL_PATH=/chemin/vers/mon_modele.pt
uvicorn main:app --reload --port 8000
```

### Modifier les origines CORS autorisées

Dans `backend/main.py`, modifiez la liste `allow_origins` :

```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "https://votre-domaine.com",   # Ajouter votre domaine de production
    ],
    ...
)
```

### Modifier le timeout des requêtes

Dans `lib/api.ts`, modifiez la constante :

```typescript
const REQUEST_TIMEOUT_MS = 30_000;  // 30 secondes par défaut
```

---

## 11. Déploiement sur Railway

Railway offre 5$ de crédit gratuit (~20 jours pour ce projet). Deux services sont déployés : backend FastAPI et frontend Next.js.

### Étape 1 — Préparer le dépôt GitHub

```bash
cd urban-detection-app
git init
git add .
git commit -m "feat: initial commit — urban detection app"
git branch -M main
git remote add origin https://github.com/VOTRE_USERNAME/urban-detection-app.git
git push -u origin main
```

> Si `best.pt` fait moins de 100 MB, incluez-le dans le commit.
> S'il dépasse 100 MB, utilisez Git LFS : `git lfs track "*.pt"`

### Étape 2 — Créer le projet Railway

1. Connectez-vous sur [railway.app](https://railway.app) avec GitHub
2. Cliquez sur **"New Project"** → **"Deploy from GitHub repo"**
3. Sélectionnez votre dépôt `urban-detection-app`

### Étape 3 — Configurer le service Backend

1. Dans Railway, cliquez sur **"Add Service"** → **"GitHub Repo"**
2. Settings du service → **"Root Directory"** → `/backend`
3. Ajoutez la variable d'environnement :
   ```
   YOLO_MODEL_PATH=best.pt
   ```
4. Railway détecte automatiquement Python via `requirements.txt` et utilise le `Procfile`

### Étape 4 — Configurer le service Frontend

1. **"Add Service"** → même dépôt GitHub
2. **"Root Directory"** → laisser vide (racine du projet)
3. Récupérez l'URL publique du backend (ex: `https://backend-xxx.railway.app`)
4. Ajoutez la variable d'environnement :
   ```
   NEXT_PUBLIC_API_URL=https://backend-xxx.railway.app
   ```

### Étape 5 — Mettre à jour les CORS

Dans `backend/main.py`, ajoutez l'URL du frontend Railway :

```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "https://frontend-xxx.railway.app",  # URL Railway du frontend
    ],
    ...
)
```

Puis re-commitez et poussez :

```bash
git add backend/main.py
git commit -m "fix: add Railway frontend URL to CORS"
git push
```

---

## 12. Dépannage

### Erreur : `Could not import module "main"`

Vous n'êtes pas dans le bon dossier. Exécutez :
```bash
cd urban-detection-app/backend
uvicorn main:app --reload --port 8000
```

### Erreur : `torch.load weights_only` (PyTorch 2.6+)

Le correctif est déjà intégré dans `main.py` via le patch de `torch.load`. Si l'erreur persiste, vérifiez que le fichier `main.py` n'a pas été modifié et que le patch est bien présent avant l'import d'Ultralytics.

### Erreur : `next.config.ts is not supported`

Utilisez `next.config.js` à la place de `next.config.ts`. Le fichier `next.config.js` est déjà présent dans ce projet.

### L'indicateur API est rouge (hors ligne)

Vérifiez que :
1. Le backend est bien démarré sur le port 8000
2. La variable `NEXT_PUBLIC_API_URL` dans `.env.local` pointe vers `http://localhost:8000`
3. Aucun pare-feu ne bloque le port 8000

### Aucune détection sur l'image

- Baissez le seuil de confiance (essayez 10–15%)
- Vérifiez que l'image contient des objets des 9 classes BDD100K
- Si `best.pt` est absent, le modèle COCO détecte d'autres classes (80 classes COCO)

### Conflit de dépendances pip (pandas/streamlit)

Ce warning est sans impact sur le fonctionnement de l'API. Il provient d'une incompatibilité entre Streamlit (installé séparément) et la version de pandas. L'API FastAPI fonctionne normalement.

---

## Auteurs

Projet académique — Deep Learning  
4ème année Informatique, Université Polytechnique de Sfax  
Dataset : BDD100K · Modèle : YOLOv8s (Ultralytics)
