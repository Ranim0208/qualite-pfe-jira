# Preuves de la phase Control

| Fichier | Ce que la capture montre | Date |
|---|---|---|
| `pipeline-vert.png` | [Exécution n° 39](https://github.com/Ranim0208/qualite-pfe-jira/actions/runs/51172735946) sur `develop` : les 4 jobs sont verts | 22/12/2026 |
| `pipeline-rouge.png` | [Exécution n° 17](https://github.com/Ranim0208/qualite-pfe-jira/actions/runs/50895268524), PR #49 de démonstration : 2 bugs ajoutés volontairement, l'analyse SonarQube et `CI OK` échouent | 21/12/2026 |
| `quality-gate-ok.png` | Conditions du Quality Gate respectées : couverture 11,2 (seuil 11), bugs 30 (seuil 30), vulnérabilités 1 (seuil 1) | 21/12/2026 |
| `quality-gate-vulnerabilites-0.png` | PR #63 : 0 vulnérabilité après la limite de taille des fichiers déposés (règle S5693) | 22/12/2026 |
| `protection-branches.png` | Règles actives sur `develop` et `main` | 22/12/2026 |
| `protection-regle-pr.png` | Pull request obligatoire, 1 approbation requise | 22/12/2026 |
| `protection-regle-ci-ok.png` | Contrôle `CI OK` obligatoire avant la fusion | 22/12/2026 |
| `fusion-bloquee-pr55.png` | PR #55 : GitHub refuse la fusion sans approbation | 22/12/2026 |
| `tests-72.png` | Suite de tests du backend sur la branche de la PR #62 : 72 tests réussis | 22/12/2026 |

La PR #49 a été fermée sans fusion : elle sert uniquement à prouver que le Quality Gate bloque.
