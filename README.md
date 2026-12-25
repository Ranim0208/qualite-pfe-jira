# Suivi de PFE (type Jira)

Application de suivi des projets de fin d'études : projets, sprints, user stories, tâches, réunions, validations et rapports.
React (Vite), API Node/Express et MongoDB. Projet DevOps et Qualité du logiciel, ISAMM 3INLOG 2026-2027.

## Prérequis

- Git et Docker avec Docker Compose : suffisants pour lancer l'application.
- Node 22 : seulement pour les tests ou le lancement sans Docker.

## Lancer avec Docker

```bash
git clone https://github.com/Ranim0208/qualite-pfe-jira.git
cd qualite-pfe-jira
cp .env.example .env      # puis remplacer JWT_SECRET par une longue chaîne aléatoire
docker compose --env-file .env --env-file infra/dev.env up -d --build --wait
```

- Application : http://localhost:5173
- API (état) : http://localhost:5000/health
- Documentation de l'API : http://localhost:5000/api-docs

Arrêter : `docker compose --env-file .env --env-file infra/dev.env down`. Ajouter `-v` efface la base et les fichiers déposés.
Staging et détails : [`infra/README.md`](infra/README.md).

## Lancer sans Docker

MongoDB doit tourner sur `localhost:27017`. Dans un premier terminal :

```bash
cd backend
cp .env.example .env      # puis changer JWT_SECRET
npm ci
npm run dev
```

Dans un second terminal :

```bash
cd frontend
cp .env.example .env
npm ci
npm run dev
```

## Tests

```bash
cd backend
npm ci
npm run test:coverage
```

Les tests n'ont pas besoin de MongoDB.

## Pipeline

Fichier [`.github/workflows/ci.yml`](.github/workflows/ci.yml), lancé sur chaque PR et chaque push vers `develop` et `main`.

| Job | Rôle | Bloquant |
|---|---|---|
| `frontend` | lint et build | build oui, lint non |
| `backend-tests` | tests Jest et couverture | oui |
| `sonarqube` | analyse et Quality Gate | oui |
| `gitleaks` | secrets dans tout l'historique | oui |
| `audit` | `npm audit` de production, niveaux high et critical ([exceptions](docs/securite-exceptions.md)) | oui |
| `images` | build Docker, démarrage complet, rapport Trivy | oui, sauf Trivy |
| `ci-ok` | résume les jobs ci-dessus | oui |
| `publish` | publie les images dans GHCR, après `ci-ok`, hors PR | ne bloque pas la fusion |
| `deploy-staging` | déploie sur un staging éphémère et lance le test de fumée ; `main` ou lancement manuel | ne bloque pas la fusion |

Détails : [`docs/deploiement.md`](docs/deploiement.md). En cas d'échec : [`docs/pipeline-echecs.md`](docs/pipeline-echecs.md).

## Seuils du Quality Gate

| Mesure | Seuil |
|---|---|
| Bugs | 0 |
| Vulnérabilités | 0 |
| Couverture | au moins 23 % |

Source : [`analyse/quality-gate.json`](analyse/quality-gate.json). Objectifs : [`docs/contrat-qualite.md`](docs/contrat-qualite.md).

## Mesures

Scripts `analyse/mesurer-A.ps1` à `mesurer-D.ps1` (PowerShell) ; l'usage est décrit en tête de chaque script.
Résultats dans [`docs/mesures/`](docs/mesures/), tableau avant/après dans [`docs/tableau-de-bord.md`](docs/tableau-de-bord.md).

## Contribuer

Une branche par tâche depuis `develop`, commits `type(portée): message`, PR relue par un autre membre et `CI OK` verte avant fusion.
Détails : [`CONTRIBUTING.md`](CONTRIBUTING.md).

## Limites connues

- ESLint signale encore des erreurs ; il ne bloque pas le pipeline.
- Des failles restent documentées dans [`docs/securite-exceptions.md`](docs/securite-exceptions.md).
- Les environnements dev et staging utilisent les mêmes ports : n'en lancer qu'un à la fois.
