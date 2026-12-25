# Gaspillages Lean du processus de développement (phase Analyze)

> Responsable : Ryned. Données : historique Git des deux dépôts **d'origine** (`souaryned/pfe-backend`, `inesCherif/FrontendPFE`, branche `main`), `docs/dora.md` et les mesures SonarQube de `docs/mesures/v0/`.
> Principe : on ne retient un gaspillage que s'il est **prouvé par un chiffre**. Les catégories sans preuve sont listées à part, sans être comptées.

## Gaspillages prouvés

| Gaspillage (Lean) | Ce qu'on observe | Preuve chiffrée | Lien avec le défaut |
|---|---|---|---|
| **Défauts et reprises** | Des commits servent uniquement à corriger du travail déjà fusionné. | **17 commits correctifs sur 60** (28 %) : 11 sur 31 dans le backend, 6 sur 29 dans le frontend. **9 livraisons sur 44** (20 %) ont eu besoin d'un correctif dans les 48 h (`docs/dora.md`). | Cause : aucun test ni contrôle avant fusion. Voir la branche « Méthode » des Ishikawa A, B et C. |
| **Attente (détection tardive)** | L'erreur est trouvée après la fusion, par hasard ou par la personne suivante. | Entre la fusion fautive et son premier correctif : médiane **6,1 h** (backend) et **10,6 h** (frontend). | Cause : pas de CI qui échoue à la fusion. L'action CI et tests du plan réduit directement ce délai. |
| **Retouches répétées sur les mêmes fichiers** | Un fichier est corrigé plusieurs fois au lieu d'être réglé une fois pour toutes. | Backend : `routes/validation.js` **6 correctifs sur 9 commits** ; `routes/reports.js` 4 ; `controllers/task.js`, `routes/task.js` et `models/task.js` **2 à 3 correctifs sur 5 commits chacun**. Frontend : `Navbar.jsx` **5 correctifs sur 10 commits**. | Les fichiers du périmètre C (tâches) sont concernés côté backend. Navbar.jsx est aussi le premier point chaud (`docs/points-chauds.md`). |
| **Talents non utilisés (pas de relecture)** | Les pull requests sont fusionnées par leur propre auteur, sans second regard. | **41 PR sur 44** fusionnées par l'auteur de leurs commits, médiane **2,5 min** après le dernier commit. | La relecture aurait attrapé une partie des défauts de fiabilité (promesses non attendues, configuration en dur). |
| **Sur-traitement (code dupliqué)** | Du code est écrit plusieurs fois au lieu d'être factorisé. | SonarQube v0 : **8,8 %** de lignes dupliquées sur 15 806 lignes. La dette technique estimée par l'outil est de **535 minutes** (estimation de l'outil, pas un temps mesuré). | Alimente les points chauds (complexité) et le coût de chaque correction. |
| **Gestes manuels** | Aucune chaîne automatique : pas de CI, pas d'image, pas de tag. Chaque contrôle et chaque mise en service est fait à la main. | **0 pipeline, 0 `Dockerfile`, 0 tag** dans les deux dépôts d'origine (`docs/dora.md`). Les mesures du projet elles-mêmes demandent des étapes manuelles : d'où les scripts `analyse/mesurer-*.ps1`. | Justifie les actions CI, Docker et déploiement du plan d'action. |
| **Défauts de communication** | Des commits ne disent pas ce qu'ils changent, ce qui complique l'analyse et la reprise. | **3 messages inutilisables** sur 60 commits (« r », « message », « report »). | Faible en volume. À traiter par la règle des commits conventionnels (CONTRIBUTING.md). |

## Catégories sans preuve : non comptées

- **Surproduction, stocks, transport** : rien dans l'historique ne permet de les chiffrer. Deux branches distantes seulement par dépôt, donc pas de travail en attente démontré.
- **Conflits de fusion** : 1 commit « Resolve conflict » par dépôt, trop peu pour conclure.
- **Temps perdu en minutes ou en euros** : nous ne l'estimons pas. Les dates de commit ne mesurent pas le temps de travail réel.

## Méthode et rejeu

Les chiffres viennent de ces commandes, lancées dans chaque dépôt d'origine cloné (voir `docs/dora.md` pour les clones) :

```bash
git log origin/main --no-merges --oneline | wc -l
git log origin/main --no-merges -i -E --grep='fix|correct|corrig|resolve conflict|delete .env' --format=%h | wc -l
git log origin/main --no-merges -i -E --grep='fix|correct|corrig|resolve conflict' --format=%h -- routes/validation.js | wc -l
```

Les 4 indicateurs de flux (délai, taux d'échec, rétablissement, fusions par l'auteur) sont ceux de `docs/mesures/analyse/dora.json`, produits par `analyse/analyse_pareto_dora.py`.

## Limites

- **Un correctif est reconnu par son message** (`fix`, `corrig`, `correct`, `conflict`). Un correctif mal nommé n'est pas compté, ce qui tire le chiffre vers le bas. À l'inverse, deux commits « feat » dont le message contient « corrections » (backend, 07/12/2025) sont comptés, car ils corrigent bien du travail précédent, mais ils apportent aussi des nouveautés. La liste des commits concernés se relit avec la commande ci-dessus.
- **Petits échantillons** (60 commits, 44 PR) : à lire comme des ordres de grandeur, pas comme des taux précis.
- **Fichiers retouchés** : un fichier modifié 5 fois dont 2 correctifs reste un signe, pas une preuve de mauvaise conception.
