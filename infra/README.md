# Infrastructure as Code (IC1)

L'environnement est décrit par `compose.yaml`, complété par un fichier de paramètres par environnement.

| Fichier | Projet Compose | Base | Redémarrage automatique |
|---|---|---|---|
| `infra/dev.env` | `qualite-pfe` | `pfe` | non |
| `infra/staging.env` | `qualite-pfe-staging` | `pfe_staging` | oui |

## Reconstruire (Docker et Git suffisent)

    git clone https://github.com/Ranim0208/qualite-pfe-jira.git
    cd qualite-pfe-jira
    cp .env.example .env      # puis remplacer JWT_SECRET par une longue chaîne aléatoire
    docker compose --env-file .env --env-file infra/dev.env up -d --build --wait

- Frontend : http://localhost:5173
- API : http://localhost:5000/health

Pour le staging, remplacer `infra/dev.env` par `infra/staging.env`.

## Arrêter

    docker compose --env-file .env --env-file infra/dev.env down

Ajouter `-v` efface aussi la base et les fichiers déposés.

## Limites
- Les deux environnements utilisent les mêmes ports : n'en lancer qu'un à la fois.
- Ces environnements sont locaux ; aucun serveur distant n'est décrit.

## Test par un tiers

- Date : 24/12/2026
- Personne : Ranim Ben Cheikh (n'a pas écrit cette configuration)
- Machine : Windows, Docker Desktop
- Méthode : clone neuf de la branche `feature/ic1-infra`, puis lancement du staging
- Durée : 0,6 min, avec les images de base et les couches déjà en cache (plus long sur un poste vierge)
- Résultat : 3 services `healthy`, volumes du staging séparés de ceux du dev, un compte du dev n'existe pas dans le staging, inscription et connexion réussies
- Problèmes rencontrés : aucun
