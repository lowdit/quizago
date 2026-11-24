# Quizago

Drill d’accessibilité en **Hugo** : banque de questions en `data/quiz/`, mélange côté client, score et séries en `localStorage`. Aucune donnée envoyée à un serveur.

## Modes

| Mode | Usage |
| --- | --- |
| **Autonome** | `exampleSite/` — démo et développement du thème |
| **Intégré** | `theme = ["minigo", "quizago"]` sur un site hôte + `data/quiz/bank.yaml` (ou fusion de plusieurs fichiers) |

Les cours, le blog et Sligo **pointent** vers la route du drill (`/drill/` ou URL du site démo) ; ce thème ne remplace pas le `slides.quiz` de Sligo.

## Démarrage

Symlink de thème (automatique via `hs` / `hs test`, ou à la main) :

```bash
./scripts/ensure-exampleSite-themes.sh
```

```bash
hs quizago          # depuis la racine workspace sites/hugo
# ou
cd quizago && hugo server -s exampleSite
```

Build :

```bash
hugo -s exampleSite --minify
```

## Banque de questions

Fichier type `data/quiz/bank.yaml` :

```yaml
meta:
  title: "Révision accessibilité"
questions:
  - id: exemple-01
    theme: fondamentaux
    question: "…"
    choices:
      - label: "…"
        correct: true
      - label: "…"
    explanation: "…"
    source: ""   # URL fiche interne ou vide
```

## Ressource tiers (WAS / WCAG anglais)

Référence séparée : [a11y.quest](https://a11y.quest/) — pas de fork des 128 questions.

## Méthode

[`lowtech-dev-method/intelligence/dossiers/quiz-drill-formation/`](../lowtech-dev-method/intelligence/dossiers/quiz-drill-formation/README.md)