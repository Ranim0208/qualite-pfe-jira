# Exceptions de sécurité (S2)

Le job `audit` de la CI échoue pour toute faille `high` ou `critical` d'une dépendance de production, sauf celles listées ici.

| Avis | Paquet | Gravité | Description | Date |
|---|---|---|---|---|
| [GHSA-qmhq-mh7j-xr7c](https://github.com/advisories/GHSA-qmhq-mh7j-xr7c) | `mongodb` (via `mongoose`) | critical | La validation SRV peut rediriger le trafic de la base hors du domaine attendu | 24/12/2026 |
| [GHSA-77w5-j825-v4qm](https://github.com/advisories/GHSA-77w5-j825-v4qm) | `mongodb` (via `mongoose`) | high | Un dépassement de délai peut exposer les réponses d'un autre utilisateur | 24/12/2026 |

## Pourquoi ces exceptions
`npm audit fix` ne les corrige pas : le correctif passe par `mongoose` 9, une montée de version majeure qui peut casser du code. Elle reste à décider en équipe.

## Risque
Ces deux failles restent présentes dans l'application tant que la montée de version n'est pas faite.

## Quand retirer une exception
Dès la migration vers `mongoose` 9 : supprimer la ligne ici et l'identifiant dans `.github/workflows/ci.yml`.

## Images Docker : ce que Trivy signale encore (S3)

Scan du 24/12/2026 avec Trivy 0.77.0, gravités HIGH et CRITICAL.

| Image | Avant | Après |
|---|---|---|
| Backend | 42 | 2 (1 HIGH, 1 CRITICAL) |
| Frontend | 111 | 9 (9 HIGH) |

Changements : `apk upgrade` et suppression de `npm` dans le backend, image de base `nginx/nginx-unprivileged:1.30-alpine` pour le frontend.

### Backend : `mongodb` 6.20.0

| CVE | Gravité | Corrigé en |
|---|---|---|
| CVE-2026-126837 | CRITICAL | 7.8.0 |
| CVE-2026-119179 | HIGH | 6.22.0 ou 7.8.0 |

C'est le paquet des exceptions `npm audit` ci-dessus (CVE-2026-119179 correspond à GHSA-77w5-j825-v4qm). Le correctif 6.22.0 ne suffit pas pour la faille critique, et `mongoose` 8.24.15 impose `mongodb` `~6.20.0`.

### Frontend : BusyBox 1.37.0-r31 (Alpine 3.24.4)

Trois CVE, chacune comptée pour les paquets `busybox`, `busybox-binsh` et `ssl_client` (3 x 3 = 9).

| CVE | Sujet | Corrigé en |
|---|---|---|
| CVE-2026-124747 | `wget`, reprise FTP | 1.37.0-r35 |
| CVE-2026-140044 | serveur HTTP de BusyBox | 1.37.0-r32 |
| CVE-2026-38754 | shell (déni de service) | 1.37.0-r33 |

Des correctifs Alpine existent, mais l'image de base utilisée ne les contient pas encore. L'application est servie par nginx et n'utilise ni FTP ni le serveur HTTP de BusyBox (`wget` sert seulement au healthcheck local, en HTTP). À traiter : reconstruire avec une image de base à jour, ou ajouter `apk upgrade` au Dockerfile du frontend.
