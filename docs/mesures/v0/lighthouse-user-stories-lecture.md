# Lighthouse - page User Stories - v0-baseline

Outil : Lighthouse 13.5.0, onglet Lighthouse de Chrome (DevTools). Mesure manuelle, car la page est derriere la connexion et Lighthouse en ligne de commande ne s'authentifie pas.
Cible : build de production du frontend du tag v0-baseline (npm run build puis npm run preview), page /sprint/<id>/userstories, http://localhost:4173. Date : 2026-12-05.
Reglages : fenetre de navigation privee, connecte avec un compte etudiant du seed, mode Navigation, appareil Mobile, categories Performance, Accessibility, Best practices, SEO, option Clear storage decochee.
Fichiers : lighthouse-user-stories.report.json et lighthouse-user-stories.report.html

| Mesure | Valeur |
|---|---|
| Performance | 92 |
| Accessibilite | 77 |
| Bonnes pratiques | 100 |
| SEO | 83 |
| FCP | 2.3 s |
| LCP | 3.0 s |
| TBT | 10 ms |
| CLS | 0.001 |

## Lecture

- Accessibilite 77 (capacite d'interaction) : button-name (boutons sans nom accessible), color-contrast (contraste insuffisant), landmark-one-main (pas de balise main). Actions prevues : ajouter aria-label aux boutons-icones, corriger les couleurs, entourer le contenu de main. Les deux derniers defauts sont les memes que sur la page Connexion : un correctif commun.
- SEO 83 : pas de meta description, robots.txt invalide. Actions prevues : meta description et public/robots.txt (valeur faible pour une application interne).
- Performance 92 : correcte. Le LCP de 3.0 s est le point le plus faible, pas de correction prioritaire.
- Limite : mesure manuelle, donc moins reproductible que la ligne de commande. Les reglages ci-dessus servent a la refaire a l'identique apres correction.
