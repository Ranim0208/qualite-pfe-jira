# Rapport : parties rédigées par Mehdi

> Brouillon à relire (Ranim), puis à intégrer (Maycem). La numérotation suit le tableau 4 du plan.
> Valeurs « après » du périmètre A mesurées le 25/12/2026 sur le commit 815aa22 (détail : `docs/mesures/v1-A/lecture-A.md`).

## 3.1 Environnement technique et méthodologie de mesure

L'application est un suivi de PFE : interface React construite avec Vite, API Express en JavaScript, base MongoDB gérée avec Mongoose, tests Jest et Supertest.

L'état initial est figé par le tag `v0-baseline` (commit d6a2093). Chaque mesure « avant » porte sur ce tag ; chaque mesure « après » doit utiliser les mêmes outils et les mêmes réglages : SonarQube Community 26.12 (scanner 12.5) lancé avec Docker, Lighthouse, npm audit, ESLint, gitleaks et Jest. Le script `analyse/mesurer-A.ps1` rejoue les mesures du périmètre A en une commande ; les commandes sont décrites dans `docs/mesures/commandes.md`.

**Condition de comparaison.** Le premier scan de v0 avait été fait sans les dépendances du frontend : SonarQube ne connaissait pas les types des bibliothèques et détectait moins de promesses non attendues (21 bugs). Le même tag, re-scanné après `npm ci`, en donne 47. La comparaison avant/après utilise donc la valeur re-scannée, et `npm ci` est exécuté avant tout scan (`docs/mesures/note-methode-sonarqube.md`).

## 3.4 Lighthouse

Les mesures portent sur le build de production (`npm run build` puis `npm run preview`), en mode mobile, avec les catégories Performance, Accessibilité, Bonnes pratiques et SEO. La page Connexion est mesurée en ligne de commande ; les pages protégées sont mesurées dans Chrome DevTools, une fois connecté.

| Page | Performance v0 / v1 | Accessibilité v0 / v1 | Bonnes pratiques | SEO |
|---|---|---|---|---|
| Connexion | 98 / 95 | 78 / 100 | 100 / 100 | 82 / 82 |
| User Stories | 92 / 88 | 77 / 100 | 100 / 100 | 83 / 83 |
| Tableau de bord (médiane) | 86 / 90 | 95 / 95 | 100 / 100 | 83 / 83 |

**Bruit.** Sur le tableau de bord, la performance a été mesurée 3 fois avant (84, 86, 86) et 4 fois après (76, 93, 87, 94). Pour un même code, le score varie de 76 à 94 selon la charge de la machine : aucun gain de performance n'est annoncé. Les pages Connexion et User Stories n'ont pas fait l'objet d'une médiane, leurs écarts de performance ne sont donc pas interprétés. Un premier essai sur User Stories a donné 71 en performance. Il n'est pas retenu, car SonarQube tournait pendant la mesure et ralentissait la machine (benchmarkIndex de 1550, contre 2469 pour l'essai retenu). Ce rapport est conservé : `docs/mesures/v1/lighthouse-user-stories-essai1.report.json`.

Le gain d'accessibilité concerne Connexion et User Stories (contrastes, étiquettes, balise `main`, noms des boutons), corrigées dans le périmètre B.

## 3.6 Famille de mesures orientée objet

Le code est en JavaScript fonctionnel : une seule classe (`AppError`) sur 101 modules. Les métriques CK (WMC, DIT, NOC, CBO, RFC, LCOM) supposent des classes métier et ne sont pas applicables. Nous les remplaçons par le couplage entre modules, calculé par `analyse/metriques_modules.mjs` :

| Périmètre A (23 modules) | v0 | develop (47198d9) |
|---|---|---|
| Ce moyen (imports internes) | 2,04 | 2,17 |
| Ca moyen (modules qui importent) | 2,17 | 2,17 |
| Ce maximal (`MyProjectPage.jsx`) | 11 | 11 |

La hausse de Ce vient de l'adresse de l'API, centralisée dans `config.js` et importée par les services. `projectService.js` (Ca 12) et `sprintService.js` (Ca 8) sont les modules à modifier avec le plus de prudence. DIT, NOC et LCOM n'ont pas de substitut ; seuls les imports relatifs sont comptés.

## 4.3 Points chauds

Un point chaud est un fichier à la fois complexe (complexité cyclomatique SonarQube supérieure à 30) et souvent modifié (plus que la médiane, soit 2 commits). L'historique vient des deux dépôts d'origine, car notre dépôt commence par un seul commit.

