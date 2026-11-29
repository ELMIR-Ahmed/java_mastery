# Architecture

Ce document explique comment le code de Java Mastery est organisé, pourquoi, et comment l’étendre sans tout casser.

## 1. Les contraintes de départ

- **Hébergement statique** (GitHub Pages, Netlify, serveur d’école) : pas de serveur applicatif, pas de base de données.
- **Aucune étape de build** : le code source est le code exécuté. N’importe quel étudiant peut lire et modifier le projet sans installer d’outils.
- **Aucune dépendance** : ni framework, ni bibliothèque. Seules les polices viennent de Google Fonts, avec une police système en repli.
- **Données personnelles locales** : chaque étudiant garde sa progression dans son propre navigateur.

## 2. Les couches

```mermaid
flowchart TB
    subgraph APP["src/app — Composition"]
        MAIN[main.js]
        ROUTES[App.js : routes et cycle de vie des vues]
    end
    subgraph UI["src/ui — Interface"]
        SHELL[AppShell]
        VIEWS[Vues]
        COMP[Composants]
    end
    subgraph DOMAIN["src/domain — Logique métier"]
        ENT[Entités : Student, Progress]
        SRV[Services]
        PORTS[Ports : contrats JSDoc]
    end
    subgraph DATA["src/data — Données"]
        REPO[Repositories]
        GW[StorageGateway]
        CONTENT[Contenu pédagogique et StaticContentCatalog]
    end
    MAIN --> ROUTES --> SHELL
    ROUTES --> VIEWS --> COMP
    VIEWS --> SRV
    SRV --> ENT
    SRV --> PORTS
    REPO -. implémente .-> PORTS
    CONTENT -. implémente .-> PORTS
    REPO --> GW
```

### La règle de dépendance

Les flèches ne vont que dans un sens :

- `ui` connaît `domain` (il appelle les services et lit les entités) ;
- `data` connaît `domain` (il implémente ses contrats et reconstruit ses entités) ;
- `domain` ne connaît **ni** `ui` **ni** `data`.

Conséquence directe : toute la logique métier se teste avec Node.js, sans navigateur, en injectant un `InMemoryGateway` (voir `tests/`).

### Couche domaine (`src/domain`)

| Élément | Rôle |
|---|---|
| `entities/Student.js` | Étudiant immuable. La fabrique `Student.create()` normalise et valide la saisie, et lève une `ValidationError` avec un message par champ. |
| `entities/Progress.js` | Avancement immuable : sections lues, tentatives d’exercices, statut des problèmes, examens. Chaque modification renvoie une nouvelle instance. |
| `services/ProfileService.js` | Créer et modifier le profil. |
| `services/ProgressService.js` | Enregistrer l’activité et calculer les statistiques (par module, globales, modules à retravailler). |
| `services/quiz/` | `QuizService` et les évaluateurs par type d’exercice (pattern Strategy). |
| `services/ExamService.js` | Composer un examen équilibré entre modules et le noter. L’aléatoire est injecté pour des tests déterministes. |
| `services/OutputChecker.js` | Comparer une sortie de programme à la sortie attendue, comme un juge en ligne. |
| `services/DraftService.js` | Conserver le code saisi dans l’éditeur, fichier par fichier. |
| `services/ProgressTransferService.js` | Exporter et importer une sauvegarde JSON, et tout effacer. |
| `ports/contracts.js` | Contrats `StudentStore`, `ProgressStore`, `DraftStore`, `ContentCatalog`. |

### Couche données (`src/data`)

| Élément | Rôle |
|---|---|
| `storage/StorageGateway.js` | Contrat abstrait : `read`, `write`, `remove`. |
| `storage/LocalStorageGateway.js` | Implémentation `localStorage`, avec des clés préfixées et un repli en mémoire si le stockage est bloqué. |
| `storage/InMemoryGateway.js` | Implémentation en mémoire, pour les tests et le repli. |
| `repositories/*` | Traduisent entre les entités du domaine et le JSON stocké. |
| `content/` | Le cours, les exercices et les problèmes, sous forme de données. `StaticContentCatalog` les indexe. |

### Couche interface (`src/ui`)

