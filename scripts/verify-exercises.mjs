#!/usr/bin/env node
/**
 * Vérifie les exercices « Que va afficher ce code ? » en exécutant
 * réellement chaque extrait avec JShell (fourni avec le JDK).
 *
 * Usage : node scripts/verify-exercises.mjs
 *
 * Pour chaque question, la sortie réelle est comparée à l'option marquée
 * comme bonne réponse. Les réponses qui décrivent une exception ou une
 * erreur de compilation sont vérifiées par mot-clé.
 */
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { exercises } from '../src/data/content/index.js';

const IMPORTS = ['java.util.*', 'java.util.function.*', 'java.math.*', 'java.time.*', 'java.time.temporal.*', 'java.time.format.*', 'java.util.concurrent.*', 'java.util.concurrent.atomic.*', 'java.nio.file.*', 'java.util.stream.*']
  .map((pkg) => `import ${pkg};`).join('\n');

const workDir = mkdtempSync(join(tmpdir(), 'verify-ex-'));
let failures = 0;
let checked = 0;

for (const exercise of exercises.filter((e) => e.kind === 'output')) {
  const expected = exercise.options[exercise.answer];
  // JShell exécute chaque ligne complète dès qu'elle est lue : on rattache les
  // appels chaînés (lignes qui commencent par « . ») à la ligne précédente.
  const source = exercise.code.replace(/\n\s+\./g, '.');
  const script = `${IMPORTS}\n${source}\n/exit\n`;
  const file = join(workDir, `${exercise.id}.jsh`);
  writeFileSync(file, script);

  const run = spawnSync('jshell', ['-J-Dstdout.encoding=UTF-8', '-R-Dstdout.encoding=UTF-8', file], { encoding: 'utf8', timeout: 60_000 });
  const stdout = run.stdout ?? '';
  const stderr = (run.stderr ?? '').split('\n').filter((l) => !l.startsWith('Picked up')).join('\n');

  // En mode « normal », JShell ajoute des lignes de retour (« |  created… ») : on les retire.
  const actual = stdout.replace(/\r/g, '').split('\n')
    .filter((line) => !/^\|  |^\s+at /.test(line) && !line.startsWith('Exception '))
    .join('\n').trim();
  let ok;
  if (/une (\w+(?:Exception|Error)) est levée/i.test(expected)) {
    const name = expected.match(/(\w+(?:Exception|Error))/)[1];
    ok = (stdout + stderr).includes(name);
  } else if (expected.startsWith('Erreur de compilation')) {
    ok = /error|Error/.test(stdout + stderr);
  } else {
    ok = actual === expected.trim();
  }
  checked += 1;
  if (!ok) {
    failures += 1;
    console.log(`ÉCHEC ${exercise.id}\n  attendu : ${JSON.stringify(expected)}\n  obtenu  : ${JSON.stringify(actual)}\n  stderr  : ${stderr.trim().slice(0, 300)}`);
  } else {
    console.log(`ok     ${exercise.id}`);
  }
}

console.log(`\n${checked - failures}/${checked} questions vérifiées.`);
process.exit(failures === 0 ? 0 : 1);
