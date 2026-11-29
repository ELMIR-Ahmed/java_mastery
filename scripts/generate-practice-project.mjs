#!/usr/bin/env node
/**
 * Génère les squelettes Java du projet Maven `practice-project/`
 * à partir des problèmes décrits dans src/data/content/problems/.
 *
 * Usage :
 *   node scripts/generate-practice-project.mjs              -> squelettes (projet à livrer)
 *   node scripts/generate-practice-project.mjs --solutions <dossier>
 *                                                           -> solutions de référence dans un autre dossier
 *
 * Les tests (src/test/java) sont écrits à la main et ne sont jamais écrasés.
 * Les solutions ne sont jamais écrites dans practice-project/.
 */
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { problems } from '../src/data/content/index.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const solutionsIndex = process.argv.indexOf('--solutions');
const withSolutions = solutionsIndex !== -1;
const target = withSolutions
  ? resolve(process.argv[solutionsIndex + 1] ?? join(root, '.solutions'))
  : join(root, 'practice-project');

const mainDir = join(target, 'src', 'main', 'java');
rmSync(mainDir, { recursive: true, force: true });

let fileCount = 0;
for (const problem of problems) {
  const packageDir = join(mainDir, ...problem.packageName.split('.'));
  mkdirSync(packageDir, { recursive: true });
  for (const file of problem.files) {
    writeFileSync(join(packageDir, file.name), withSolutions ? file.solution : file.skeleton);
    fileCount += 1;
  }
}

console.log(`${fileCount} fichiers Java (${withSolutions ? 'solutions' : 'squelettes'}) écrits dans ${mainDir}`);

if (!withSolutions) {
  writeFileSync(join(target, 'README.md'), buildReadme());
  writeFileSync(join(target, '.gitignore'), 'target/\n.idea/\n*.iml\n.vscode/\n.classpath\n.project\n.settings/\n');
  console.log('README.md et .gitignore du projet d’entraînement mis à jour');
}

/** README du projet d'entraînement, toujours synchronisé avec la liste des problèmes. */
function buildReadme() {
  const rows = problems.map((p) => {
    const editable = p.files.filter((f) => f.editable).map((f) => `\`${f.name}\``).join(', ');
    const testName = p.testClass.split('.').at(-1);
    return `| ${p.id.toUpperCase()} | ${p.title} | ${p.level} | ${editable} | \`${testName}\` |`;
  });
  return `# Java Interview Practice

Projet d'entraînement de la plateforme **Java Mastery** : des problèmes d'entretien Java,
chacun avec un squelette à compléter et des tests JUnit 5 déjà écrits.
Vos tests passent au vert : le problème est résolu.

## Prérequis

- **JDK 21** ou plus récent (\`java -version\`)
- **Maven 3.9+** (\`mvn -version\`), ou un IDE qui l'intègre : IntelliJ IDEA, VS Code (Extension Pack for Java) ou Eclipse
- Une connexion internet au **premier** lancement, pour que Maven télécharge JUnit

## Démarrer

1. Ouvrez le dossier \`java-interview-practice\` dans votre IDE comme projet Maven.
2. Choisissez un problème sur la plateforme et lisez l'énoncé.
3. Complétez les fichiers indiqués dans \`src/main/java\` : remplacez chaque
   \`throw new UnsupportedOperationException("À implémenter");\` par votre code.
4. Lancez les tests du problème.

## Lancer les tests

\`\`\`bash
# Les tests d'un seul problème
mvn test -Dtest=AnagramTest

# Tous les tests : le résumé indique combien de tests passent au total
mvn test
\`\`\`

Dans un IDE, cliquez simplement sur le bouton ▶ à côté de la classe de test.

Un test en échec affiche la valeur attendue et la valeur obtenue : lisez le nom du test
(\`@DisplayName\`), il décrit la règle à respecter.

## Vérifier la sortie sur la plateforme

Chaque problème a une méthode \`main\` qui affiche les résultats des exemples.
Lancez-la depuis votre IDE, copiez la sortie de la console et collez-la dans l'onglet
« Vérifier ma sortie » du problème sur la plateforme.

## Les problèmes

| N° | Problème | Niveau | Fichiers à compléter | Tests |
|----|----------|--------|----------------------|-------|
${rows.join('\n')}

## Règles du jeu

- Ne modifiez pas les tests ni les fichiers marqués « Fichier fourni ».
- Vous pouvez ajouter des méthodes privées et des imports.
- Essayez d'abord seul, puis utilisez les indices de la plateforme, et seulement ensuite la solution.

Bon entraînement !
`;
}
