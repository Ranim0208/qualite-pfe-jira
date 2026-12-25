# Tests utilisateurs : résultats

Cinq participants, sept scénarios chacun, sur le staging local. Protocole : `protocole.md`. Données brutes : `grille.csv`, `satisfaction.csv` et `journal-essais.csv`.

## Synthèse

| Caractéristique | Mesure | Résultat | Seuil | Atteint ? |
|---|---|---|---|---|
| Efficacité | Scénarios réussis | 34 sur 35 (97 %) | ≥ 80 % | Oui |
| Efficience | Connexion, durée médiane | 20 s | < 30 s | Oui |
| Efficience | Création d'une tâche, durée médiane | 18 s | < 2 min | Oui |
| Efficience | Planification d'une réunion, durée médiane | 40 s | < 3 min | Oui |
| Satisfaction | Moyenne des trois notes | 4,4 sur 5 | ≥ 4 | Oui |
| Protection contre les erreurs | Erreurs bloquantes | 0 | 0 | Oui |

## Durées des scénarios réussis (secondes)

| Scénario | P1 | P2 | P3 | P4 | P5 | Médiane |
|---|---|---|---|---|---|---|
| 1 Connexion | 20 | 20 | 8 | 45 | 15 | 20 |
| 2 Création d'un projet | 30 | 29 | 19 | 24 | 9 | 24 |
| 3 Création d'une tâche | 25 | 18 | 11 | 21 | 14 | 18 |
| 4 Changement de statut | 15 | 15 | 5 | 14 | 11 | 14 |
| 5 Dépôt d'un rapport | 25 | 29 | 16 | 26 | 9 | 25 |
| 6 Planification d'une réunion | 40 | 48 | 13 | 49 | 30 | 40 |
| 7 Validation d'une tâche | 40 | échec | 22 | 25 | 23 | 24 |

## Satisfaction

| Affirmation | P1 | P2 | P3 | P4 | P5 | Moyenne |
|---|---|---|---|---|---|---|
| L'application est facile à utiliser | 4 | 4 | 4 | 5 | 5 | 4,4 |
| Les informations et les messages sont clairs | 4 | 5 | 4 | 5 | 4 | 4,4 |
| Je suis globalement satisfait | 4 | 5 | 4 | 5 | 4 | 4,4 |

## Lecture

- **L'échec porte sur la validation.** P2 n'a pas validé la tâche et la base du staging n'en garde aucune trace.
- **La même page a gêné P3**, qui a confondu les boutons « Évaluer » et « Validations ». Deux personnes sur cinq ont donc eu une difficulté à cette étape.
- **P1 a eu du mal à trouver certains boutons**, par exemple celui des tâches : le menu de l'étudiant n'a pas de lien direct vers cette page.
- **Améliorations possibles, non réalisées** : distinguer visuellement les deux boutons, et ajouter un lien « Tâches » dans le menu.

## Limites

- Cinq personnes : les résultats décrivent ces participants et ne se généralisent pas.
- P1 et P2 ont été chronométrés à la main, P3 à P5 par un script.
- P3 est nettement plus rapide que les autres : une connaissance préalable de l'application n'est pas exclue.
- Deux participants sur cinq ont laissé un commentaire. L'absence de commentaire ne prouve pas l'absence de gêne.
