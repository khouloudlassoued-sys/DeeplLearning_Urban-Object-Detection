# 🚗 Urban Object Detection — BDD100K

> Détection et classification d'objets urbains pour la conduite autonome.  
> Projet académique — 4ème année Informatique, Université Polytechnique de Sfax.  
> Dataset : **BDD100K** · Modèles : **ResNet50 / MobileNetV3 / EfficientNet-B4 · YOLOv8n**

---

## 📋 Table des matières

1. [Présentation du projet](#1-présentation-du-projet)
2. [Dataset BDD100K](#2-dataset-bdd100k)
3. [Structure du projet](#3-structure-du-projet)
4. [Pipeline complet](#4-pipeline-complet)
5. [Draft 03 — Classification CNN](#5-draft-03--classification-cnn-3-modèles)
6. [Draft 04 — Détection YOLOv8n](#6-draft-04--détection-yolov8n-v1)
7. [Résultats & Comparaison](#7-résultats--comparaison)
8. [Application Next.js — Test du modèle](#8-application-nextjs--test-du-modèle)
9. [Installation & Démarrage](#9-installation--démarrage)
10. [Environnements d'exécution](#10-environnements-dexécution)

---

## 1. Présentation du projet

Ce projet implémente un pipeline complet de **Deep Learning supervisé** pour la détection et la classification d'objets urbains critiques, dans le cadre de la conduite autonome.

### Problématique

La conduite autonome nécessite de détecter ET localiser simultanément plusieurs types d'objets en temps réel, dans des conditions variables (jour/nuit, météo, densité de trafic). Le défi est de traiter des scènes complexes avec un fort déséquilibre entre les classes (ratio max/min = **5244×**) tout en respectant la contrainte de **≥ 30 FPS** pour le temps réel.

### Objectifs

- **Draft 03** : Identifier le meilleur backbone CNN pour la classification (1 label/image)
- **Draft 04** : Passer à la détection complète avec bounding boxes (N objets/image)
- **Application** : Valider le modèle sur des images réelles via une interface web

### 9 Classes détectées

| ID | Classe | Catégorie |
|----|--------|-----------|
| 0 | person | 🔴 Critique sécurité |
| 1 | rider | 🟠 Rare |
| 2 | car | 🔵 Normal |
| 3 | bus | 🟠 Rare |
| 4 | truck | 🔵 Normal |
| 5 | bike | 🔵 Normal |
| 6 | motor | 🟠 Rare |
| 7 | traffic light | 🔴 Critique sécurité |
| 8 | traffic sign | 🔴 Critique sécurité |

> La classe `train` (136 exemples) a été supprimée — en dessous du seuil minimal de 500 exemples.

---

## 2. Dataset BDD100K

| Propriété | Valeur |
|-----------|--------|
| Nom | Berkeley DeepDrive 100K |
| Images totales | 79 863 (après nettoyage) |
| Objets annotés | 1 286 871 |
| Résolution | 1280×720 px |
| Split | Train : 69 863 · Val : 10 000 · Test : 20 000 |
| Format | JSON (annotations) + YOLO (.txt labels) |
| Domaine | Conduite urbaine réelle — USA |

### Conclusions EDA

```
1. Déséquilibre extrême 5244× (car=55.4% vs motor=0.23%)
   → WeightedRandomSampler + label_smoothing=0.1

2. traffic light médiane = 263px² (≈ 16×16 pixels)
   → imgsz=416 requis pour la détection (v1 : 320)

3. 18.4 objets par image en moyenne
   → NMS (Non-Maximum Suppression) indispensable

4. 40% des images nocturnes
   → Augmentation HSV luminosité (hsv_v=0.4)

5. Classes rares (rider=4517, motor=3002 exemples)
   → copy_paste=0.3 + mosaic=1.0 dans YOLOv8
```

---

## 3. Structure du projet

```
Projet_Deep_Learning/
│
├── version_1/                          # Draft 03 — Classification CNN
│   ├── resnet50-v1-train_ok.ipynb      # Notebook ResNet50
│   ├── mobilenet-v1-train_ok.ipynb     # Notebook MobileNetV3
│   └── efficientnet-b4-train_          # Notebook EfficientNet-B4
│       comparaison_ok.ipynb            # + Comparaison finale 3 modèles
│
├── Version_2/                          # Draft 04 — Détection YOLOv8n
│   ├── modeling-v2-yolo.ipynb          # Notebook YOLOv8n principal (Kaggle)
│   └── modeling-v2-yolo_colab.ipynb    # Version adaptée Google Colab
│
├── results_V1/                         # Outputs Draft 03 (Classification)
│   ├── resnet50_metrics.json
│   ├── mobilenetv3_metrics.json
│   ├── efficientnet_b4_metrics.json
│   ├── backbone_comparison.png
│   └── backbone_choice.json            # Backbone retenu : ResNet50
│
├── results_V2/                         # Outputs Draft 04 (Détection)
│   ├── yolo_metrics_complet.png        # AP + P/R + F1 par classe
│   ├── yolo_predictions.png            # Prédictions sur images réelles
│   ├── yolo_evaluation.png             # Dashboard métriques globales
│   ├── yolo_learning_curves.png        # Courbes convergence 8 epochs
│   └── yolo_results_summary.json       # Toutes les métriques numériques
│
├── eda-draft-v1.ipynb                  # Notebook EDA & Preprocessing
├── urban-detection-app/                # Application Next.js + FastAPI
│   ├── backend/                        # API Python FastAPI + YOLOv8
│   │   ├── main.py
│   │   └── requirements.txt
│   ├── app/                            # Next.js App Router
│   ├── components/                     # Composants React
│   └── lib/                            # Types TypeScript + API calls
└── README.md
```

---

## 4. Pipeline complet

```
BDD100K Dataset
      │
      ▼
┌─────────────────────────────────┐
│   EDA & Preprocessing           │
│   eda-draft-v1.ipynb            │
│   → 9 classes (train supprimée) │
│   → WeightedRandomSampler       │
│   → label_smoothing=0.1         │
└──────────────┬──────────────────┘
               │
       ┌───────┴────────┐
       ▼                ▼
┌──────────────┐  ┌──────────────────┐
│  Draft 03    │  │    Draft 04      │
│  version_1/  │  │    Version_2/    │
│              │  │                  │
│  ResNet50    │  │  YOLOv8n         │
│  MobileNetV3 │  │  (détection      │
│  EfficientNet│  │   + bbox)        │
│              │  │                  │
│  → backbone  │  │  → best.pt       │
│    retenu    │  │                  │
└──────┬───────┘  └────────┬─────────┘
       │                   │
       └─────────┬─────────┘
                 ▼
    ┌────────────────────────┐
    │   Application Next.js  │
    │   urban-detection-app/ │
    │   Test sur images réel │
    └────────────────────────┘
```

---

## 5. Draft 03 — Classification CNN (3 Modèles)

### Objectif

Identifier la **classe dominante** d'une image entière parmi les 9 classes BDD100K. Tâche de **classification multi-classes supervisée** — 1 label par image.

### Configuration commune

```python
IMG_SIZE       = 160                          # Résolution images
Loss           = CrossEntropyLoss(            # Pas de class_weights
                   label_smoothing=0.1)       # Anti-surconfiance car
Sampler        = WeightedRandomSampler        # Val set équilibré
Tête           = Dropout(0.5) + Linear(→ 9)  # BN supprimé (instabilité)
GPU            = 2× T4 Kaggle                 # Batch = 32
```

### Protocole — 2 phases d'entraînement

```
Phase 1 (2 epochs) : Geler le backbone, entraîner seulement la tête
                     → lr élevé (1e-3) sur les couches de classification

Phase 2 (3 epochs) : Dégeler tout, fine-tune complet
                     → lr différenciés par couche
                       couches profondes : lr très faible (1e-5)
                       couches de tête   : lr normal (5e-4)
```

### Les 3 modèles testés

**ResNet50 (Microsoft, 2015)**
```
Architecture : 50 couches + skip connections (connexions résiduelles)
→ Évite le problème de gradient vanishing sur les réseaux profonds
→ Apprend les résidus (différences) plutôt que les valeurs directes
Paramètres   : 23M
```

**MobileNetV3 (Google, 2019)**
```
Architecture : Depthwise Separable Convolutions
→ Décompose une convolution classique en 2 étapes légères
→ 8-9× moins de calculs qu'une convolution standard
Paramètres   : 5M (le plus léger)
```

**EfficientNet-B4 (Google Brain, 2019)**
```
Architecture : Compound Scaling
→ Échelle simultanée largeur + profondeur + résolution
→ Optimisation automatique des 3 dimensions
Paramètres   : 19M
Fix requis   : cudnn.deterministic=False (incompatible DataParallel)
```

### Métriques utilisées

| Métrique | Formule | Justification |
|----------|---------|---------------|
| **Accuracy** | nb_correct / total | Mesure globale sur 9 classes |
| **F1_person** | 2×P×R/(P+R) sur person | Classe critique sécurité |
| **FPS** | images/seconde | Contrainte temps réel ≥ 30 |

```
Score composite = 40% Accuracy + 40% F1_person + 20% FPS normalisé
→ Priorité donnée à F1_person : rater un piéton = danger réel
```

### Résultats Draft 03

| Modèle | Accuracy | F1_person | FPS | Score |
|--------|----------|-----------|-----|-------|
| **ResNet50** | **75.5%** | **49.5%** | **173** | **0.700 🏆** |
| MobileNetV3 | 69.9% | 35.0% | 168 | 0.614 |
| EfficientNet-B4 | 69.8% | 31.8% | 38.9 | 0.451 |

### ✅ Backbone retenu : ResNet50

```
→ Meilleure Accuracy  : 75.5%
→ Meilleur F1_person  : 49.5% (priorité sécurité)
→ Meilleur FPS        : 173 (largement > 30 FPS)
→ Score composite     : 0.700
```

### Limitations identifiées → justifient Draft 04

```
❌ rider / bus / motor → 0% systématiquement
   Ces classes ne sont jamais dominantes dans une image

❌ Pas de localisation bbox
   On sait QUE c'est une voiture mais pas OÙ elle est

❌ Accuracy trompeuse avec déséquilibre 5244×
   Le modèle prédit toujours les classes fréquentes
```

---

## 6. Draft 04 — Détection YOLOv8n (v1)

### Pourquoi passer à YOLOv8

```
Classification (Draft 03) :
→ 1 prédiction par image : "il y a une voiture"
→ Impossible à utiliser en conduite autonome

Détection (Draft 04) :
→ N prédictions par image avec coordonnées exactes :
  "voiture à x=340 y=120 w=200 h=150, confiance=0.91"
  "piéton à x=50 y=80 w=45 h=98,   confiance=0.73"
  "feu rouge à x=600 y=30 w=22 h=45, confiance=0.61"
```

**Comparaison architectures détection :**

| Architecture | FPS | Petits objets | Choix |
|-------------|-----|---------------|-------|
| Faster R-CNN | 7 | Moyen | ❌ Trop lent |
| SSD | 59 | Faible | ❌ traffic light invisible |
| **YOLOv8n** | **65** | **Excellent (FPN)** | **✅ Retenu** |

### Configuration v1

```python
Modèle        = YOLOv8n (3.2M params)   # nano — le plus rapide
imgsz         = 320                      # rapide, budget GPU 30h
epochs        = 8                        # convergence partielle
batch         = 32 (16 × 2 GPU T4)      # batch=-1 interdit multi-GPU
optimizer     = AdamW, lr0=5e-3          # convergence rapide
warmup_epochs = 1                        # warmup réduit
patience      = 5                        # early stopping

# Solutions classes rares
cls_pw        = 0.5                      # pondère classes rares [0,1]
copy_paste    = 0.3                      # copie objets rares entre images
mosaic        = 1.0                      # 4 images combinées en 1

# Augmentation (justifiée par EDA)
hsv_v         = 0.4                      # luminosité → 40% nuit BDD100K
fliplr        = 0.5                      # flip horizontal
flipud        = 0.0                      # pas de flip vertical (conduite)
scale         = 0.3                      # zoom multi-échelle
```

### Métriques utilisées

| Métrique | Définition | Priorité |
|----------|-----------|---------|
| **mAP@0.5** | AP moyen toutes classes à IoU≥0.5 | ⭐ Principale |
| **mAP@0.5:0.95** | AP moyen IoU de 0.5 à 0.95 | Précision localisation |
| **Recall** | VP / (VP+FN) — objets trouvés | ⭐ Priorité sécurité |
| **Precision** | VP / (VP+FP) — fiabilité | Important |
| **F1 par classe** | 2×P×R/(P+R) | Équilibre P/R |
| **AP par classe** | Aire sous courbe P-R | Analyse par classe |
| **FPS** | Images/seconde | Contrainte temps réel |

```
Recall prioritaire car :
→ Rater 1 piéton = ACCIDENT POTENTIEL ❌
→ Fausse alarme = freinage inutile ⚠️ (moins grave)
```

### Résultats v1

**Métriques globales :**

| Métrique | Valeur |
|----------|--------|
| mAP@0.5 | **23.5%** |
| mAP@0.5:0.95 | **12.2%** |
| Mean Precision | **39.6%** |
| Mean Recall | **25.7%** |
| Mean F1 | **29.9%** |
| **FPS** | **65 ✅ (> 30 FPS)** |

**AP par classe v1 :**

| Classe | AP@0.5 | vs Draft 03 |
|--------|--------|-------------|
| car | 30.3% | — |
| bus | 22.8% | 0% → 22.8% ✅ |
| truck | 22.6% | — |
| traffic sign | 9.7% | — |
| person | 8.5% | Recall=26.1% ⚠️ |
| traffic light | 5.5% | trop petit à 320px ⚠️ |
| motor | 4.4% | 0% → 4.4% ✅ |
| rider | 4.0% | 0% → 4.0% ✅ |
| bike | 2.2% | — |

### Points forts v1

```
✅ FPS = 65  →  2× le seuil temps réel requis
✅ Classes rares débloquées : rider/bus/motor 0% → détectées
✅ Localisation bbox opérationnelle pour la conduite autonome
✅ Courbes saines — pas d'overfitting détecté
✅ best.pt = 6.2 MB — modèle léger et déployable
```

### Limitations v1 → pistes d'amélioration

```
⚠️ person Recall=26.1% → Precision > Recall (risque sécurité)
⚠️ imgsz=320 → traffic light (263px²) quasi invisible
⚠️ 8 epochs → courbes encore en progression, non convergées
⚠️ YOLOv8n (3.2M) — capacité limitée pour 9 classes complexes

Optimisations suggérées (non implémentées) :
→ YOLOv8s (11.2M params) pour +mAP
→ imgsz=416 pour petits objets
→ 20 epochs pour convergence complète
→ SGD optimizer pour meilleure stabilité longue durée
→ Focal Loss pour améliorer Recall sur classes critiques
```

---

## 7. Résultats & Comparaison

### Draft 03 vs Draft 04

| Critère | Draft 03 (ResNet50) | Draft 04 (YOLOv8n) |
|---------|--------------------|--------------------|
| Tâche | Classification | Détection bbox |
| Métrique principale | Accuracy = 75.5% | mAP@0.5 = 23.5% |
| FPS | 173 | 65 ✅ |
| Localisation bbox | ❌ | ✅ |
| Multi-objets | ❌ | ✅ |
| rider | 0% | 4.0% ✅ |
| bus | 0% | 22.8% ✅ |
| motor | 0% | 4.4% ✅ |
| Conduite autonome | ❌ Inutilisable | ✅ Applicable |

> **Note :** La baisse apparente du F1 person (49.5% → 30.9%) n'est pas une régression.
> Ce sont deux métriques incomparables : la classification évalue 1 label par image,
> la détection exige en plus une localisation précise (IoU ≥ 0.5) — tâche bien plus difficile.

---

## 8. Application Next.js — Test du modèle

Une application web complète permet de tester le modèle YOLOv8n en conditions réelles.

### Architecture

```
┌─────────────────────────────────────────────┐
│           NAVIGATEUR (port 3000)            │
│                                             │
│   Next.js 14 · TypeScript · TailwindCSS     │
│   Framer Motion · Recharts · shadcn/ui      │
│                                             │
│   ImageUploader   →   DetectionResult       │
│   (drag & drop)       (image + bbox)        │
│                                             │
│   DetectionTable  →   MetricsDashboard      │
│   (résultats)         (mAP, FPS, AP/classe) │
└──────────────────────┬──────────────────────┘
                       │ HTTP POST /detect
                       │ image base64 + confidence
┌──────────────────────▼──────────────────────┐
│            FASTAPI (port 8000)              │
│   Python · Uvicorn · Pydantic v2            │
│                                             │
│   1. Décodage base64 → NumPy (OpenCV)       │
│   2. Inférence YOLOv8n (Ultralytics)        │
│   3. Dessin bounding boxes (OpenCV)         │
│   4. Encodage PNG → base64                  │
│   5. Retour JSON structuré                  │
│                                             │
│   Modèle : best.pt (YOLOv8n BDD100K)       │
└─────────────────────────────────────────────┘
```

### Stack technique

| Couche | Technologie |
|--------|-------------|
| Frontend | Next.js 14 (App Router) + TypeScript |
| Styles | TailwindCSS + shadcn/ui |
| Animations | Framer Motion |
| Graphiques | Recharts |
| Backend | FastAPI + Uvicorn |
| Détection | Ultralytics YOLOv8 |
| Vision | OpenCV (headless) |

### Fonctionnalités

```
✅ Upload image — drag & drop ou sélection fichier
✅ Bounding boxes colorées par type de classe
   🔴 Rouge  : person, traffic light, traffic sign (critique)
   🟠 Orange : rider, bus, motor (rare)
   🔵 Bleu   : car, truck, bike (normal)
✅ Tableau résultats — filtrable par classe, triable par confiance
✅ Dashboard métriques — mAP, FPS, AP par classe (graphique)
✅ Seuil de confiance ajustable (10% → 90%)
✅ Historique des 5 dernières détections
✅ Téléchargement de l'image annotée
✅ Indicateur statut connexion API
```

### Installation & Démarrage

**Prérequis :**
```
Node.js ≥ 18  |  Python ≥ 3.10  |  best.pt dans backend/
```

**Backend FastAPI :**
```bash
cd urban-detection-app/backend
python -m venv venv
venv\Scripts\activate          # Windows
pip install -r requirements.txt
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

**Frontend Next.js :**
```bash
cd urban-detection-app
npm install
npm run dev
```

**Accès :**

| Interface | URL |
|-----------|-----|
| Application web | http://localhost:3000 |
| API FastAPI | http://localhost:8000 |
| Swagger docs | http://localhost:8000/docs |

### API Reference

**POST `/detect`**
```json
// Requête
{
  "image": "data:image/jpeg;base64,/9j/4AAQ...",
  "confidence": 0.25
}

// Réponse
{
  "success": true,
  "detections": [
    {
      "class_name": "car",
      "category": "normal",
      "confidence": 0.87,
      "bbox": { "x1": 120, "y1": 200, "x2": 380, "y2": 420 }
    }
  ],
  "annotated_image": "data:image/png;base64,iVBORw0...",
  "inference_time_ms": 45.2,
  "total_objects": 7
}
```

---

## 9. Installation & Démarrage

### Prérequis

| Logiciel | Version |
|----------|---------|
| Python | ≥ 3.10 |
| Node.js | ≥ 18.0 |
| CUDA (optionnel) | 11.8+ pour GPU |

### Kaggle (environnement principal)

```
Datasets requis :
✅ marquis03/bdd100k              (images JSON)
✅ a7madmostafa/bdd100k-yolo      (labels YOLO)
✅ khoullass/eda-results-bdd100k  (résultats EDA)
✅ khoullass/pipeline-config      (configuration pipeline)

GPU : 2× T4 Kaggle | Budget : 30h/semaine
```

### Google Colab

```bash
# Cell 0 — Monter Drive
from google.colab import drive
drive.mount('/content/drive')

# Cell 1 — Télécharger BDD100K via API Kaggle
# (uploader kaggle.json au préalable)
!kaggle datasets download -d a7madmostafa/bdd100k-yolo -p /content/

# Les outputs sont sauvegardés sur Google Drive
# → permanents après fermeture de la session
```

### Variables d'environnement

```env
# .env.local (frontend)
NEXT_PUBLIC_API_URL=http://localhost:8000

# Backend
YOLO_MODEL_PATH=best.pt
```

---

## 10. Environnements d'exécution

| Notebook | Kaggle | Colab | GPU requis |
|----------|--------|-------|-----------|
| eda-draft-v1.ipynb | ✅ | ✅ | Non |
| version_1/ (CNN) | ✅ | ✅ | Oui (T4) |
| Version_2/ (YOLO) | ✅ | ✅ | Oui (T4) |
| urban-detection-app/ | Local | Local | Non |

### Différences Kaggle vs Colab

| Paramètre | Kaggle | Colab |
|-----------|--------|-------|
| GPU | 2× T4 (30h/sem) | 1× T4 gratuit |
| `device` | `'0,1'` | `'0'` |
| `batch` | `32` | `16` |
| `cache` | `'ram'` | `'disk'` |
| Outputs | `/kaggle/working/` | Google Drive |
| Dataset | `/kaggle/input/` | `/content/` |

---

## Auteurs

Projet académique — Deep Learning  
4ème année Informatique — Université Polytechnique de Sfax  
Encadrant : Dr. Salah Gontara

---

## Références

- [BDD100K Dataset](https://www.vis.xyz/bdd100k/) — Berkeley DeepDrive
- [Ultralytics YOLOv8](https://github.com/ultralytics/ultralytics)
- [PyTorch](https://pytorch.org/)
- [FastAPI](https://fastapi.tiangolo.com/)
- [Next.js 14](https://nextjs.org/)
