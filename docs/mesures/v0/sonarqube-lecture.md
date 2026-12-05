# SonarQube (ISO 5055) - etat zero v0-baseline

- Outil : SonarQube Community 26.12.0.136340 + sonar-scanner-cli 12.5.0.4351_8.5.0 (Docker, versions fixees dans analyse/docker-compose.yml)
- Commit analyse : d6a2093 (tag v0-baseline), date : 2026-12-05
- Parametres : analyse/sonar-project.properties (sources backend et frontend/src)
- Commande : voir docs/mesures/commandes.md

| Mesure | Valeur | Lecture |
|---|---|---|
| Lignes de code | 15806 | taille mesurable (CSS inclus) |
| Bugs | 21 | fiabilite notee C : au moins un bug de gravite majeure |
| Vulnerabilites | 2 | securite notee C : au moins une vulnerabilite de gravite moyenne |
| Security hotspots | 0 | rien a examiner |
| Code smells | 110 | maintenabilite notee A, dette technique 535 min |
| Duplication | 8.8 % | a surveiller |
| Complexite cyclomatique / cognitive | 1807 / 979 | base pour reperer les fonctions trop complexes |
| Couverture | 0 % | aucun test automatise |
| Classes | 1 | application ecrite en fonctions : metriques orientees objet peu applicables |

Rapport brut : docs/mesures/v0/sonarqube-mesures.json
