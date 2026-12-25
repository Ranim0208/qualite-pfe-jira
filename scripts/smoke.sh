#!/usr/bin/env bash
# Test de fumee (CD3) : verifie que l'application deployee repond.
# Usage : scripts/smoke.sh [URL_API] [URL_FRONTEND]
# Code de sortie : 0 si tout repond, 1 sinon (le pipeline devient rouge).
set -u

API="${1:-http://localhost:5000}"
WEB="${2:-http://localhost:5173}"
ESSAIS="${SMOKE_ESSAIS:-20}"
PAUSE="${SMOKE_PAUSE:-3}"
echec=0

# Attend qu'une URL reponde avec le code attendu (essais limites).
attendre() {
  local nom="$1" url="$2" attendu="$3" code="000" i
  for i in $(seq 1 "$ESSAIS"); do
    code=$(curl -s -o /dev/null -w '%{http_code}' --max-time 5 "$url" || true)
    [ "$code" = "$attendu" ] && { echo "OK    $nom ($code)"; return 0; }
    sleep "$PAUSE"
  done
  echo "ECHEC $nom : $url repond $code au lieu de $attendu"
  return 1
}

attendre "API point de sante"       "$API/health"      200 || echec=1
attendre "Frontend page d'accueil"  "$WEB/"            200 || echec=1
# Une route protegee doit refuser sans jeton : prouve que l'API et son filtre d'authentification tournent.
attendre "API route protegee (401)" "$API/api/projects"   401 || echec=1

# Connexion avec des identifiants faux : l'API doit repondre 4xx (base joignable), jamais 5xx.
code=$(curl -s -o /dev/null -w '%{http_code}' --max-time 10 -X POST -H 'Content-Type: application/json' \
  -d '{"email":"smoke@example.com","password":"motdepasse-faux"}' "$API/api/auth/login" || true)
case "$code" in
  4??) echo "OK    API connexion refusee proprement ($code)" ;;
  *)   echo "ECHEC API connexion : code $code (attendu 4xx)"; echec=1 ;;
esac

if [ "$echec" -eq 0 ]; then echo "SMOKE TEST : SUCCES"; else echo "SMOKE TEST : ECHEC"; fi
exit "$echec"
