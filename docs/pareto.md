# Pareto des défauts : périmètres A et B (phase Analyze)

> Responsable : Ryned. État mesuré : tag `v0-baseline` (commit `d6a2093`), rescan SonarQube avec `npm ci` (`docs/mesures/v0-rescan/`).
> Image : `docs/pareto.png`. Données : `docs/mesures/analyse/pareto.csv`.

![Pareto des défauts A et B](pareto.png)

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

| Motif | Fréquence | Source (outil) | Gravité | Score pondéré | Statut v1 (`docs/plan-action.md`) |
|-------|-----------|----------------|---------|---------------|-----------------------------------|
| Promesses non attendues (S9383) | **17** (A 10, B 7) | SonarQube, `sonarqube-bugs-vulns-A/B.csv` | Majeur (bug MAJOR) | **51** | Corrigé : 0 (A1, B6) |
| Fichiers trop complexes (complexité > 30, seuil du contrat) | **9** | SonarQube, `sonarqube-perimetre-A/B.csv` | Majeur | **27** | Non traité (A3, B5) |
| Règles ESLint non respectées | **9** (6 erreurs, 3 avertissements) | ESLint, `v0/eslint-frontend.json` | Mineur / Info | **15** | Non traité |
| Audits d'accessibilité échoués | **7** (Connexion 3, User Stories 3, Dashboard 1) | Lighthouse, `v0/lighthouse-*.json` | Majeur | **21** | B corrigé (100/100), A déjà conforme (95) |
| URL de l'API écrite en dur | **7** (A 2, B 5) | `git grep localhost:5000 v0-baseline` | Mineur | **14** | B corrigé en partie (B8), A non traité |
| API exposée (route ouverte, CORS `*`, injection HTML) | **3** | Scan de routes, SonarQube S5122, capture | Critique | **12** | Corrigé (B1, B2, B7) |
| Aucun test automatisé (couverture 0 %) | **1** (constat global) | Jest | Critique | **4** | Partiel : 28 tests |
| **Total** | **53** | | | **144** | |

## Lecture

- **Deux motifs font la moitié du problème.** Les promesses non attendues (32 %) et les fichiers trop complexes (17 %) représentent 49 % des occurrences et 54 % du score pondéré. Ce sont les deux motifs à traiter en premier.
- **Un seul motif explique un tiers des défauts.** La règle S9383 représente à elle seule 17 des 47 bugs SonarQube du projet entier. Une seule règle d'outil (`no-floating-promises` en CI) aurait empêché ces 17 bugs : c'est un défaut de processus, pas une suite d'erreurs isolées.
- **La règle des 80/20 est atteinte avec 5 motifs sur 7** (79 % après 4 motifs, 92 % après 5). La répartition est moins concentrée qu'un Pareto « idéal », parce que l'application est petite et que les motifs ont été regroupés largement.
- **La fréquence seule sous-estime la sécurité.** L'API exposée ne compte que 3 occurrences, mais chacune est critique : une route renvoyait les noms et courriels sans jeton. C'est pourquoi le périmètre B l'a corrigée en premier malgré son rang 6. La vue pondérée corrige en partie ce biais, sans l'effacer.
- **L'absence de tests n'apparaît qu'une fois**, parce que c'est un constat global (0 %) et non une violation répétée. Elle reste une cause racine dans les deux Ishikawa (A et B) : le Pareto classe les symptômes, l'Ishikawa remonte aux causes.

## Décision

| Priorité | Motif | Pourquoi |
|----------|-------|----------|
| 1 | Promesses non attendues | Rang 1 dans les deux vues. Déjà corrigé (0). À verrouiller par une règle ESLint en CI pour éviter le retour. |
| 2 | Fichiers trop complexes | Rang 2 dans les deux vues, non traité. Cibler d'abord les points chauds (`docs/points-chauds.md`), pas les 9 fichiers. |
| 3 | Accessibilité et ESLint | Corrigés pour B. ESLint à brancher dans le pipeline (même action que la priorité 1). |
| Laissé en l'état | `Dashboardpage.jsx` (complexité 47) | Complexe mais rarement modifié (2 commits) : voir `docs/points-chauds.md`. |

## Limites

- **Gravités** : celles de SonarQube quand elles existent, sinon un choix d'équipe (complexité et accessibilité : Majeur ; URL en dur : Mineur). Ce choix est discutable et peut changer l'ordre de la vue pondérée.
- **Périmètre** : A et B seulement. C et D ne sont pas encore mesurés ; les 30 bugs restants du projet sont chez eux (`docs/tableau-de-bord.md`).
- **Fichier `TabReports.jsx`** : il est compté dans B (Rapports), comme dans `docs/analyse-perimetre-A.md`.
