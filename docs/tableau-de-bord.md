# Tableau de bord avant / après

> **Avant** : tag `v0-baseline` (commit `d6a2093`), analysé après `npm ci`. **Après** : mesures finales du 26/12/2026, commit `83400a6` de `develop`, sauf mention contraire. Mêmes outils et mêmes réglages.
> Résultats bruts : `docs/mesures/`. Seuils : `docs/contrat-qualite.md`.

## Projet entier

| Caractéristique | Métrique | Outil | v0-baseline | Mesure finale | Cible | Cible atteinte ? |
|---|---|---|---|---|---|---|
| Fiabilité | Bugs | SonarQube | 47 | 0 | 0 | Oui, bloquant dans le pipeline |
| Fiabilité | Tests automatisés réussis | Jest | aucun test | 100 sur 100 (et 1 à écrire) | ≥ 95 % | Oui |
| Fiabilité | Couverture des lignes du backend | Jest | 0 % | 42,98 % | ≥ 50 % | Non : le contrôleur des réunions reste peu testé (17 %) et le frontend n'a pas de test |
| Sécurité | Vulnérabilités | SonarQube | 2 | 0 | 0 | Oui, bloquant dans le pipeline |
| Sécurité | Routes protégées | scan sans jeton | 50 sur 51 | 51 sur 51 | 100 % | Oui |
| Sécurité | Failles des dépendances de production (backend / frontend) | npm audit | 14 / 5 | 2 / 0 | 0 critique | Non : 2 critiques restent, `mongodb` et `mongoose`. La correction impose une version majeure ; exceptions dans `docs/securite-exceptions.md` |
| Sécurité | Failles hautes et critiques des images (backend / frontend) | Trivy | 42 / 111 (premières images) | 2 / 9 | pas de cible | Informatif, voir `docs/securite-exceptions.md` |
| Sécurité | Secrets détectés | gitleaks | 0 | 0 | 0 | Oui, bloquant dans le pipeline |
| Maintenabilité | Dette technique | SonarQube | 535 min, note A | 535 min, note A | pas de cible | Inchangée |
| Maintenabilité | Code smells | SonarQube | 110 | 110 | pas de cible | Inchangés |
| Maintenabilité | Fichiers de complexité supérieure à 30 | SonarQube | 18 | 18 | 0 | Non : aucun gros fichier n'a été découpé, la priorité est allée aux bugs, à la sécurité et aux tests |
| Maintenabilité | Complexité cyclomatique | SonarQube | 1 807 | 1 822 | pas de cible | Légère hausse due aux contrôles ajoutés |
| Maintenabilité | Duplication | SonarQube | 8,8 % | 8,8 % | pas de cible | Inchangée |
| Maintenabilité | Erreurs ESLint du frontend | ESLint | 21 | 20 | pas de cible | Contrôle non bloquant |
| Maintenabilité | LCOM moyen | aucun | non applicable | non applicable | aucune | Une seule classe dans le projet ; remplacé par le couplage entre modules (`docs/mesures/oo/lecture-oo.md`) |
| Portabilité | Taille des images Docker (backend / frontend) | Docker | 1,83 Go / 1,98 Go (images de référence) | 304 Mo / 91,5 Mo | pas de cible | Réduction de 83 % et 95 % |
| Processus | Déploiements automatiques réussis | GitHub Actions | 0 | 2 sur un staging éphémère | au moins 1 | Oui (exécutions 129 et 132, le 25/12/2026) |
| Processus | Délai entre commit et fusion (médiane) | historique Git | 6 min (backend), moins de 1 min (frontend) | 24 min | pas de cible | Hausse voulue : pipeline et relecture avant fusion (`docs/dora.md`) |

## Par périmètre

| Métrique | A : Projets, Sprints, Dashboard (Mehdi) | B : Utilisateurs, Auth, User Stories, Rapports (Ranim) | C : Tâches (Ryned) | D : Réunions, Validations (Maycem) |
|---|---|---|---|---|
| Bugs | 10 → 0 | 7 → 0 | 9 → 0 | 14 → 0 |
| Vulnérabilités | 0 → 0 | 1 → 0 | 0 → 0 | 0 → 0 |
| Code smells | 26 → 26 | 36 → 36 | 33 → 33 | 18 → 18 |
| Complexité totale | 462 → 461 | 325 → 332 | 277 → 278 | 532 → 537 |
| Commit de la mesure finale | `815aa22` | `83400a6` | `62d59ed` | `1228540`, puis PR #114 |

