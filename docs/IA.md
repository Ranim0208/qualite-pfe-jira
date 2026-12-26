# Usage de l'IA dans le projet

Pour la partie Qualité du Logiciel, nous avons utilisé Claude (Anthropic) comme assistant. Ce document explique à quoi il a servi et comment nous nous assurons que le travail reste le nôtre.

## À quoi l'IA a servi

- **Comprendre** : la norme ISO 25010, la démarche DMAIC, les règles et les messages de SonarQube.
- **Mettre en place les outils de mesure** : SonarQube, Lighthouse, npm audit, gitleaks, Jest, et un script qui rejoue toutes les mesures en une commande.
- **Lire les résultats** : repérer ce qui compte vraiment et distinguer les vrais problèmes des faux positifs.
- **Proposer du code** : des corrections et des tests pour les périmètres B et A (promesses non attendues, tests d'accès aux routes).

## Exemples de prompts utilisés

Les prompts de l'historique ne sont pas tous conservés. Les exemples ci-dessous sont donc représentatifs de nos demandes, reformulés, et ne sont pas des citations exactes.

- **Configuration des outils** : « Comment lancer SonarQube avec Docker et analyser seulement les dossiers backend et frontend/src ? »
- **Analyse des métriques** : « Voici les mesures SonarQube du périmètre B. Que signifient la complexité et les code smells, et lesquels sont prioritaires ? »
- **Interprétation des résultats** : « SonarQube signale 44 bugs alors qu'on en avait 21 avant. Comment vérifier si c'est le code ou la façon de mesurer ? »
- **Documentation** : « Relis ce document de mesures. Chaque chiffre a-t-il sa valeur, son outil, sa commande et son interprétation ? »
- **Correction de bugs (périmètre A)** : « SonarQube signale 10 bugs de la règle S9383 dans le périmètre A. Que signifie une promesse non attendue et quelle correction choisir ? »
- **Bruit de mesure** : « Le score Lighthouse de performance passe de 76 à 93 sans changer le code. Est-ce une régression ou du bruit de mesure ? »

## Comment nous vérifions

- Aucun chiffre ne vient de l'IA. Chaque valeur sort d'une commande lancée sur le dépôt, et le résultat est gardé dans `docs/mesures/`.
- Les corrections sont relues, testées (tests automatiques et build), puis intégrées par pull request.
- Une proposition de l'IA peut être fausse ou incomplète. Quand un résultat nous surprend, nous cherchons d'abord pourquoi avant de le publier : un écart de bugs entre deux scans, par exemple, s'expliquait par des conditions de scan différentes et non par le code. De même, le score Lighthouse de performance de A variait de 76 à 94 pour le même code (charge de la machine) : nous avons fait plusieurs mesures et retenu la médiane.
- Aucun mot de passe ni jeton n'est partagé avec l'outil, ni versionné dans Git.

## Analyse des défauts : Pareto, points chauds, DORA, Ishikawa A

- **Outil** : Claude (Anthropic).
- **Tâches** : écrire le script `analyse/analyse_pareto_dora.py` (Pareto, points chauds, DORA) et `analyse/ishikawa_A.py`, proposer la méthode de regroupement des défauts et la première version des quatre documents (`docs/pareto.md`, `docs/points-chauds.md`, `docs/dora.md`, `docs/ishikawa-A.md`).
- **Ce qui vient des mesures, pas de l'IA** : tous les chiffres. Ils sortent des fichiers de `docs/mesures/` (SonarQube, ESLint, Lighthouse, scan de routes) et de `git log` sur les dépôts d'origine `souaryned/pfe-backend` et `inesCherif/FrontendPFE`.
- **Erreurs de l'IA rattrapées** :
  - Le premier calcul comptait **3 routes ouvertes** au lieu d'**1** : les routes d'inscription et de connexion (statut 400, publiques par conception) étaient comptées. Corrigé en comparant avec le contrat de qualité (50 sur 51 routes protégées).
  - La première règle « livraison problématique » attribuait un même commit correctif à **plusieurs** PR : le taux d'échec sortait à 42 % (backend) et 40 % (frontend). Corrigé en attribuant chaque correctif à une seule PR, la plus récente : 26 % et 16 %.
  - Une cause de l'Ishikawa disait « 6 bugs sur 9 sont des `fetchTasks()` après une action ». La vérification ligne par ligne dans `useMyProject.js` donne **4** (5 appels `fetchTasks()`, dont un dans un `useEffect`). Corrigé.
  - L'IA proposait la règle ESLint `no-floating-promises` comme si elle existait dans ESLint de base. Elle appartient à typescript-eslint ; le texte a été précisé.
- **Choix gardés par l'équipe** : l'échelle de gravité (Info 1 à Critique 4), le seuil de complexité 30 du contrat, la médiane des commits comme seuil de fréquence, la fenêtre de 48 h pour les correctifs. Ce sont des choix discutables, signalés dans la section « Limites » de chaque document.
- **Ce que nous avons appris** : un indicateur qui semble excellent (délai médian de quelques minutes) peut cacher l'inverse (aucune relecture). Il faut toujours vérifier ce qu'un chiffre mesure vraiment avant de le présenter.

## Périmètre D (Réunions, Validations) : Maycem

- **Outil** : Claude (Anthropic).
- **Tâches** : guidage pas à pas des commandes Git, Docker et SonarQube ; adaptation du script de mesure (`mesurer-D.ps1`) ; correction des 14 bugs S9383 ; lignes du plan d'action ; contrôle d'accès aux réunions (`getMeeting`, `listMeetings`) et tests ; job gitleaks et règle d'exception ; diagramme d'Ishikawa D et script du diagramme B ; rédaction de parties du rapport ; textes des PR.
- **Ce que j'ai fait** : exécuté les commandes, appliqué les modifications, vérifié les résultats et envoyé les PR.
- **Vérifications** : mesures SonarQube et Lighthouse, `npm run build`, tests d'accès en échec avant correction puis réussis, suite complète (100 réussis, 1 todo).
- **Erreur de l'IA relevée** : elle annonçait 7 fichiers à corriger ; `git diff --stat` en montre 6.
- **Proposition rejetée** : elle proposait de citer ISO/IEC 25010:2011 dans le contrat, alors que le rapport utilise l'édition 2023. Corrigé après comparaison avec le rapport.
- **Limite** : `getMyMeetings` renvoie encore toutes les réunions aux encadrants.

## CI, Quality Gate, Sigma, corrections et rapport (périmètre B et CI)

- **Outil** : Claude (Anthropic).
- **Tâches** : aide à l'écriture du pipeline GitHub Actions et du Quality Gate, du script `sigma/sigma.py`, des corrections de sécurité et des tests du périmètre B, aide à la rédaction et à la relecture du rapport ; préparation du protocole des tests utilisateurs, du script `chrono.ps1` et de la lecture des résultats ; mise en forme du tableau de bord, du plan d'action et de la correction de `docs/dora.md` ; relecture des PR de l'équipe.
- **Ce que j'ai fait** : lancé les mesures sur ma machine, fait passer les tests aux participants, appliqué et vérifié les modifications, ouvert et relu les PR.
- **Gardé** : le code qui passe les tests, le build et l'analyse SonarQube de la CI.
- **Modifié** : le pipeline, complété après lecture des premières exécutions (export des anomalies, couverture limitée au backend, détail du Quality Gate).
- **Rejeté** : convertir les alertes SonarQube en défauts Sigma, car le nombre d'opportunités n'est pas défini.
- **Limite constatée** : l'IA peut affirmer quelque chose de faux avec assurance. Elle indiquait que l'adresse de l'API n'était plus écrite en dur, alors que 7 fichiers la gardaient. Corrigé après une recherche dans tout le code (PR #59).
- **Autre erreur relevée** : le brouillon du rapport indiquait une complexité de 39 pour `reports.js` après correction. La re-mesure finale donne 42 ; le rapport a été corrigé.
- **Ce que nous avons appris** : demander la preuve de chaque affirmation (commit, fichier, commande) et tester le code avant de le garder.

## Docker, IaC, sécurité, tests et mesures du périmètre A (DevOps) : Mehdi

- **Outil** : Claude (Anthropic).
- **Tâches** : guidage pas à pas des commandes Git et Docker ; proposition des Dockerfiles, de `compose.yaml`, des fichiers d'environnement, des jobs CI (images, npm audit, Trivy), des tests métier de A, des scripts de mesure, des documents d'analyse, des brouillons du rapport et du scénario de la vidéo.
- **Ce que j'ai fait** : appliqué les modifications, exécuté les commandes sur ma machine, vérifié les résultats et ouvert les PR.
- **Vérifications** : démarrage des conteneurs, droits et persistance du dossier `uploads`, tests Jest, scans Trivy, CI verte et relecture par un autre membre.
- **Erreurs de l'IA relevées** : le premier Dockerfile du backend copiait tout le dossier, refusé par le Quality Gate (règle S6470, corrigé) ; une ligne du script `mesurer.sh` était signalée par gitleaks comme un secret (faux positif, commande réécrite).

## Périmètre C, DORA, CI/CD et rapport : Ryned

- **Outil** : Claude (Anthropic).
- **Tâches** : guidage pas à pas des commandes Git, PowerShell, Docker et SonarQube ; adaptation du script de mesure (`mesurer-C.ps1`) ; tests du périmètre C (`perimetre-C.test.js`) et corrections de C (8 promesses non attendues, B2, B3, B4) ; Pareto étendu à C et D, Ishikawa de C, gaspillages Lean ; DORA à l'état zéro et après le pipeline (`dora_v1.py`) ; publication des images dans GHCR, `deploy.sh`, test de fumée et documentation des échecs du pipeline ; brouillon des parties du rapport.
- **Ce que nous avons fait** : exécuté toutes les commandes sur nos machines, appliqué les modifications, ouvert les PR et lancé les exécutions sur GitHub Actions.
- **Vérifications** : tests Jest (65 réussis, puis la suite complète), mesures SonarQube du périmètre C avant et après, CI verte sur chaque PR, déploiement rouge avec panne simulée (exécution n° 130) puis vert (n° 129 et 132), captures du registre. Aucun jeton n'est partagé avec l'outil ni versionné.
- **Gardé** : le code qui passe les tests, le build et le Quality Gate ; les chiffres sortis de commandes rejouables.
- **Erreurs de l'IA relevées** :
  - Elle présentait CD1 à CD3 comme bloquées par d'autres membres, alors que le plan nous les confiait. Nous l'avons constaté avec le message de l'équipe, puis fait le travail.
  - Pour le DORA après pipeline, le script comptait 10 publications d'images ; l'onglet Actions en montre 5, car les exécutions annulées n'ont rien publié. Le chiffre a été corrigé à partir de l'onglet Actions.
  - Le premier lancement de `deploy.sh` et le premier test de fumée ont dû être corrigés après un premier essai (appel par `bash`, route de test).
  - Elle supposait un manque de mémoire pour SonarQube ; le journal montrait un problème de réseau Docker (conteneur à recréer).
  - Elle lisait un état ancien de `develop` (un `git fetch` périmé) avant d'être corrigée par une relecture du dépôt distant.
- **Limite constatée** : sur les 8 correctifs du périmètre C, la règle SonarQube est satisfaite par `void`, sans changer le comportement (les fonctions avaient déjà leur `try/catch`) ; nous l'avons écrit tel quel dans `docs/mesures/v1-C/comparaison-C.md`. De même, le taux de livraisons problématiques de 8,9 % après pipeline compte du travail planifié comme des échecs : il est à lire avec ses limites (`docs/dora.md`).
- **Ce que nous avons appris** : vérifier le chiffre dans la source (l'onglet Actions, `git log`, la sortie de la commande) avant de le publier, même quand il sort d'un script.

