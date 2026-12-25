# Cartographie du processus de développement, test et livraison (A6)

> Responsable : Mehdi. Sources : `docs/dora.md`, `docs/lss/gaspillages.md`, `.github/workflows/ci.yml` (`develop`, commit 47198d9).

## État actuel au départ (as-is, dépôts d'origine)

```mermaid
flowchart TD
  A["Coder sur une branche"] --> B["Ouvrir une PR"]
  B --> C["Fusion par l'auteur, sans relecture<br/>41 PR sur 44, médiane 2,5 min"]
  C --> D["main"]
  D --> E["Essai manuel"]
  E -->|"erreur trouvée tard<br/>médiane 6,1 h (backend) et 10,6 h (frontend)"| F["Commit correctif"]
  F --> D
  D --> G["Mise en service manuelle"]
```

Aucun pipeline, aucun `Dockerfile` et aucun tag dans les deux dépôts d'origine.

## Cible (to-be)

```mermaid
flowchart TD
  A["Branche de travail"] --> B["PR vers develop"]
  B --> F["Frontend : lint et build"]
  B --> T["Backend : tests et couverture"]
  B --> S["gitleaks : secrets"]
  B --> N["npm audit : dépendances"]
  T --> Q["SonarQube : Quality Gate"]
  F --> I["Images Docker : build, démarrage, scan Trivy"]
  T --> I
  S --> OK{"CI OK ?"}
  N --> OK
  Q --> OK
  I --> OK
  OK -->|"non"| A
  OK -->|"oui"| R{"Relecture par un autre membre"}
  R -->|"refusée"| A
  R -->|"approuvée"| D["develop"]
  D --> M["PR vers main"]
  M --> P["Publication des images (CD1)"]
  P --> Dep["Déploiement staging (CD2)"]
  Dep --> Sm["Test de fumée (CD3)"]
```

La publication, le déploiement et le test de fumée sont en place depuis le 25/12/2026 (PR #92). Le staging est éphémère : il s'arrête à la fin du job.

## Ce que le pipeline remplace

| Étape manuelle | Remplacée par | État au 25/12/2026 |
|---|---|---|
| Vérifier que le code compile et marche | jobs `frontend` et `backend-tests` | en place |
| Mesurer la qualité à la main | job `sonarqube` avec Quality Gate | en place |
| Chercher des secrets | job `gitleaks` | en place |
| Vérifier les dépendances | job `audit` | en place |
| Construire et démarrer l'application | job `images` | en place |
| Relecture facultative | protection de `develop` (1 approbation et CI verte) | en place |
| Mise en service | registre, `deploy.sh`, test de fumée | en place (CD1 à CD3) |

## Gains attendus sur les gaspillages (voir `docs/lss/gaspillages.md`)

| Gaspillage | Étape qui le réduit |
|---|---|
| Détection tardive des erreurs | CI sur chaque PR, avant la fusion |
| Pas de relecture | approbation obligatoire |
| Gestes manuels | images, puis déploiement automatique |

Limites : ESLint et le scan Trivy ne bloquent pas la CI. Les gains sont attendus, pas encore mesurés.
