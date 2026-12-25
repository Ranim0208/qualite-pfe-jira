# Publication et déploiement (CD1, CD2, CD3)

> Responsable : Ryned. Relecture : Mehdi (CD1, CD2) et Maycem (CD3).
> Fichiers : `.github/workflows/ci.yml` (jobs `publish` et `deploy-staging`), `scripts/deploy.sh`, `scripts/smoke.sh`, `compose.yaml`, `infra/staging.env`.

## Chaîne complète

```
PR / push  ->  frontend, backend-tests, sonarqube, gitleaks, images, audit  ->  CI OK
                                                                                 |
                                   push develop, main ou tag vX.Y.Z  ->  publish (GHCR)
                                                                                 |
                              fusion vers main, ou lancement manuel  ->  deploy-staging
                                                         scripts/deploy.sh -> scripts/smoke.sh
```

Le déploiement n'a lieu que si **toute la CI est verte** : `publish` dépend de `CI OK`, et `deploy-staging` dépend de `publish`.

## CD1 : images publiées dans GHCR

Job `publish`. Deux images, `ghcr.io/ranim0208/qualite-pfe-backend` et `ghcr.io/ranim0208/qualite-pfe-frontend`.

| Tag | Quand | Usage |
|---|---|---|
| `sha-1a2b3c4` | toujours | version exacte, identique au commit, jamais réécrite |
| `develop` | push sur `develop` | dernière version d'intégration |
| `main` et `latest` | push sur `main` | dernière version livrée |
| `v1.0.0` | tag Git `v*` | version nommée |

Le tag `sha-…` est celui que le déploiement utilise : on déploie toujours un commit précis, jamais « la dernière ».
L'étiquette `org.opencontainers.image.source` rattache le paquet au dépôt, ce qui permet à la CI de le relire avec son jeton sans mot de passe supplémentaire.

## CD2 : `scripts/deploy.sh`

```
JWT_SECRET=<secret> scripts/deploy.sh staging sha-1a2b3c4
```

1. vérifie l'environnement (`infra/<env>.env`), `JWT_SECRET` et Docker ;
2. télécharge les deux images au tag demandé (`docker compose pull`) ;
3. démarre avec `--no-build --wait` : seules les images publiées sont utilisées, rien n'est reconstruit ;
4. lance le test de fumée ;
5. écrit le tag déployé dans `.deploiement-staging` (ignoré par Git).

Le même script sert à la CI et à un poste local : c'est ce qui rend le déploiement reproductible.
Le secret `JWT_SECRET` est généré à chaque déploiement CI (`openssl rand -hex 32`) ; il n'est nulle part dans le dépôt.

## CD3 : `scripts/smoke.sh`

Quatre vérifications, avec jusqu'à 20 essais espacés de 3 s :

1. `GET /health` répond 200 ;
2. la page d'accueil du frontend répond 200 ;
3. `GET /api/projects` sans jeton répond **401** (l'API et son filtre d'authentification tournent) ;
4. une connexion avec de faux identifiants répond 4xx et jamais 5xx (la base est joignable).

Si une vérification échoue, le script sort avec le code 1, `deploy.sh` aussi, et le job `deploy-staging` devient rouge.

### Démontrer « rouge puis vert »

1. GitHub, onglet **Actions**, workflow **CI**, **Run workflow** : cocher `simuler_panne`. L'API est arrêtée avant le test, le job est **rouge**.
2. Relancer sans cocher la case : le job est **vert**.

## Preuves à garder

- capture de la page *Packages* du dépôt (les deux images et leurs tags) ;
- l'exécution rouge (panne simulée) et l'exécution verte, côte à côte ;
- le résumé du job `deploy-staging` (version, date, résultat), source des dates pour `docs/dora.md` (K7).

## Limites

- **Le staging est éphémère** : il tourne sur la machine virtuelle de GitHub et s'arrête à la fin du job. Aucun serveur distant n'est décrit (voir `infra/README.md`). Pour garder un staging visible, lancer `scripts/deploy.sh staging <tag>` sur un poste avec Docker.
- **URL de l'API figée dans l'image du frontend** : l'image publiée vise `http://localhost:5000`. Un autre serveur demanderait une image reconstruite avec `VITE_API_URL`.
- **Pas de retour arrière automatique** : en cas d'échec, relancer `deploy.sh` avec le tag précédent (écrit dans le résumé des exécutions).
- **Non testé hors GitHub** : les scripts ont été vérifiés en syntaxe, et le test de fumée contre un faux serveur (vert et rouge). Le premier vrai passage de bout en bout est celui de la CI.
