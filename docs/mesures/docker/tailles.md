# DK3 : taille des images Docker avant et après

Mesures du 24/12/2026, Docker Desktop 4.66.1 (moteur 29.3.1), même code source.

- **Avant** : Dockerfiles de référence naïfs (`backend-avant.txt`, `frontend-avant.txt`), écrits pour la comparaison.
- **Après** : `backend/Dockerfile` et `frontend/Dockerfile` (DK1), avec les correctifs Trivy (`fix/images-trivy`).

| Image | Avant (disque) | Après (disque) | Gain | Avant (contenu) | Après (contenu) |
|---|---|---|---|---|---|
| Backend | 1,83 Go | 304 Mo | -83 % | 452 Mo | 72,8 Mo |
| Frontend | 1,98 Go | 91,5 Mo | -95 % | 500 Mo | 25,9 Mo |

## Explication du gain
- Image de base `node:22-alpine` au lieu de `node:22`
- Backend : dépendances de développement exclues (`npm ci --omit=dev`)
- Frontend : multi-stage, seul le dossier compilé est servi par nginx

## Effet des correctifs Trivy
Par rapport aux images DK1, le backend passe de 299 à 304 Mo et le frontend de 82,8 à 91,5 Mo.
- `apk upgrade` ajoute une couche, et la suppression de `npm` dans une couche ultérieure ne libère pas sa place
- L'image de base `nginx-unprivileged` 1.30 est plus grosse que la 1.28
- `apk upgrade` installe les paquets du jour : deux builds à des dates différentes peuvent différer

## Reproduire
    docker build -f docs/mesures/docker/backend-avant.txt -t dk3-backend-avant backend
    docker build -f docs/mesures/docker/frontend-avant.txt -t dk3-frontend-avant frontend
    docker build -t dk3-backend-apres backend
    docker build -t dk3-frontend-apres frontend
    docker images
