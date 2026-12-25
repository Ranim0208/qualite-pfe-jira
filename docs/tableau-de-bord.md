# Tableau de bord avant / après (périmètres A et B)

> Avant : tag `v0-baseline` (`d6a2093`), rescan avec `npm ci`. Après : `develop`, mêmes outils et mêmes réglages.
> A mesuré au commit `01a0cb9` (`docs/mesures/v1-A/`), B au commit `55f4f35` (`docs/mesures/v1/`).

## Périmètre A (Projets, Sprints, Dashboard) : Mehdi

| Indicateur | Outil | Avant | Après | Évolution | Verdict |
|------------|-------|-------|-------|-----------|---------|
| Bugs (S9383) | SonarQube | 10 | 0 | -10 | Amélioré |
| Tests | Jest/Supertest | 0 | 16 | +16 | Amélioré (accès seulement) |
| Accessibilité `/dashboard` | Lighthouse | 95 | 95 | 0 | Déjà au-dessus de la cible (90) : constat |
| Performance `/dashboard` (médiane) | Lighthouse | 86 | 90 | +4 | Bruit de mesure (essais de 76 à 94) : aucun gain annoncé |
| Complexité (dashboard.js, useMyProject.js, Dashboardpage.jsx) | SonarQube | 92 / 85 / 47 | inchangée | 0 | Non traité |

## Périmètre B (Utilisateurs, Auth, User Stories, Rapports) : Ranim

| Indicateur | Outil | Avant | Après | Évolution | Verdict |
|------------|-------|-------|-------|-----------|---------|
| Bugs (S9383) | SonarQube | 7 | 0 | -7 | Amélioré |
| Vulnérabilités (CORS, S5122) | SonarQube | 1 | 0 | -1 | Amélioré |
| Routes protégées | Scan de routes | 50/51 | 51/51 | +1 | Amélioré |
| Accessibilité Connexion / User Stories | Lighthouse | 78 / 77 | 100 / 100 | +22 / +23 | Amélioré (cible ≥ 90) |
| Injection HTML dans les rapports | Test manuel | Exécutée | Bloquée | n/a | Amélioré (`preuve-xss-avant.png`, `v1/preuve-xss-apres.png`) |
| Tests / couverture lignes | Jest/Supertest | 0 / 0 % | 12 / 16,85 % | +12 / +16,85 pts | Partiel |
| Complexité (TabReports.jsx, reports.js, Reportgenerator.js) | SonarQube | 55 / 39 / 35 | inchangée | 0 | Non traité |

## Vue globale

| Indicateur | Avant | Après | Remarque |
|------------|-------|-------|----------|
| Bugs, projet entier | 47 | 30 | Les 30 restants sont dans les périmètres C et D |
| Bugs A + B | 17 | 0 | Une seule règle (S9383) |

## Ce qui n'a pas changé (dit franchement)

- Complexité des gros fichiers, tests de logique métier, valeur par défaut `localhost:5000`.
- `npm audit` : 15 failles backend au départ contre 30 en v1. Ce n'est pas une régression du code : la base des failles évolue avec la date. Constat, pas preuve.
- ESLint et gitleaks : mesurés, pas encore traités.

## Limites de la mesure (à vérifier avant la démo)

1. A et B ont été mesurés sur deux commits différents : refaire une mesure sur un seul `develop`.
2. Dans `v1-A/resume.txt`, gitleaks et le scan des routes sont notés « ECHEC » alors qu'un fichier de routes existe : relancer `mesurer-A.ps1`.
