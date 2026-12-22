# Les 4 indicateurs DORA à l'état zéro (phase Measure, volet processus)

> Responsable : Ryned. Données : `docs/mesures/analyse/dora.json`.
> Source : historique Git des deux dépôts **d'origine**, branche `main`. Ce dépôt ne contient qu'un commit (`v0-baseline`) et ne peut pas servir à mesurer le processus passé.

> **Comptage.** « Pull request fusionnée » = commit de fusion intitulé *Merge pull request* sur la branche `main` (premier parent). Les fusions manuelles (`Merge branch …`, 2 par dépôt) ne sont pas comptées : elles n'ont pas de relecture possible. Le plan d'équipe parle de « 26 fusions » : ce chiffre ne se retrouve dans aucun comptage (19 + 25 = **44** PR ; 21 + 27 = 48 fusions en comptant les fusions manuelles). C'est probablement le taux de 26 % du backend confondu avec un nombre de fusions.

| Dépôt d'origine | Période | Commits (hors fusions) | Pull requests fusionnées |
|-----------------|---------|------------------------|--------------------------|
| `souaryned/pfe-backend` | 20/11/2025 → 29/03/2026 (129 jours) | 31 | 19 |
| `inesCherif/FrontendPFE` | 18/03/2026 → 29/03/2026 (11 jours calendaires) | 29 | 25 |

## Commande (rejouable)

```bash
git clone https://github.com/souaryned/pfe-backend ../pfe-backend
git clone https://github.com/inesCherif/FrontendPFE ../FrontendPFE
python analyse/analyse_pareto_dora.py --backend ../pfe-backend --frontend ../FrontendPFE
```

## Résultats

| Indicateur DORA | Backend | Frontend | Comment c'est calculé |
|-----------------|---------|----------|-----------------------|
| **Fréquence de déploiement** | 0 automatisé | 0 automatisé | Aucun tag, aucune release, aucun pipeline (`.github/`), aucun `Dockerfile` dans l'historique. Seule mise en service : la démonstration de fin de projet, **1 fois en environ 4 mois** (date exacte à confirmer avec Mehdi). |
| **Délai de mise en production** (commit → état livrable) | médiane **6 min**, max 24,1 h | médiane **< 1 min**, max 6,1 h | « État livrable » = fusionné dans `main`, faute de production. Délai = date de fusion de la PR − date de chaque commit qu'elle apporte. |
| **Taux de déploiements problématiques** | **5 / 19 = 26 %** (IC 95 % : 12 à 49 %) | **4 / 25 = 16 %** (IC 95 % : 6 à 35 %) | Une livraison (PR) est problématique si un commit correctif (`fix`, `correction`, `Delete .env`…) modifie ses fichiers dans les 48 h. Chaque correctif est attribué à une seule PR, la plus récente. **Total : 9 / 44 = 20 %** (IC 95 % : 11 à 35 %), environ une livraison sur cinq. Les intervalles sont larges : avec si peu de livraisons, on ne peut pas affirmer que le backend est plus fragile que le frontend. |
| **Temps de rétablissement** | médiane **6,1 h** | médiane **10,6 h** | Durée entre la fusion problématique et son premier correctif. |

### Livraisons problématiques détectées (à valider par l'équipe)

| Dépôt | PR fusionnée | Correctif | Délai |
|-------|--------------|-----------|-------|
| backend | #4 `feature/mouadh-branch` (02/12 21:31) | `a8365ef` fix error handler | 0,9 h |
| backend | #7 `feature/mouadh-branch` (04/12 07:41) | `a755eb5` fix empty tasks by userstory table, fix validate function | 14,1 h |
| backend | #10 `feature/validationetreunion` (06/12 21:09) | `5c682d3` corrections et vérifications | 17,9 h |
| backend | #11 `Validations/Dashboards` (07/12 15:05) | `443a8f9` fix reports uploading & versioning | 0,4 h |
| backend | #13 `feature/validationetreunion` (07/12 17:39) | `e1979cb` validations tasks et corrections | 6,1 h |
| frontend | #6 `feature/tasks` (25/03 01:32) | `f7d55c9` fix(meetings): handle rejected status | 11,4 h |
| frontend | #13 `task-validations` (26/03 12:14) | `51059dd` fix navbar links | 9,9 h |
| frontend | #14 `task-remove` (26/03 22:26) | `65ae6cb` **Delete .env** | 0,05 h |
| frontend | #23 `feature-fixreport` (28/03 21:11) | `e2c24da` fixproblem | 13,2 h |

