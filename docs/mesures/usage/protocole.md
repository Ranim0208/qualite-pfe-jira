# Tests utilisateurs : protocole

Ce protocole mesure la qualité à l'utilisation (ISO/IEC 25019) sur l'environnement de staging, avec les seuils du contrat de qualité.

| Caractéristique | Mesure | Seuil |
|---|---|---|
| Efficacité | Part des scénarios réussis | Au moins 80 % |
| Efficience | Durée médiane | Connexion : moins de 30 s. Création d'une tâche : moins de 2 min. Planification d'une réunion : moins de 3 min |
| Satisfaction | Moyenne des trois notes de 1 à 5 | Au moins 4/5 |
| Protection contre les erreurs | Erreurs bloquantes | 0 |

## Participants

- Au moins 5 personnes extérieures à l'équipe, sans nom dans les résultats (P1 à P5).
- P1 et P2 ont testé le 24/12/2026, P3, P4 et P5 le 25/12/2026.
- P0 est un essai pilote. Les 7 scénarios ont d'abord été déroulés par un script, puis chronométrés par un membre de l'équipe sur le staging, le 24/12/2026. Il vérifie le protocole et **n'entre pas dans les résultats**.

## Conditions identiques pour tous

- Même version de l'application, lancée avec `infra/staging.env`.
- Trois comptes neufs par participant : `etudiantN`, `encadrantN` et `entrepriseN` (`@test.com`). P1 et P2 utilisent les comptes 1 et 2, créés par `creer-comptes-test.ps1` ; P3, P4 et P5 utilisent les comptes 6, 7 et 8.
- Même fichier PDF à déposer, préparé sur le bureau.
- Fenêtre de navigation privée, page de connexion déjà ouverte.
- Feuille remise au participant : son adresse `etudiantN@test.com`, celle de son encadrant `encadrantN@test.com` et le mot de passe de test.

## Chronométrage

- P1 et P2 : chronomètre manuel, durées saisies dans `grille.csv`.
- P3, P4 et P5 : script `chrono.ps1`, qui mesure la durée et garde l'heure de début et de fin de chaque scénario dans `journal-essais.csv`.
- Une première saisie pour P3, P4 et P5 a été retirée le 25/12/2026 (commit `17247aa`), car la base du staging ne la confirmait pas. Les tests ont été refaits avec le script.

## Règles pour l'observateur

1. Lire la consigne telle quelle, puis lancer le chronomètre.
2. Ne pas aider et ne pas montrer l'écran. Répondre : « Faites comme vous pensez. »
3. Arrêter le chronomètre quand le critère de réussite est visible.
4. Au-delà de 5 minutes, ou si le participant abandonne ou a besoin d'aide, le scénario est **échoué**. Noter la durée atteinte.
5. Erreur bloquante : l'application empêche de continuer (page blanche, message d'erreur sans solution). Une hésitation n'en est pas une.
6. Noter dans « remarque » ce que le participant cherche, dit ou confond.

## Scénarios

| N° | Consigne à lire | Critère de réussite |
|---|---|---|
| 1 | « Connectez-vous avec le compte étudiant qui est sur la feuille. » | La page étudiant s'affiche |
| 2 | « Créez votre projet de fin d'études, appelé Suivi de PFE. Votre encadrant est Encadrant N et votre entreprise est Entreprise N. » | La page du projet s'affiche |
| Préparation | L'observateur fait créer un sprint « Sprint 1 », puis une user story « Connexion » et l'ouvre avec le participant. Il peut aider. **Non chronométré.** | La page des tâches est ouverte |
| 3 | « Ajoutez une tâche appelée Maquette. » | La tâche apparaît dans la liste |
| 4 | « La tâche Maquette est finie. Indiquez-le dans l'application. » | La tâche est au statut Done |
| 5 | « Déposez le rapport PDF qui est sur le bureau. » | Le message de dépôt réussi s'affiche |
| 6 | « Planifiez une réunion le lundi 28 décembre à 10 h. Sujet : avancement. » | La réunion apparaît dans la liste |
| 7 | L'observateur déconnecte le participant et le connecte en `encadrantN`. « Vous êtes maintenant l'encadrant. Validez la tâche Maquette. » | Le message de validation réussie s'affiche (il disparaît vite ; le bouton « Validations » de la tâche garde la trace) |

Au scénario 7, la tâche reste « Pending » après la validation de l'encadrant : l'application attend aussi celle de l'entreprise. C'est le comportement prévu, le scénario est réussi.

## Questionnaire après le test

Le participant remplit lui-même sa ligne dans `satisfaction.csv`.

Notes de 1 (pas du tout d'accord) à 5 (tout à fait d'accord) :

1. L'application est facile à utiliser.
2. Les informations et les messages sont clairs.
3. Je suis globalement satisfait de l'application.

Question ouverte : qu'est-ce qui vous a le plus gêné ?

## Calculs

- Efficacité : scénarios réussis / scénarios réalisés, pour P1 à P5.
- Efficience : médiane des durées des scénarios réussis.
- Satisfaction : moyenne des trois notes de tous les participants.

Les résultats bruts sont conservés dans `grille.csv` et `satisfaction.csv`. Un seuil non atteint est indiqué et expliqué.

## Limites

- Petit échantillon (5 personnes) : les résultats décrivent ces participants et ne se généralisent pas.
- Interface en anglais et consignes en français : une partie des hésitations peut venir de la langue.
- Staging local : les durées ne tiennent pas compte d'un réseau réel.
- Deux méthodes de chronométrage : les durées de P1 et P2 sont moins précises que celles de P3 à P5.
- P3 est nettement plus rapide que les autres (connexion en 8 s) : une connaissance préalable de l'application n'est pas exclue.
