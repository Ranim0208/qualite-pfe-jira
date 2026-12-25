#!/usr/bin/env bash
# Deploiement reproductible (CD2) : recupere les images publiees et demarre l'environnement.
# Usage : scripts/deploy.sh [environnement] [tag]
#   environnement : staging (defaut) ou dev  -> fichier infra/<environnement>.env
#   tag           : tag des images dans GHCR (defaut : latest). Ex : sha-1a2b3c4
# Variables : JWT_SECRET (obligatoire), REGISTRE (defaut ghcr.io/ranim0208),
#             SIMULER_PANNE=1 (demonstration : arrete l'API avant le test de fumee).
set -euo pipefail

ENV_NAME="${1:-staging}"
TAG="${2:-latest}"
REGISTRE="${REGISTRE:-ghcr.io/ranim0208}"
RACINE="$(cd "$(dirname "$0")/.." && pwd)"
cd "$RACINE"

[ -f "infra/$ENV_NAME.env" ] || { echo "Environnement inconnu : infra/$ENV_NAME.env introuvable"; exit 2; }
[ -n "${JWT_SECRET:-}" ]     || { echo "JWT_SECRET doit etre defini (jamais dans le depot)"; exit 2; }
command -v docker >/dev/null || { echo "Docker est requis"; exit 2; }

# Charge les parametres de l'environnement (ports, base, redemarrage) pour le test de fumee.
set -a; . "infra/$ENV_NAME.env"; set +a

export BACKEND_IMAGE="$REGISTRE/qualite-pfe-backend:$TAG"
export FRONTEND_IMAGE="$REGISTRE/qualite-pfe-frontend:$TAG"
COMPOSE=(docker compose --env-file "infra/$ENV_NAME.env")

echo "== Deploiement : env=$ENV_NAME tag=$TAG"
echo "   $BACKEND_IMAGE"
echo "   $FRONTEND_IMAGE"

"${COMPOSE[@]}" pull backend frontend
"${COMPOSE[@]}" up -d --no-build --wait --wait-timeout 180 || {
  echo "== Echec du demarrage, journaux :"
  "${COMPOSE[@]}" logs --no-color --tail 80
  exit 1
}

# Demonstration CD3 : SIMULER_PANNE=1 arrete l'API pour prouver que le test de fumee fait echouer le deploiement.
if [ "${SIMULER_PANNE:-0}" = "1" ]; then
  echo "== PANNE SIMULEE : arret du backend"
  "${COMPOSE[@]}" stop backend
fi

# Memorise la version deployee (utile pour DORA et pour savoir quoi remettre en cas d'echec).
echo "$TAG" > ".deploiement-$ENV_NAME"
echo "== Demarrage termine, test de fumee"
SMOKE_ESSAIS="${SMOKE_ESSAIS:-20}" bash scripts/smoke.sh \
  "http://localhost:${BACKEND_PORT:-5000}" "http://localhost:${FRONTEND_PORT:-5173}"
