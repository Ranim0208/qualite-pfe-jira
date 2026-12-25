# Pareto des défauts : périmètres A, B, C et D (phase Analyze)

> Responsable : Ryned. État mesuré : tag `v0-baseline` (commit `d6a2093`), rescan SonarQube avec `npm ci` (`docs/mesures/v0-rescan/`).
> Image : `docs/pareto.png`. Données : `docs/mesures/analyse/pareto.csv`.

![Pareto des défauts A, B, C et D](pareto.png)

## Commande (rejouable)

```bash
git clone https://github.com/souaryned/pfe-backend ../pfe-backend
git clone https://github.com/inesCherif/FrontendPFE ../FrontendPFE
python analyse/analyse_pareto_dora.py --backend ../pfe-backend --frontend ../FrontendPFE
```

Le script lit uniquement les mesures déjà versionnées dans `docs/mesures/` et le tag `v0-baseline`. Une seule valeur est saisie à la main : l'injection HTML, prouvée par une capture (`docs/mesures/v0/preuve-xss-avant.png`).

## Méthode

1. **Regrouper** les violations relevées en phase Measure par **motif** (cause de même nature), et non fichier par fichier.
2. **Compter** la fréquence de chaque motif avec l'outil qui l'a mesurée.
3. **Pondérer** par la gravité, sur une échelle alignée sur SonarQube : Info 1, Mineur 2, Majeur 3, Critique 4.
4. **Trier**, calculer la part cumulée et repérer les motifs qui font 80 % du total.

## Données

| Motif | Fréquence | Source (outil) | Gravité | Score pondéré | Statut |
|-------|-----------|----------------|---------|---------------|--------|
| Promesses non attendues (S9383) | **39** (A 10, B 7, C 8, D 14) | SonarQube, `sonarqube-bugs-vulns-*.csv` | Majeur | **117** | Corrigé partout : 0 bug sur `develop` (PR #61, #73, #83) |
| Règles ESLint non respectées | **20** (15 erreurs, 5 avertissements) | ESLint, `eslint-frontend.json` de chaque périmètre | Mineur / Info | **35** | 20 erreurs restantes. `npm run lint` est dans la CI mais non bloquant |
| Fichiers trop complexes (complexité > 30) | **18** (A+B 9, C 2, D 7) | SonarQube, `sonarqube-perimetre-*.csv` | Majeur | **54** | Non traité |
| URL de l'API écrite en dur | **10** (A+B 7, C+D 3) | `git grep localhost:5000 v0-baseline` | Mineur | **20** | Corrigé (PR #59 : `API_BASE_URL` lue dans `VITE_API_URL`) |
| Audits d'accessibilité échoués | **7** (A et B seulement) | Lighthouse, `v0/lighthouse-*.json` | Majeur | **21** | B corrigé (100/100), A conforme (95) |
| API exposée (route ouverte, CORS `*`, injection HTML) | **3** | Scan de routes, SonarQube S5122, capture | Critique | **12** | Corrigé (B1, B2, B7) |
| Autres bugs SonarQube (CSS dupliqué, S4656) | **1** | SonarQube | Majeur | **3** | Corrigé (C) |
| Aucun test automatisé (couverture 0 %) | **1** (constat global) | Jest | Critique | **4** | Partiel : 82 tests |
| **Total** | **99** | | | **266** | |

## Lecture

- **Un motif domine encore, et plus qu'avant.** Les promesses non attendues passent de 32 % (A+B) à **39 %** des occurrences et **44 %** du score pondéré. C et D confirment le diagnostic : 22 bugs de plus viennent de la même règle S9383, dans les pages de tâches, de réunions et de validations.
- **Trois motifs font 78 % des occurrences** (S9383, ESLint, complexité) et 77 % du score. Le seuil de 80 % est franchi avec le 4e motif dans les deux vues (88 % et 85 %). La concentration est meilleure qu'avec A+B seuls (5 motifs sur 7).
- **ESLint monte au 2e rang en fréquence** (20), parce que C et D ajoutent 9 règles non respectées. En vue pondérée il redescend au 3e rang : la complexité (54) pèse plus lourd que lui (35).
- **Un défaut de processus, pas une suite d'erreurs isolées.** Une seule règle (`no-floating-promises`) aurait évité 39 bugs sur les 47 du projet. Le retour de ces bugs est maintenant bloqué par le Quality Gate à 0 bug (PR #84).
- **La fréquence seule sous-estime la sécurité.** L'API exposée ne compte que 3 occurrences, mais chacune est critique ; la vue pondérée corrige en partie ce biais.
- **Le Pareto classe les symptômes, l'Ishikawa remonte aux causes** : l'absence de tests n'apparaît qu'une fois, mais reste une cause racine dans les Ishikawa A, B et C (`docs/ishikawa-C.md`).

## Décision

| Priorité | Motif | Pourquoi |
|----------|-------|----------|
| 1 | Promesses non attendues | Rang 1 dans les deux vues. **Fait** et verrouillé par le Quality Gate à 0 bug (PR #84). |
| 2 | Fichiers trop complexes | Rang 3 en fréquence, 2 en pondéré, non traité. Cibler les points chauds (`docs/points-chauds.md`), pas les 18 fichiers. |
| 3 | ESLint | `npm run lint` est déjà dans la CI mais non bloquant (`continue-on-error`). Corriger les 20 erreurs, puis le rendre bloquant. |
| Laissé en l'état | `Dashboardpage.jsx` (complexité 47) | Complexe mais rarement modifié (2 commits) : voir `docs/points-chauds.md`. |

## Limites

- **Gravités** : celles de SonarQube quand elles existent, sinon un choix d'équipe (complexité et accessibilité : Majeur ; URL en dur : Mineur). Ce choix est discutable et peut changer l'ordre de la vue pondérée.
- **Lighthouse n'a pas été mesuré pour C et D** : la ligne accessibilité (7) ne couvre que A et B. Elle est donc sous-estimée pour le projet entier.
- **URL en dur** : comptées par `git grep` sur les fichiers des quatre périmètres, au tag `v0-baseline`.
- **7 bugs SonarQube restent hors périmètre** (47 au total, moins 10 en A, 7 en B, 9 en C et 14 en D). Ils ne sont pas dans ce Pareto.
- **Fichier partagé** : `TaskValidationHistoryModal.jsx` figure dans C et D ; il est compté une seule fois (en C).
- **Mesure à l'état zéro** : toutes les données viennent de `v0-baseline`, avant corrections. Les colonnes « Statut » décrivent l'état actuel de `develop`.
