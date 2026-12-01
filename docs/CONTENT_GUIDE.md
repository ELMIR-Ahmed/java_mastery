# Guide de rédaction du contenu

Tout le contenu pédagogique se trouve dans `src/data/content/`. Ajouter un module, un exercice ou un problème ne demande **aucune modification de l’interface**.

## Règles de rédaction

- **Français soigné**, sans faute. Apostrophe typographique `’` dans le texte, guillemets `« … »`, espace avant `:` `;` `?` `!`.
- **Exemples tirés de vrais cas IT** : commandes, factures, comptes bancaires, utilisateurs, requêtes HTTP, logs, cache, paiements, notifications… Jamais de formes géométriques ni d’animaux.
- **Une analogie** pour chaque notion abstraite (références, immuabilité, pool…).
- **Les pièges d’entretien** dans un encadré dédié.
- **Du code exact** : chaque sortie annoncée doit être celle que Java produit réellement.
- **Des déclarations explicites** : une classe abstraite s’écrit toujours avec `abstract` avant `class` (`public abstract class PaymentProcessor`), et un commentaire le signale à sa première apparition dans un exemple.
- **Des sources officielles** à la fin de chaque module.

## Ajouter un module

1. Créer `src/data/content/modules/module-06.js` sur le modèle des modules existants.
2. L’importer dans `src/data/content/index.js` et l’ajouter au tableau `modules`.
3. Le retirer de `src/data/content/roadmap.js`.

### Les blocs disponibles

Importés depuis `src/data/content/blocks.js` :

| Fabrique | Rendu |
|---|---|
| `p(texte)` | Paragraphe |
| `h(texte)` | Sous-titre |
| `code(java`…`, titre)` | Bloc de code Java coloré, avec bouton « Copier » |
| `output(texte, titre)` | Sortie console ou commandes |
| `analogy(texte)` | Encadré « Analogie » |
| `pitfall(texte)` | Encadré « Piège d’entretien » |
| `tip(texte)` | Encadré « Bonne pratique » |
| `note(texte, titre)` | Encadré « À savoir » ou « Java moderne » |
| `list([…])` | Liste à puces |
| `table(entêtes, lignes)` | Tableau |

Dans le texte, `` `code` `` affiche du code en ligne et `**gras**` met en valeur.

Utilisez la balise ``java`…` `` pour les blocs de code : elle conserve les antislashs, donc `"\n"` reste écrit tel quel.

## Ajouter des exercices

Les exercices d’un module sont dans `src/data/content/exercises/module-XX.js`. L’identifiant commence par celui du module (`m06-e01`) : c’est ce qui rattache l’exercice à son module.

```js
outputQuestion('m06-e01', java`
List<String> roles = List.of("ADMIN");
roles.add("USER");`,
  ['[ADMIN, USER]', 'Une UnsupportedOperationException est levée', '[ADMIN]', 'Erreur de compilation'], 1,
  'List.of renvoie une liste non modifiable : add lève une UnsupportedOperationException.'),

conceptQuestion('m06-e02', 'Question ?', ['A', 'B', 'C'], 0, 'Explication.'),

trueFalse('m06-e03', 'Affirmation.', true, 'Explication.'),
```

Après avoir ajouté des questions « que va afficher ce code ? », lancez :

```bash
node scripts/verify-exercises.mjs
```

Le script exécute chaque extrait avec JShell et vérifie que l’option marquée comme bonne réponse correspond à la sortie réelle. Une réponse décrivant une exception doit commencer par « Une NomDeLException est levée ».

## Analyser chaque réponse

Chaque exercice doit avoir son analyse détaillée dans `src/data/content/exercises/notes/` :

```js
// QCM : un texte par option, dans le même ordre que les options
'm06-e02': [
  'Pourquoi cette option est fausse, et quelle erreur de raisonnement y mène.',
  'Correct. Pourquoi c’est la bonne réponse, étape par étape.',
  '…',
],
// Vrai ou faux : un texte d'approfondissement
'm06-e03': 'Ce qui se passe exactement, et ce qu’il faut retenir.',
```

Règles :

- ne jamais se contenter d’une seule information : quand une question porte sur un cas parmi plusieurs (une portée de bean, un niveau d’isolation, un code HTTP), chaque option explique **son** cas ;
- pour une mauvaise réponse, nommer la confusion qui y mène (« supposerait que… ») ;
- garder les exemples tirés de vrais projets.

## Ajouter un problème

Un problème est décrit dans `src/data/content/problems/` puis ajouté à `problems/index.js`.

### Les champs

| Champ | Rôle |
|---|---|
| `id`, `number` | `p14`, `14` |
| `moduleId`, `level` | module de rattachement, `facile` ou `moyen` |
| `packageName` | package Java dans le projet Maven |
| `statement` | blocs de contenu (mêmes fabriques que le cours) |
| `examples`, `constraints`, `hints` | affichés dans l’onglet « Énoncé » ; les indices sont révélés un par un |
| `files` | fichiers Java : `{ name, editable, skeleton, solution }` |
| `runClass` | classe dont le `main` produit la sortie à vérifier |
| `expectedOutput` | lignes attendues en sortie de ce `main` |
| `testClass` | classe de tests JUnit correspondante |
| `complexity`, `explanation` | affichés avec la solution |

Pour une classe utilitaire, `utilityClass()` (dans `problems/template.js`) produit le squelette et la solution à partir d’une seule description : les signatures et le `main` ne sont écrits qu’une fois.

### Les tests JUnit

Écrivez la classe de tests dans `practice-project/src/test/java/<package>/`. Chaque test porte un `@DisplayName` en français qui décrit la règle vérifiée : c’est ce que l’étudiant lit quand un test échoue.

### Régénérer le projet Maven

```bash
npm run build:practice
```

Cette commande régénère les squelettes dans `practice-project/src/main/java`, le README du projet et l’archive `assets/downloads/java-interview-practice.zip`.

### Vérifier avant de publier

1. Générez les solutions de référence dans un dossier à part :
   `node scripts/generate-practice-project.mjs --solutions /tmp/solutions`
2. Copiez-y les tests et lancez `mvn test` : **tous** les tests doivent passer.
3. Sur le projet d’entraînement, les tests doivent échouer tant que les squelettes ne sont pas complétés.
4. Lancez le `main` de la solution : sa sortie doit être exactement `expectedOutput`.