| Fichier | Périmètre | Complexité | Commits |
|---|---|---|---|
| `TasksPage.jsx` | C | 147 | 7 |
| `controllers/dashboard.js` | A | 92 | 5 |
| `useMyProject.js` | A | 85 | 3 |
| `validationController.js` | D | 76 | 6 |
| `meetingController.js` | D | 67 | 3 |
| `Navbar.jsx` | B | 44 | 14 |

Pour A, `useMyProject.js` et `dashboard.js` sont prioritaires. `Dashboardpage.jsx` (47, 2 commits) est complexe mais stable : il est laissé en l'état. Limite : un nombre de commits ne mesure pas l'effort, et le découpage d'une ancienne page sous-estime l'historique de `useMyProject.js`. Détail : `docs/points-chauds.md`.

## 5.1 Corrections et refactoring : périmètre A (Mehdi)

Le périmètre A (Projets, Sprints, Dashboard) compte 25 fichiers et 15 routes.

| Défaut | Avant | Après | Statut |
|---|---|---|---|
| Appels asynchrones non attendus (S9383) | 10 bugs | 0 | Corrigé (PR #27) |
| Aucun test sur les routes | 0 test | 16 tests d'accès (PR #30) et 8 tests métier (PR #94) | Contrôle d'accès et une partie de la logique testés |
| Fichiers trop complexes (`dashboard.js`, `useMyProject.js`, `Dashboardpage.jsx`) | 92 / 85 / 47 | 92 / 85 / 47 | Non traité |

Les 10 bugs sont corrigés avec l'opérateur `void`, qui indique explicitement que le résultat n'est pas attendu : le comportement ne change pas. La re-mesure finale confirme 0 bug et 0 vulnérabilité. La complexité du périmètre (462 puis 461) et les 26 code smells sont pratiquement inchangés, aucun refactoring n'a été fait : c'est la principale dette restante de A.

Les tests métier couvrent `createProject`, `deleteProject`, `createSprint` et `getSprintProgress` avec des modèles simulés. La couverture de lignes passe de 9,6 à 38,4 % sur `controllers/project.js`, de 5,9 à 30,9 % sur `sprint.js` et de 5,6 à 22,2 % sur `dashboard.js`.

## 5.4 Docker et Compose

**Images.** Les deux Dockerfiles sont multi-stage et l'exécution se fait sans root (utilisateur `node` pour l'API, image `nginx-unprivileged` pour l'interface). Chaque image déclare un healthcheck.

**Compose.** `compose.yaml` décrit trois services (MongoDB, API, interface) qui démarrent dans l'ordre grâce aux healthchecks. Deux volumes nommés conservent la base (`mongo_data`) et les fichiers déposés (`uploads`). Le dossier `uploads/reports` est créé et attribué à `node` avant l'instruction `USER` ; nous avons vérifié qu'un PDF reste présent après recréation du conteneur.

**Taille des images** (disque, même code source) :

| Image | Référence naïve | Multi-stage (DK1) | Après correctifs Trivy |
|---|---|---|---|
| API | 1,83 Go | 299 Mo | 304 Mo |
| Interface | 1,98 Go | 82,8 Mo | 91,5 Mo |

La légère hausse après les correctifs de sécurité vient d'une couche `apk upgrade` et d'une image de base plus récente. En échange, les alertes HIGH et CRITICAL de Trivy passent de 42 à 2 (API) et de 111 à 9 (interface). La CI construit les images, démarre l'application complète et vérifie que l'API et l'interface répondent.

## 5.6 Infrastructure as Code

L'environnement est entièrement décrit dans Git : `compose.yaml` et un fichier de paramètres par environnement.

| Fichier | Projet Compose | Base | Redémarrage automatique |
|---|---|---|---|
| `infra/dev.env` | `qualite-pfe` | `pfe` | non |
| `infra/staging.env` | `qualite-pfe-staging` | `pfe_staging` | oui |

Aucun secret n'est versionné : `JWT_SECRET` est fourni par un fichier `.env` local. Docker et Git suffisent pour reconstruire l'environnement :

    docker compose --env-file .env --env-file infra/dev.env up -d --build --wait

**Test par un tiers.** Le 24/12/2026, Ranim, qui n'a pas écrit cette configuration, a lancé le staging depuis un clone neuf : 3 services `healthy`, données séparées du dev, inscription et connexion réussies (0,6 min avec les images de base en cache).

**Limites.** Les deux environnements utilisent les mêmes ports et ne peuvent pas tourner en même temps ; ils sont locaux, aucun serveur distant n'est décrit.
