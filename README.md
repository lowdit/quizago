# Quizago

Drill d’accessibilité en **Hugo** : banque de questions en `data/quiz/`, mélange côté client, score et séries en `localStorage`. Aucune donnée envoyée à un serveur.

## Modes

| Mode | Usage |
| --- | --- |
| **Autonome** | `exampleSite/` — démo et développement du thème |
| **Intégré** | `theme = ["minigo", "quizago"]` sur un site hôte, `data/quiz/bank.yaml`, une page qui demande la feuille et un layout qui appelle le partial (voir « Intégrer à un site hôte ») |

Les cours, le blog et Sligo **pointent** vers la page du drill (`/quiz/` ou URL du site démo) ; ce thème ne remplace pas le `slides.quiz` de Sligo.

## Démarrage

```bash
hs quizago          # depuis la racine workspace sites/hugo
# ou
cd quizago && hugo server -s exampleSite
```

Build :

```bash
hugo -s exampleSite --minify
```

## Intégrer à un site hôte

Quatre pièces, et le drill vit sur la page de ton choix :

1. **Thème** : `theme = ["minigo", "quizago"]` (minigo d'abord : l'accueil du site reste le sien).
2. **Banque** : `data/quiz/bank.yaml`.
3. **Page** : un contenu qui demande la feuille :

   ```yaml
   lowdit:
     feuilles: [components/drill]
   ```

4. **Layout** : appeler le partial avec la banque :

   ```go-html-template
   {{ define "main" }}
     {{ partial "quizago/drill.html" (dict
          "bank" hugo.Data.quiz.bank
          "storageKey" "mon-site-quiz") }}
   {{ end }}
   ```

Plusieurs drills par page sont possibles (le moteur s'initialise par
`.lowdit-quiz-app`), mais chacun doit avoir son propre `storageKey` : le score
est gardé en `localStorage` sous cette clé. Le bouton « Nouvelle session »
efface cette progression locale ; ajouter, retirer ou modifier l'intitulé
d'une question la remet aussi à zéro (pas les choix ni les `why`).
`titleTag` permet `h2` quand la page porte déjà son `h1`.

## Banque de questions

Fichier type `data/quiz/bank.yaml` :

```yaml
meta:
  title: "Révision accessibilité"
  pick: 4    # options affichées par question (optionnel)
questions:
  - id: exemple-01
    theme: fondamentaux
    question: "…"
    choices:
      - label: "…"
        correct: true
        why: "Pourquoi c'est juste."     # optionnel
      - label: "…"                       # 6 à 8 leurres plausibles
        why: "Pourquoi c'est faux."     # optionnel
    explanation: "…"
    source: ""   # URL fiche interne ou vide
```

Avec `pick`, le moteur garde toutes les bonnes réponses et complète avec des
leurres tirés au sort : la position des réponses et les mauvais choix changent
à chaque affichage de la question, ce qui évite de mémoriser les candidats.
`pick` peut être posé sur `meta` ou sur une question (il prime alors sur
`meta.pick`). Sans `pick`, tous les choix s'affichent (comportement d'origine).
`why` est affiché dans la correction, pour l'option choisie et pour la bonne
réponse.

## Ressource tiers (WAS / WCAG anglais)

Référence séparée : [a11y.quest](https://a11y.quest/) — pas de fork des 128 questions.

## Méthode

`lowtech-dev-method/intelligence/dossiers/quiz-drill-formation/`