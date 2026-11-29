import { outputQuestion, conceptQuestion, trueFalse } from './factory.js';
import { java } from '../blocks.js';

/** Exercices du module 2 — Contrôle de flux. */
export default [
  outputQuestion('m02-e01', java`
int level = 2;
switch (level) {
    case 1:
        System.out.print("A");
    case 2:
        System.out.print("B");
    case 3:
        System.out.print("C");
        break;
    default:
        System.out.print("D");
}`,
  ['B', 'BC', 'BCD', 'ABC'], 1,
  'On entre au `case 2`, puis, faute de `break`, l’exécution continue dans le `case 3` (fall-through) jusqu’au `break`. Le `default` n’est pas atteint.'),

  conceptQuestion('m02-e02', 'Lequel de ces types ne peut pas être utilisé comme valeur d’un `switch` classique ?',
    ['`String`', '`char`', '`long`', 'un `enum`'], 2,
    '`switch` accepte `int`, `char`, `byte`, `short`, leurs wrappers, `String` et les `enum`. `long`, `float`, `double` et `boolean` sont refusés (sauf avec les motifs de Java 21, pour les types référence).'),

  outputQuestion('m02-e03', java`
boolean enabled = false;
if (enabled = true) {
    System.out.println("ON");
} else {
    System.out.println("OFF");
}`,
  ['OFF', 'ON', 'Erreur de compilation', 'Rien'], 1,
  '`enabled = true` est une **affectation**, pas une comparaison. Elle vaut `true`, ce qui est un booléen valide : le code compile et affiche `ON`. Écrivez simplement `if (enabled)`.'),

  outputQuestion('m02-e04', java`
for (int i = 1; i <= 5; i++) {
    if (i % 2 == 0) {
        continue;
    }
    System.out.print(i);
}`,
  ['12345', '135', '24', '1'], 1,
  '`continue` passe au tour suivant quand `i` est pair : seuls 1, 3 et 5 sont affichés.'),

  outputQuestion('m02-e05', java`
outer:
for (int i = 0; i < 3; i++) {
    for (int j = 0; j < 3; j++) {
        if (j == 1) continue outer;
        if (i == 2) break outer;
        System.out.print(i + "" + j + " ");
    }
}`,
  ['00 10 20 ', '00 10 ', '00 01 10 11 ', '00 '], 1,
  'Pour i = 0 : j = 0 affiche « 00 », puis j = 1 relance la boucle extérieure. Même chose pour i = 1 (« 10 »). Pour i = 2 et j = 0, `break outer` sort des deux boucles avant d’afficher.'),

  trueFalse('m02-e06', 'Un switch expression sur un `enum` qui liste toutes ses constantes n’a pas besoin de `default`.', true,
    'Le compilateur vérifie l’exhaustivité : si toutes les constantes sont couvertes, le `default` est inutile. C’est même préférable : si on ajoute une constante à l’`enum`, le compilateur signale le switch à compléter.'),

  outputQuestion('m02-e07', java`
int attempts = 0;
do {
    attempts++;
} while (attempts < 0);
System.out.println(attempts);`,
  ['0', '1', 'Boucle infinie', 'Erreur de compilation'], 1,
  'Le corps d’un `do-while` s’exécute **au moins une fois**, avant le premier test de la condition. `attempts` passe à 1, puis la condition `1 < 0` est fausse.'),

  conceptQuestion('m02-e08', 'À quoi sert `yield` ?',
    ['À mettre un thread en pause', 'À renvoyer la valeur d’un bloc `{ }` dans un switch expression', 'À sortir d’une boucle', 'À remplacer `return` dans une méthode `void`'], 1,
    'Dans un switch expression, une branche `case X -> { ... }` qui contient un bloc doit produire sa valeur avec `yield`. `return` sortirait de la méthode entière.'),

  outputQuestion('m02-e09', java`
String status = null;
switch (status) {
    case "PAID" -> System.out.println("payée");
    default -> System.out.println("autre");
}`,
  ['autre', 'Rien', 'Une NullPointerException est levée', 'Erreur de compilation'], 2,
  'Un `switch` sur une valeur `null` lève une `NullPointerException`, même avec un `default`. Depuis Java 21, on peut ajouter `case null ->` pour traiter ce cas explicitement.'),
];
