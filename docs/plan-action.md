# Plan d'action : défauts des périmètres A et B + manœuvres DevOps

> Base de départ : tag `v0-baseline` (commit `d6a2093`). Mesures « avant » : `docs/mesures/v0/` et `v0-rescan/`. Mesures « après » : `docs/mesures/v1/` (B) et `v1-A/` (A).
> Les causes racines sont un jugement d'équipe (voir `docs/IA.md`) ; familles : **Méthode, Outils, Conception, Compétences et temps**.

## 1. Défauts du périmètre A (Projets, Sprints, Dashboard) : responsable Mehdi

| N° | Défaut | Métrique témoin | Valeur de départ | Cause racine | Action | Cible | Statut v1 | Responsable |
|----|--------|-----------------|------------------|--------------|--------|-------|-----------|-------------|
| A1 | Appels asynchrones sans `await` (`useMyProject.js`, `Dashboardpage.jsx`) | Bugs SonarQube S9383 | 10 | **Outils** : aucune analyse ni lint automatique, donc aucune alerte à l'écriture | `void` devant les 10 appels (PR #27) ; règle ESLint `no-floating-promises` à ajouter en CI | 0 bug | Corrigé (0) | Mehdi |
| A2 | Aucun test sur les routes de A | Nombre de tests | 0 | **Méthode** : aucun test exigé avant fusion | 16 tests Jest/Supertest (15 routes sans jeton + jeton invalide, PR #30) ; tests de logique métier à écrire | Accès testé + logique métier | Partiel | Mehdi |
| A3 | Fichiers trop complexes (`controllers/dashboard.js`, `useMyProject.js`, `Dashboardpage.jsx`) | Complexité SonarQube | 92 / 85 / 47 | **Conception** : un contrôleur et un hook qui font trop de choses | Découper en fonctions et sous-composants | Valeur à fixer dans le contrat | Non traité | Mehdi |

## 2. Défauts du périmètre B (Utilisateurs, Auth, User Stories, Rapports) : responsable Ranim

| N° | Défaut | Métrique témoin | Valeur de départ | Cause racine | Action | Cible | Statut v1 | Responsable |
|----|--------|-----------------|------------------|--------------|--------|-------|-----------|-------------|
| B1 | Route `/api/users/role/:role` sans jeton | Scan de routes : routes protégées | 50/51 | **Méthode** : pas de relecture des routes | Middleware d'authentification (PR #9) | 51/51 | Corrigé (51/51) | Ranim |
| B2 | CORS ouvert à toutes les origines (`backend/app.js`, l. 31) | Vulnérabilités SonarQube S5122 | 1 | **Conception** : configuration CORS par défaut jamais restreinte | Origine autorisée via variable d'environnement (PR #10) | 0 | Corrigé (0) | Ranim |
| B3 | Accessibilité insuffisante (contraste, select sans étiquette, pas de `main`) | Lighthouse accessibilité (Connexion / User Stories) | 78 / 77 | **Compétences et temps** : aucune exigence d'accessibilité en PFE | Contrastes, étiquette, balise `main`, `aria-label` (PR #11) | ≥ 90 | 100 / 100 | Ranim |
| B4 | Aucun test automatisé | Nombre de tests, couverture lignes | 0 / 0 % | **Méthode** : pas de tests exigés avant fusion | Jest + Supertest (PR #7, #14) | À fixer dans le contrat | Partiel : 12 tests, 16,85 % | Ranim |
| B5 | Fichiers trop complexes (`TabReports.jsx`, `controllers/reports.js`, `Reportgenerator.js`) | Complexité SonarQube | 55 / 39 / 35 | **Conception** : logique de rapport concentrée dans quelques fichiers | Découper en modules | Valeur à fixer dans le contrat | Non traité | Ranim |
| B6 | Promesses non attendues (`Navbar`, `AuthPage`, `UserStoryPage`) | Bugs SonarQube S9383 | 7 | **Outils** : pas de lint/analyse en chaîne | `void` devant `fetchStories()` puis `navigate()` (PR #12, #21) | 0 | Corrigé (0) | Ranim |
| B7 | Injection HTML dans les rapports générés | Test manuel (captures avant/après) | HTML interprété | **Compétences et temps** : entrées utilisateur jamais échappées | Fonction `escapeHtml` (PR #17) | Aucune injection | Corrigé | Ranim |
| B8 | URL de l'API écrite en dur, pas de `.env.example` | Occurrences de `localhost:5000` | 5 | **Conception** : configuration mélangée au code | `VITE_API_URL`, `.env.example`, `backend/generated` retiré de Git (PR #15, #16) | 0 en dur | Corrigé en partie (valeur par défaut conservée) | Ranim |

**Total : 11 défauts (A : 3, B : 8).** Une seule règle (S9383) explique 17 bugs sur 47 : A1 + B6.

## 3. Les 7 manœuvres DevOps (validation finale)

| N° | Manœuvre | Pourquoi (défaut visé) | Livrable | Critère de réussite | Responsable |
|----|----------|------------------------|----------|---------------------|-------------|
| D1 | Chaîne CI (GitHub Actions) : install, lint, tests, SonarQube à chaque PR | A1, B6, A2, B4 : détecter avant la fusion | `.github/workflows/ci.yml` | PR bloquée si tests ou Quality Gate échouent | À répartir |
| D2 | Dockerfile multi-stage (backend et frontend) | B8 : environnement reproductible | `Dockerfile` | Image construite, taille réduite | À répartir |
| D3 | `docker-compose` (API, base, frontend, SonarQube) | Reproductibilité de la mesure | `docker-compose.yml` | `docker compose up` suffit | À répartir |
| D4 | `deploy.sh` | Déploiement répétable | `deploy.sh` | Déploiement sans étape manuelle | À répartir |
| D5 | Infrastructure as Code | Infra versionnée | dossier `infra/` | Environnement recréé depuis le dépôt | À répartir |
| D6 | Contrôle DevSecOps n°1 : `gitleaks` en CI | Secrets dans le code (3 signalés dans v1) | étape CI | Pipeline rouge si secret détecté | À répartir |
| D7 | Contrôle DevSecOps n°2 : `npm audit` en CI | Failles des dépendances (15 backend, 18 frontend au départ) | étape CI | Seuil de gravité défini, échec au-delà | À répartir |

> Répartition des responsables : à décider en équipe (chef de projet : Maycem). Les 7 manœuvres reprennent la liste « pas encore fait » du guide ; à ajuster si l'énoncé en impose d'autres.
