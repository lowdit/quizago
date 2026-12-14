# Changelog — quizago

Format : [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/), versions
SemVer. Chaque entrée dit **quoi · où · migrer**. « Non publié » = ce que
reçoivent les sites qui suivent `main`. Politique :
`lowtech-dev-method/docs/TAGS-MODULES-HUGO.md`.

## Non publié

### Cassé

- **Classe de modèle renommée** : la feuille `assets/css/views/*.css` cible
  `.lowdit--model-<feuille>` (posée par le kit) au lieu de `.lowdit--view-<feuille>`.
  Où : CSS d'un site qui ciblait `.lowdit--view-*`. Migrer : renommer à l'identique.
- **`_default/baseof.html` retiré** (coque à part) : quizago utilise la coque
  du kit (en-tête, navigation, menu mobile). La feuille du drill est chargée
  par le bloc `head` de l'accueil, le script par le bloc `script`.
  `exampleSite` : `model = "drill"`.
- **Copies de secours supprimées** (`static/assets/css`) : quizago importe
  `lowdit-kit` (module Hugo) au lieu d'embarquer la marque.
  Où : un site qui copiait quizago dans `themes/` sans les modules Hugo.
  Migrer : charger quizago par chemin de module (`github.com/lowdit/quizago`).

- **Accent de module retiré** (D7) : le drill lit le rôle
  `--lowdit-color-accent` au lieu de `--lowdit-accent-quizago` (même
  violet avec la marque par défaut). Où : un site qui posait
  `--lowdit-accent-quizago`. Migrer : décliner `accent` dans sa marque.
- **Règles mortes retirées** de `views/drill.css` : `body.quizago-standalone`
  (classe jamais posée) et les variables `--view-accent`,
  `--view-surface-page` (jamais lues).

### Ajouté

- **Plusieurs drills par page** : le moteur s'initialise par racine
  `.lowdit-quiz-app` (attributs `data-quiz`, plus d'`id` fixes), chargement
  idempotent, et argument `titleTag` (`h2` sur une page qui porte son `h1`).
  Où : une page avec plusieurs `partial "quizago/drill.html"`. Migrer : rien,
  une instance par page se comporte comme avant.
- **Drill en partial réutilisable** : `layouts/_partials/quizago/drill.html`
  (argument `bank` + `storageKey`), appelé par `layouts/index.html` ; la feuille
  `components/drill` se déclare par `quand: { demande: true }` au lieu de
  l'accueil. Où : un site qui comptait sur la feuille au seul accueil doit la
  demander. Migrer : front matter `lowdit: { feuilles: [components/drill] }` +
  appel du partial.
- **Sous-échantillonnage des choix** : champ `pick` (`meta` ou question, la
  question prime) pour n'afficher que N options en gardant toutes les bonnes
  réponses et en tirant les leurres au sort ; champ `why` par choix, repris
  dans la correction. Où : banques `data/quiz/bank.yaml`. Migrer : rien, une
  banque sans `pick` s'affiche comme avant.
- **Composant drill repris du kit** : `assets/css/components/drill.css`
  (ex-`lowdit-kit` `components/quiz-drill.css`, déprécié), **feuille de page
  déclarée** dans `data/lowdit/modules/quizago.yaml` (`feuilles`, couche
  `patterns`, sur la page qui la demande) : plus de `<link>` dans `layouts/index.html`.
  Rendu inchangé (styles calculés, défaut et `couches`). Rien à migrer.
- **Inscription par données** : `data/lowdit/modules/quizago.yaml` (régions
  remplies, modèle servi et sa feuille), lu par le kit (`lowdit/modules`) ;
  remplace la table `[params.lowdit.models.*]` de la config du module
  (`home`, `sheet`). Un site garde la main par `[params.lowdit.models.<m>]`.
  Rien à migrer côté site.

- Modèle `drill` déclaré (`[params.lowdit.models.drill]`).
- Feuille du modèle `assets/css/views/drill.css`, venue de `lowdit-kit` (même
  chemin : transparent).
- Module autonome : n'importe que `lowdit-kit` ; `baseof` court, `<title>` redéfinissable par bloc.


### Corrigé

- **État de session sans cliquet** : la position est enregistrée à chaque
  question affichée ; la session est liée à une empreinte de la banque (ajout,
  retrait ou changement d'intitulé d'une question = compteurs remis à zéro), la
  série en cours ne survit plus au rechargement, et un bouton « Nouvelle
  session » efface le stockage local.
  Où : `static/js/quizago.js`, `layouts/_partials/quizago/drill.html`.
  Migrer : rien (l'ancien enregistrement est ignoré, la session repart à zéro).
- **Correction homogène** : `why` sur chaque choix des 9 autres questions de
  la banque d'exemple (toutes les questions expliquent maintenant chaque
  option, juste ou fausse).

- `drill.css` lit les rôles du kit (`--lowdit-color-*`) au lieu de la palette
  Lowdit : une marque déclinée s'y applique. Même rendu pour Lowdit.
