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

### Ajouté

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

- `drill.css` lit les rôles du kit (`--lowdit-color-*`) au lieu de la palette
  Lowdit : une marque déclinée s'y applique. Même rendu pour Lowdit.
