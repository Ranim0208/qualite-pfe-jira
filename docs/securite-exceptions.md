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