| Élément | Rôle |
|---|---|
| `core/View.js` | Classe de base : `render()` produit le HTML, `afterRender()` branche les événements par délégation, `unmount()` libère les ressources. |
| `core/Router.js` | Routage par fragment d’URL (`#module-m03`), compatible avec tout hébergement statique. |
| `AppShell.js` | Barre latérale, menu mobile, copie des blocs de code. |
| `components/` | Fonctions de rendu réutilisables et petits composants (`CodeEditor`, `Notifier`). |
| `views/` | Une vue par écran : accueil, tableau de bord, cours, module, exercices, évaluation, problèmes, problème, profil. |

**Sécurité** : toute donnée dynamique est échappée avec `esc()` avant d’être insérée dans du HTML. Le texte du cours passe par `richText()`, qui échappe d’abord, puis n’interprète que `code` et **gras**.

### Composition (`src/app`)

`main.js` est le **seul** fichier qui instancie les classes concrètes. C’est une injection de dépendances manuelle :

```js
const gateway = new LocalStorageGateway('java-mastery');
const progressRepository = new ProgressRepository(gateway);
const progressService = new ProgressService(progressRepository, catalog);
```

Pour remplacer `localStorage` par Firebase, Supabase ou une API REST, il suffit d’écrire un nouveau gateway et de changer cette ligne.

## 3. Le parcours d’une action

Exemple : l’étudiant valide la réponse d’un exercice.

```mermaid
sequenceDiagram
    actor E as Étudiant
    participant V as ExerciseSetView
    participant Q as QuizService
    participant R as EvaluatorRegistry
    participant P as ProgressService
    participant Repo as ProgressRepository
    participant G as LocalStorageGateway
    E->>V: clique sur « Valider ma réponse »
    V->>Q: submit(exercise, answer)
    Q->>R: get(exercise.type)
    R-->>Q: évaluateur adapté
    Q->>Q: evaluate(exercise, answer)
    Q->>P: recordExerciseAttempt(id, correct)
    P->>Repo: load() puis save(progress modifié)
    Repo->>G: write("progress", json)
    Q-->>V: { correct, expected }
    V->>V: refresh() : affiche la correction
```

## 4. Le format des données stockées

Toutes les clés sont préfixées par `java-mastery:`.

| Clé | Contenu |
|---|---|
| `java-mastery:student` | `{ firstName, lastName, createdAt }` |
| `java-mastery:progress` | `{ version, sections, exercises, problems, exams }` |
| `java-mastery:drafts` | `{ "p04/Anagram.java": "…code…" }` |

Le champ `version` permettra de migrer les données si leur format évolue. `Progress.fromJSON()` ignore les valeurs corrompues au lieu de faire planter l’application.

## 5. Étendre l’application

### Ajouter un type d’exercice (principe ouvert/fermé)

1. Écrire un évaluateur avec une méthode `evaluate(exercise, answer)` dans `src/domain/services/quiz/evaluators.js`.
2. L’enregistrer : `registry.register('mon-type', monEvaluateur)`.
3. Adapter le rendu dans `src/ui/components/questionCard.js`.

Aucune autre classe n’est à modifier.

### Ajouter un espace enseignant

Le domaine n’a pas besoin de changer. Il faut :

1. un `RemoteStorageGateway` qui parle à un service hébergé (Firebase, Supabase…) ;
2. un repository qui lit la progression de tous les étudiants ;
3. une nouvelle vue.

### Ajouter du contenu

Voir [CONTENT_GUIDE.md](CONTENT_GUIDE.md).

## 6. Choix techniques

| Choix | Raison |
|---|---|
| JavaScript natif et modules ES | Pas de build, code lisible par des étudiants, hébergement trivial. |
| Entités immuables | Comportement prévisible, tests simples, aucune modification cachée. |
| Contenu sous forme de données JS | Relu et versionné comme du code, rendu par des composants génériques. |
| Routage par fragment d’URL | Fonctionne sans configuration serveur, y compris sur GitHub Pages. |
| Boîtes de dialogue intégrées | `alert` et `confirm` natifs sont bloqués dans certains contextes et ne sont pas accessibles ni stylables. |
| Éditeur maison (zone de texte et calque coloré) | Suffisant pour écrire une solution, sans dépendre d’une bibliothèque de plusieurs centaines de kilo-octets. |
