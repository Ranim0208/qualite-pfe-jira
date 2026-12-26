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
- **Comparaison v1** : faite plus bas (section « DORA v1 »), sur l'historique de ce dépôt.

## DORA v1 : après la mise en place du pipeline (K7)

> Données : `docs/mesures/analyse/dora-v1.json`. Script : `analyse/dora_v1.py`. Mêmes définitions que le v0 (fusion de PR = livraison, correctif sous 48 h touchant les mêmes fichiers = échec), appliquées à la branche `develop` de **ce** dépôt, du 05/12/2026 au 25/12/2026 (19 jours).

```bash
git fetch origin
python analyse/dora_v1.py --depot . --branche origin/develop --main origin/main
```

| Indicateur | v0 (dépôts d'origine) | v1 (ce dépôt) | Lecture |
|---|---|---|---|
| **Fréquence de déploiement** | 0 automatisé (1 démonstration en 4 mois) | **5 publications d'images réussies** au 25/12 à midi : 2 sur `develop` (exécutions n° 119 et 127) et 3 sur `main` (n° 129, 130 et 132) ; **2 déploiements staging réussis** : n° 129 (fusion de la PR #101) et n° 132 (lancement manuel) | Le pipeline publie l'image à chaque fusion, sauf si une fusion plus récente annule l'exécution. Période trop courte pour parler de fréquence. |
| **Délai de mise en production** (médiane commit → fusion) | 6 min (backend), moins d'1 min (frontend) | **0,4 h (24 min)**, max 43 h | Le délai augmente : c'est voulu. La CI (9 min) et la relecture s'intercalent entre le dernier commit et la fusion. |
| **Attente avant fusion** (dernier commit → fusion) | 2,5 min | **18,4 min** | Mesure indirecte de la relecture. |
| **PR fusionnées par l'auteur de leurs commits** | 41 / 44 (93 %) | **55 / 90 (61 %)** | Net recul de l'auto-fusion. Un « Approve » n'est pas visible dans l'historique Git : il faut les captures des PR. |
| **Taux de déploiements problématiques** | 9 / 44 = **20 %** (IC 95 % : 11 à 35 %) | **8 / 90 = 8,9 %** (IC 95 % : 5 à 17 %) | Baisse apparente. Les intervalles se chevauchent (11 à 17 %) : on ne peut pas affirmer que le taux a baissé. |
| **Temps de rétablissement** (médiane) | 6,1 h (backend), 10,6 h (frontend) | **7,8 h** | Du même ordre. Les cas sont peu nombreux (8). |

La fenêtre de 24, 48 ou 72 h donne le même résultat : 8 / 90.

**Écart avec le script.** `dora-v1.json` indique 10 publications, car le script compte les fusions depuis l'ajout du job `publish`. Les valeurs du tableau viennent de l'onglet Actions : les exécutions annulées n'ont rien publié.

### Les 8 livraisons classées « problématiques » (à valider par l'équipe)

| PR fusionnée | Correctif |
|---|---|
| #9 `fix/route-users-auth` | `e1f1c03` URL de l'API configurable (B) |
| #11 `fix/accessibilite-b` | `a143d5b` appels `navigate()` non attendus (S9383) |
| #50 `docs/sigma` | `29efa93` script Sigma : routes lues dans les fichiers, test de McNemar |
| #54 `test/perimetre-c-t1` | `372fd84` échappement du titre (B4) |
| #60 `fix/tasks-regex-b4` | `7712add` `deleteTask` (B2, B3) |
| #59 `fix/adresse-api-unique` | `039d113` promesses des pages communes (S9383) |
| #85 `feature/s2-npm-audit` | `dae74db` failles Trivy des images |
| #91 `feature/s3-trivy` | `7ccf5d6` lancement de `deploy.sh` et test de fumée (commit de la PR #92, avant sa fusion) |

### Limites de la v1

- **Les « échecs » sont en grande partie du travail prévu.** Sur les 8, sept sont des corrections ou améliorations planifiées dans le plan d'action (URL de l'API, S9383, B4, B2 et B3, script Sigma, Trivy), faites dans une PR voisine : la règle « correctif sur les mêmes fichiers sous 48 h » les compte comme des échecs alors qu'aucune livraison n'a cassé. Le huitième, `7ccf5d6`, est rattaché à la #91 parce qu'il touche `ci.yml`, mais il corrige le déploiement ajouté par la #92, avant la fusion de celle-ci. Aucun des 8 cas ne signale donc une livraison fusionnée en panne. Le taux de 8,9 % **surestime** donc l'instabilité, et la comparaison avec le v0 reste approximative.
- **Période courte** : 19 jours, 90 PR, dont la plupart en phase de mesure et de documentation. La fréquence de déploiement n'est pas comparable à celle d'un produit en exploitation.
- **Déploiements vers un staging éphémère** (voir `docs/deploiement.md`) : deux déploiements réussis (n° 129 et 132) et une exécution rouge de démonstration (panne simulée, n° 130), qui n'est pas un échec de livraison.
- **Relecture non mesurable ici** : l'API de GitHub n'est pas accessible depuis l'outil d'analyse. Les approbations se prouvent par les captures de PR (`docs/preuves/`).
- **Un seul dépôt, une seule équipe** : on compare deux projets d'équipes différentes, avec des définitions identiques mais des pratiques différentes.
