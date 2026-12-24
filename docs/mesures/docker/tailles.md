# DK3 : taille des images Docker avant et après

Mesures du 24/12/2026, Docker Desktop 4.66.1 (moteur 29.3.1), même code source.

- **Avant** : Dockerfiles de référence naïfs (`backend-avant.txt`, `frontend-avant.txt`), écrits pour la comparaison.
- **Après** : `backend/Dockerfile` et `frontend/Dockerfile` (DK1).

| Image | Avant (disque) | Après (disque) | Gain | Avant (contenu) | Après (contenu) |
|---|---|---|---|---|---|
| Backend | 1,83 Go | 299 Mo | -84 % | 452 Mo | 71,6 Mo |
| Frontend | 1,98 Go | 82,8 Mo | -96 % | 500 Mo | 23,4 Mo |

## Explication du gain
- Image de base `node:22-alpine` au lieu de `node:22`
- Backend : dépendances de développement exclues (`npm ci --omit=dev`)
- Frontend : multi-stage, seul le dossier compilé est servi par nginx

## Reproduire
    docker build -f docs/mesures/docker/backend-avant.txt -t dk3-backend-avant backend
    docker build -f docs/mesures/docker/frontend-avant.txt -t dk3-frontend-avant frontend
    docker build -t dk3-backend-apres backend
    docker build -t dk3-frontend-apres frontend
    docker images
