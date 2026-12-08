# État du projet — Quizago

Dernière vérification : **2026-12-08** (revue d'alignement ; `./test-all.sh` du 2026-12-07 15:44, 46 verts / 4 rouges ; faits Git relevés le 2026-12-08). Décisions : `../lowtech-dev-method/DECISIONS.md` (D13 : registre unique). Cap : `../lowtech-dev-method/plans/drafts/P-cap-decembre-2026.md`.

Rôle : couche 5 : module de quiz et drill.

## Faits vérifiés

- Branche `master`, dernier commit `c4f633e` (2026-12-04, consignes), à jour avec le distant, arbre propre.
- Tag `pre-nettoyage` seulement. `AGENTS.md` (6 lignes), `README.md`, `data/lowdit/modules/quizago.yaml`. Pas de workflow CI propre. Pas de `contract/api.json`.
- `quiz-drill` lit `--lowdit-color-accent` (commit du kit du 2026-12-07 ; D7).

## Contrôles exécutés (2026-12-07, `./test-all.sh`)

- Verts : build `exampleSite` développement et production.
- Budget CSS : 60 Ko pour un plafond de 67. Banc de cascade : 0 écart sur 3 pages. Frontières : 0.

## Non exécuté ou non vérifié

- `./test-all.sh --render` (ui-check, rendu servi) ; lecteur d'écran et utilisateurs ; CI distante (GitHub Actions).

## Écarts connus

- Le CSS de `quiz-drill` est encore dans le kit ; il part vers quizago en R2b (décision Brand du 2026-12-07).

## Prochaine étape (cap)

R2b : recevoir le CSS de `quiz-drill`.