### Incident de sécurité : fichier `.env` commité

Un fichier `.env` contenant des **secrets** (`JWT_SECRET`, chaîne de connexion à la base de données) a été commité dans le frontend d'origine :

- 1re exposition : commit `08f5f4c` (26/03 16:17) → supprimé par `65ae6cb` (26/03 22:29) : **6 h 12 min**.
- 2e exposition : réintroduit par `1a9e5ec` (28/03 15:43) → supprimé par `58394f2` (28/03 17:07) : **1 h 24 min**.
- **Il n'est toujours pas réellement rétabli** : supprimer le fichier dans un commit ne l'efface pas de l'historique, qui est public. Le seul vrai rétablissement est de **changer les secrets**. Ce n'est pas un problème du dépôt `qualite-pfe-jira` (gitleaks : 0 secret en v0 ; en v1, 3 faux positifs déclarés, voir `docs/mesures/v1/lecture-B.md`), mais c'est la meilleure preuve du besoin de la manœuvre DevSecOps D6 (gitleaks en CI).

## Lecture

- **Déploiement : aucun processus.** Sans pipeline, image ni tag, chaque mise en service est manuelle et unique. C'est l'état de départ attendu. Il justifie les manœuvres D1 (CI), D2 et D3 (Docker) et D4 (`deploy.sh`) du plan d'action.
- **Délai très court, mais trompeur.** Un délai médian de quelques minutes ressemblerait à une équipe d'élite. En réalité, il mesure l'**absence de relecture** : **41 PR sur 44 ont été fusionnées par l'auteur de leurs propres commits**, en médiane **2,5 min** après le dernier commit. Personne ne relisait. Ce chiffre alimente directement la branche « Méthode » des Ishikawa A et B.
- **Une livraison sur cinq a demandé un correctif.** Sans tests ni CI, les erreurs étaient trouvées après la fusion, à la main, par la personne suivante. Les tests automatisés (D1) et la relecture obligatoire sur `develop` sont les actions qui répondent à cet indicateur.
- **Rétablissement en 6 à 11 heures**, en médiane. Ce chiffre est rapide parce que l'équipe travaillait de façon intense juste avant les échéances (décembre 2025 et fin mars 2026), pas parce qu'un mécanisme permettait de revenir en arrière.

## Limites

- **Fréquence de déploiement** : déduite de l'absence d'outillage. La date de la démonstration est à confirmer avec Mehdi.
- **Échecs détectés par les messages de commit** : un correctif mal nommé (« r », « message ») est invisible, et un commit qualifié de « fix » peut ne pas corriger une livraison précédente. Les 9 cas sont listés ci-dessus pour que l'équipe les valide un par un.
- **Fenêtre de 48 h** : c'est un choix, testé. Avec 24 h, le résultat est identique (9 / 44) ; avec 72 h, il passe à 10 / 44 (23 %, un correctif de plus dans le backend). Le résultat est donc stable (`sensibilite_fenetre` dans `dora.json`).
- **Petits échantillons** : 19 et 25 livraisons, 5 et 4 échecs. Les médianes de rétablissement (6,1 h et 10,6 h) reposent sur 5 et 4 cas : à lire comme un ordre de grandeur.
- **Périodes très différentes** : 129 jours pour le backend, 11 jours calendaires pour le frontend. On ne compare pas les fréquences entre dépôts.
- **Comparaison v1** : à refaire après la mise en place du pipeline, sur l'historique de ce dépôt, avec les mêmes définitions (fusion = livraison, correctif sous 48 h = échec).
