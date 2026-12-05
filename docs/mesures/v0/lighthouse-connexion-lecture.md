# Lighthouse - page Connexion - v0-baseline

Outil : Lighthouse CLI (npx lighthouse). Cible : build de production du frontend du tag v0-baseline (npm run build puis npm run preview), http://localhost:4173/. Date : 2026-12-05.

Commande :
npx lighthouse http://localhost:4173/ --output=json --output=html --output-path=docs\mesures\v0\lighthouse-connexion --only-categories=performance,accessibility,best-practices,seo --chrome-flags="--headless=new"

Fichiers : lighthouse-connexion.report.json et lighthouse-connexion.report.html

| Mesure | Valeur |
|---|---|
| Performance | 98 |
| Accessibilite | 78 |
| Bonnes pratiques | 100 |
| SEO | 82 |
| FCP | 1.9 s |
| LCP | 1.9 s |
| TBT | 0 ms |
| CLS | 0.022 |

## Lecture

- Accessibilite 78 (capacite d'interaction) : color-contrast (contraste insuffisant), select-name (select sans label), landmark-one-main (pas de balise main). Actions prevues : corriger les couleurs, ajouter label ou aria-label au select, entourer le contenu de main.
- SEO 82 : pas de meta description, robots.txt invalide (le serveur renvoie index.html). Actions prevues : ajouter une meta description et un fichier public/robots.txt. Valeur faible pour une application interne.
- Performance : bonne (98), pas de point a corriger en priorite.
- Limite : Lighthouse en ligne de commande ne s'authentifie pas. Les pages derriere la connexion (dont User Stories) sont mesurees avec l'onglet Lighthouse de Chrome, une fois connecte, et notees comme mesure manuelle.
Version de Lighthouse : 13.7.0
