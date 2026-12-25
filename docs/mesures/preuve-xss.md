# Injection HTML dans les rapports generes (perimetre B, Rapports)

Test manuel du 2026-12-06, dans l'application lancee en local.
Procedure : creer une user story dont le titre est <u>TEST-SOULIGNE</u> titre, generer le rapport du sprint depuis la page User Stories, lire la ligne de la story.

| Etat | Resultat | Preuve |
|---|---|---|
| Avant correction (Reportgenerator.js inchange depuis le tag v0-baseline) | Le texte est souligne et les balises ne sont pas affichees : le HTML saisi est interprete | docs/mesures/v0/preuve-xss-avant.png |
| Apres correction (fonction escapeHtml) | Le titre est affiche en toutes lettres, avec ses balises | docs/mesures/v1/preuve-xss-apres.png |

## Lecture

- Qualite concernee : securite. Les champs saisis par l'utilisateur etaient inseres sans echappement dans le HTML du rapport, ouvert dans un nouvel onglet issu d'un Blob, qui partage l'origine de l'application. Un script saisi dans un titre pourrait donc s'executer dans l'application.
- Correction : fonction escapeHtml appliquee aux titres, descriptions et statuts des stories, aux noms et objectifs des sprints, au titre et a la description du projet (14 utilisations dans frontend/src/utils/Reportgenerator.js).
- Limite : test manuel, non automatise.
