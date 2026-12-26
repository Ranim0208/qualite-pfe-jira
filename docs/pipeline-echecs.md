# Gestion des échecs du pipeline (CI5)

> Responsable : Ryned. Relecture : Ranim. Fichier décrit : `.github/workflows/ci.yml`.

Objectif : quand le pipeline est rouge, savoir **quel job a échoué, pourquoi, et comment reprendre** sans tout relancer à l'aveugle.

## Dépendances entre jobs

```
frontend ──────────────┐
backend-tests ─┬─ sonarqube ──┤
               └─ images ─────┤
gitleaks ─────────────────────┼─> CI OK ─> publish (GHCR) ─> deploy-staging
audit ────────────────────────┘             (push/tag)        (main ou lancement manuel)
```

| Job | Dépend de | Pourquoi cette dépendance |
|---|---|---|
| `sonarqube` | `backend-tests` | l'analyse a besoin du rapport de couverture produit par les tests |
| `images` | `frontend`, `backend-tests` | inutile de construire des images si le code ne compile pas ou ne passe pas les tests |
| `gitleaks`, `audit` | aucun | indépendants : ils tournent en parallèle et signalent leur propre problème |
| `ci-ok` | les six jobs de contrôle | un seul résultat, celui que la protection de branche exige |
| `publish` | `ci-ok` | on ne publie jamais une image dont la CI est rouge |
| `deploy-staging` | `publish` | on ne déploie que ce qui a été publié |

Conséquence : **un job rouge n'en cache pas un autre**. Si `gitleaks` échoue, `frontend`, `backend-tests` et `audit` finissent quand même et montrent leur résultat. Seuls les jobs situés *après* le job en échec sont sautés.

## Retrouver l'échec en trois clics

1. Onglet **Actions**, ouvrir l'exécution rouge.
2. Le graphe montre le job rouge (croix) et les jobs sautés (gris). Le **résumé** de l'exécution contient un tableau « Résultat des jobs » (écrit par `ci-ok`).
3. Ouvrir le job rouge : l'étape en échec est dépliée ; le message d'erreur est dans ses dernières lignes.

## Quoi regarder selon le job

| Job rouge | Cause probable | Diagnostic conservé |
|---|---|---|
| `frontend` | erreur de build Vite | journal de l'étape « Build » ; rapport `eslint-rapport` (14 jours) |
| `backend-tests` | test Jest en échec | journal de l'étape « Tests Jest » ; `backend-coverage` (14 jours) |
| `sonarqube` | Quality Gate non respecté (un bug ou plus, couverture) | `sonarqube-resultats` : `mesures.json`, `issues.csv` (30 jours) |
| `gitleaks` | secret détecté dans l'historique | journal (valeur masquée par `--redact`) |
| `audit` | nouvelle faille high ou critical | liste des avis dans le journal (exceptions : `docs/securite-exceptions.md`) |
| `images` | image qui ne se construit pas ou ne démarre pas | `docker compose logs` affichés dans l'étape « Journaux en cas d'echec » ; `trivy-rapports` (30 jours) |
| `deploy-staging` | le test de fumée échoue (API arrêtée, route inattendue) | lignes `ECHEC …` de `scripts/smoke.sh` et journaux des conteneurs |

Cas d'école : l'exécution n° 130 (panne simulée) montre un échec **localisé** : huit jobs verts, seul `deploy-staging` est rouge, et le journal indique `PANNE SIMULEE` puis `SMOKE TEST : ECHEC` (`docs/preuves/cd/`).

## Reprise

| Situation | Action |
|---|---|
| Échec ponctuel (téléchargement, réseau, service lent) | **Re-run failed jobs** : seuls les jobs rouges et ceux qui en dépendent repartent, les verts sont conservés |
| Échec réel | corriger, pousser sur la même branche : la CI repart toute seule |
| Déploiement à rejouer sans nouveau commit | **Run workflow** (lancement manuel) |
| Retour à la version précédente | `scripts/deploy.sh staging sha-xxxxxxx` avec le tag précédent (voir `docs/deploiement.md`) |

Garde-fous déjà en place :
- **Délais maximums** par job (5 à 20 minutes) : un job bloqué est arrêté au lieu de tourner indéfiniment.
- **Annulation des exécutions périmées** (`concurrency`) : sur une même branche, une nouvelle exécution annule la précédente. Les exécutions annulées de la liste ne sont donc pas des erreurs.
- **Rapports envoyés même en cas d'échec** (`if: always()`) : couverture, résultats SonarQube, rapport ESLint, rapports Trivy.
- **Protection de branche** : `CI OK` est la seule vérification exigée pour fusionner vers `develop` ou `main`.

## Limites

- Le lint (ESLint) est **non bloquant** (`continue-on-error`) tant que la dette de 20 erreurs n'est pas résorbée : son échec n'apparaît pas en rouge, seulement dans le rapport.
- `deploy-staging` et `publish` sont **après** `CI OK` : une panne de déploiement n'empêche pas la fusion d'une PR, elle se voit sur l'exécution de `main`.
- Aucune alerte automatique (courriel, messagerie) : l'échec se lit dans GitHub Actions. GitHub envoie un courriel à l'auteur du commit en cas d'échec, selon ses réglages de notification.
