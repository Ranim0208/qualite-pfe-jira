# SIPOC : application de suivi de PFE

| Fournisseur                            | Entrée                                                  | Processus               | Sortie                                                       | Client               |
| -------------------------------------- | ------------------------------------------------------- | ----------------------- | ------------------------------------------------------------ | -------------------- |
| Étudiant                               | projet, sprints, user stories, tâches                   | 1. Organiser le PFE     | backlog structuré                                            | Étudiant, encadrants |
| Étudiant                               | changements de statut (ToDo, InProgress, Standby, Done) | 2. Suivre l'avancement  | historique, % de tâches Done                                 | Étudiant, encadrants |
| Encadrants entreprise et universitaire | validation ou invalidation d'une tâche Done             | 3. Valider les tâches   | validation horodatée, liée à une réunion ou « hors réunion » | Étudiant             |
| Étudiant                               | date, ordre du jour, compte rendu                       | 4. Gérer les réunions   | réunion complétée                                            | Encadrants           |
| Encadrant universitaire                | décision sur le contenu de la réunion                   | 5. Valider les réunions | contenu validé                                               | Étudiant             |
| Étudiant                               | versions du rapport (version, date, notes)              | 6. Gérer les rapports   | historique des versions                                      | Encadrants           |
| Application                            | données des processus 1 à 6                             | 7. Produire la synthèse | dashboard, journal, rapports HTML                            | Étudiant, encadrants |

## Processus global

```mermaid
flowchart LR
  A[Connexion] --> B[Projet, sprints, user stories, tâches]
  B --> C[Changement de statut]
  C --> D[Validation des tâches Done]
  B --> E[Réunions]
  E --> F[Validation du contenu]
  B --> G[Versions du rapport]
  D --> H[Dashboard et journal]
  F --> H
  G --> H
```