Les 7 autres bugs de l'état zéro sont dans les pages communes ; ils sont aussi corrigés.
La somme des code smells dépasse 110, car quelques fichiers (par exemple `TabReports.jsx`) sont comptés dans deux périmètres.
Les commits de mesure diffèrent, mais une seule modification du code applicatif a eu lieu entre `1228540` et `83400a6` : le contrôle d'accès à la liste des réunions (PR #114, périmètre D), qui ajoute 3 points de complexité. Pour D, la valeur finale est donc celle de `1228540` (534) plus 3. Pour C, une seule ligne a changé depuis `62d59ed` (adresse de l'API dans `taskService.js`).

## Capacité d'interaction (Lighthouse, mobile)

| Page | Périmètre | Accessibilité avant → après | Cible (≥ 90) | Performance avant → après |
|---|---|---|---|---|
| Connexion | B | 78 → 100 | Atteinte | 98 → 95 |
| User Stories | B | 77 → 100 | Atteinte | 92 → 88 |
| Tableau de bord | A | 95 → 95 | Déjà conforme | 86 → 90 (médianes) |
| Réunions | D | 77 → 95 | Atteinte | 98 → 95 |
| Validations | D | 77 → 93 | Atteinte | 97 → 97 |
| Tâches | C | non mesurée | | non mesurée |

Aucun gain ni aucune perte de performance n'est annoncé : sur le tableau de bord, le score varie de 76 à 94 pour un même code.

## Niveau Sigma (indicateur complémentaire)

| Série | Défauts avant | Niveau avant | Défauts après | Niveau après |
|---|---|---|---|---|
| 28 critères de test (accès, authentification, CORS) | 3 | 2,74 | 0 | au moins 2,77 (confiance 95 %) |
| 51 routes à protéger | 1 | 3,56 | 0 | au moins 3,08 (confiance 95 %) |

Sans défaut observé, seule une borne inférieure peut être donnée : elle dépend du nombre de cas testés. L'écart n'est pas statistiquement significatif (test de McNemar). Calcul : `sigma/sigma.py`.

## Qualité à l'utilisation

Cinq participants, sept scénarios chacun, sur le staging local (24 et 25/12/2026). Non mesurée à l'état zéro : il n'y a donc pas de comparaison avant / après.

| Caractéristique | Mesure | Résultat | Cible | Cible atteinte ? |
|---|---|---|---|---|
| Efficacité | Scénarios réussis | 34 sur 35 (97 %) | ≥ 80 % | Oui |
| Efficience | Durée médiane : connexion / tâche / réunion | 20 s / 18 s / 40 s | < 30 s / 2 min / 3 min | Oui |
| Satisfaction | Moyenne de trois notes | 4,4 sur 5 | ≥ 4 | Oui |
| Protection contre les erreurs | Erreurs bloquantes | 0 | 0 | Oui |

Difficultés relevées et limites : `docs/mesures/usage/resultats.md`.

## Ce qui n'a pas changé

- La complexité des gros fichiers et les 110 code smells.
- Le contrôle du propriétaire sur les user stories et les tâches : un étudiant connecté peut encore agir sur un autre projet. La route « mes réunions » (`getMyMeetings`) renvoie aussi toutes les réunions aux encadrants.
- Les 20 erreurs ESLint.

## Limites de la mesure

- `npm audit` dépend de la date : les deux versions ont été auditées le même jour (24/12/2026), et la valeur finale a été confirmée le 26/12.
- Trivy, Lighthouse et la taille des images n'ont pas été remesurés le 26/12. Une seule mesure par page, sauf pour le tableau de bord.
- La couverture de SonarQube est de 0 % en local, car le scan local n'importe pas le rapport de Jest. La valeur retenue est celle de Jest.
