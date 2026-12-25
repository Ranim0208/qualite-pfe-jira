#!/usr/bin/env bash
# Mesures d'un périmètre, portables (Linux, CI, Git Bash).
# Usage, depuis la racine du dépôt :  bash analyse/mesurer.sh <A|B|C|D> <dossier> [version]
#   Exemple : bash analyse/mesurer.sh A docs/mesures/v1-final/A v1-final
# SonarQube : lu seulement si SONAR_READ (jeton utilisateur) est défini.
# Variables : SONAR_HOST_URL (http://localhost:9000), SONAR_KEY (qualite-pfe-jira).
set -euo pipefail

[ $# -ge 2 ] || { echo "usage: $0 <A|B|C|D> <dossier> [version]" >&2; exit 2; }
P=$1; OUT=$2; VERSION=${3:-v1}
case $P in
  A) RE='project|sprint|dashboard' ;;
  B) RE='(app|server)\.js$|auth|report|userstor|navbar' ;;
  C) RE='task' ;;
  D) RE='meeting|validation' ;;
  *) echo "périmètre inconnu : $P" >&2; exit 2 ;;
esac
# Lecture du JSON avec node (deja requis par le projet, donc rien a installer).
lire() { node -e 'const j=JSON.parse(require("fs").readFileSync(0,"utf8"));console.log(eval(process.argv[1]))' "$1"; }

mkdir -p "$OUT"
SONAR=${SONAR_HOST_URL:-http://localhost:9000}
KEY=${SONAR_KEY:-qualite-pfe-jira}
echo "version=$VERSION commit=$(git rev-parse --short HEAD) date=$(date -u +%FT%TZ) node=$(node -v)" | tee "$OUT/resume.txt"

for d in backend frontend; do
  # npm audit et eslint renvoient un code non nul quand ils trouvent quelque chose : c'est une mesure.
  (cd "$d" && npm audit --json) > "$OUT/audit-$d.json" || true
  echo "npm audit $d : $(lire 'JSON.stringify(j.metadata.vulnerabilities)' < "$OUT/audit-$d.json")" | tee -a "$OUT/resume.txt"
done

(cd frontend && npx eslint . -f json) > "$OUT/eslint-frontend.json" || true
echo "eslint (frontend entier) : $(lire 'j.reduce((n,f)=>n+f.errorCount,0)' < "$OUT/eslint-frontend.json") erreurs" | tee -a "$OUT/resume.txt"

(cd backend && npm run test:coverage) > "$OUT/jest-couverture.txt" 2>&1 || echo "ÉCHEC des tests Jest" | tee -a "$OUT/resume.txt"
grep -E '^Tests:|All files' "$OUT/jest-couverture.txt" | tee -a "$OUT/resume.txt" || true

if [ -n "${SONAR_READ:-}" ]; then
  # Le jeton passe par l'entree standard : il n'apparait pas dans la liste des processus.
  printf 'user = "%s:"\n' "$SONAR_READ" | curl -sSf -K - \
    "$SONAR/api/measures/component_tree?component=$KEY&qualifiers=FIL&metricKeys=ncloc,complexity,code_smells,bugs,vulnerabilities&ps=500" \
    > "$OUT/sonarqube-composants.json"
  RE="$RE" lire '[`"fichier","ncloc","complexity","code_smells","bugs","vulnerabilities"`].concat(j.components
    .filter(c=>new RegExp(process.env.RE,"i").test(c.path)&&!/(^|\/)tests\//.test(c.path))
    .map(c=>{const m=Object.fromEntries(c.measures.map(x=>[x.metric,x.value]));
      return [c.path,m.ncloc,m.complexity,m.code_smells,m.bugs,m.vulnerabilities].map(v=>`"${v??""}"`).join(",")})).join("\n")' \
    < "$OUT/sonarqube-composants.json" > "$OUT/sonarqube-perimetre-$P.csv"
  echo "sonarqube : $(($(wc -l < "$OUT/sonarqube-perimetre-$P.csv") - 1)) fichiers du périmètre $P" | tee -a "$OUT/resume.txt"
else
  echo "sonarqube : non lu (SONAR_READ absent)" | tee -a "$OUT/resume.txt"
fi
