# Commandes de mesure (reproductibles)

Chaque mesure est rejouable avec les memes outils et les memes reglages avant (tag v0-baseline) et apres correction.
Pour chaque mesure : valeur, outil, commande exacte et interpretation sont dans le dossier de resultats (docs/mesures/v0 et docs/mesures/v1).

## Pre-requis

- Docker (SonarQube), Node et npm, gitleaks (facultatif).
- Deux jetons SonarQube crees dans Mon compte, Securite : un jeton d'analyse (variable SONAR_TOKEN) et un jeton utilisateur pour lire les resultats (variable SONAR_READ). Ne jamais les versionner.
- MongoDB et backend lances pour le scan des routes et les tests de bout en bout.

## Etat zero (v0-baseline)

1. Demarrer SonarQube : docker compose -f analyse\docker-compose.yml up -d sonarqube
2. Sortir le tag dans un dossier a part : git worktree add ..\qualite-baseline v0-baseline
3. $env:SRC = "C:/dev/qualite-baseline"
4. docker compose -f analyse\docker-compose.yml run --rm scanner sonar-scanner "-Dproject.settings=/config/sonar-project.properties" "-Dsonar.projectVersion=v0-baseline"
5. Lire les resultats : les memes appels que ceux du script analyse\mesurer-B.ps1 (api/measures/component, api/measures/component_tree, api/issues/search).

## Re-mesure apres correction (tout le perimetre B en une commande)

Depuis la racine du depot, sur la branche develop a jour, SonarQube et le backend demarres :

    $env:SONAR_READ = "<jeton utilisateur>"
    $env:SONAR_TOKEN = "<jeton d'analyse>"
    powershell -ExecutionPolicy Bypass -File .\analyse\mesurer-B.ps1 -Dossier docs\mesures\v1 -Version v1 -Scan

Le script produit : SonarQube (projet et perimetre B, bugs et vulnerabilites), npm audit (complet et production), ESLint, gitleaks, scan des routes sans jeton (memes routes que v0), tests et couverture Jest, et un resume.txt.
Le scan SonarQube exclut les dossiers de tests et de rapports de couverture (**/tests/**, **/coverage/**) : ces dossiers n'existaient pas dans v0, le code de production mesure reste le meme.

## Lighthouse (web)

Mesure sur le build de production du frontend, dans la fenetre de navigation privee de Chrome pour la page connectee.

Page Connexion, en ligne de commande (frontend : npm run build puis npm run preview) :

    npx lighthouse http://localhost:4173/ --output=json --output=html --output-path=docs\mesures\v1\lighthouse-connexion --only-categories=performance,accessibility,best-practices,seo --chrome-flags="--headless=new"

Page User Stories (derriere la connexion) : onglet Lighthouse de Chrome, mode Navigation, appareil Mobile, memes quatre categories, option Clear storage decochee, puis Save as JSON et Save as HTML dans docs\mesures\v1\lighthouse-user-stories.report.json et .html.

## Couverture de tests

    cd backend
    npm run test:coverage

Etat zero : aucun fichier de test, couverture 0 % (voir docs/mesures/v0/couverture-tests-lecture.md).
