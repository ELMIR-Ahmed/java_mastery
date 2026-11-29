import { outputQuestion, conceptQuestion, trueFalse } from './factory.js';
import { java } from '../blocks.js';

/** Exercices du module 1 — Fondamentaux du langage. */
export default [
  outputQuestion('m01-e01', java`
int i = 5;
int j = i++ + ++i;
System.out.println(i + " " + j);`,
  ['6 11', '7 12', '7 11', '6 12'], 1,
  '`i++` renvoie 5 puis i passe à 6 ; `++i` fait passer i à 7 et renvoie 7. Donc j = 5 + 7 = 12 et i vaut 7.'),

  outputQuestion('m01-e02', java`
System.out.println(7 / 2 + " " + 7 % 3 + " " + -7 % 3);`,
  ['3.5 1 2', '3 1 -1', '3 1 2', '3.5 1 -1'], 1,
  'Entre deux `int`, `/` fait une division entière (3). Le reste de -7 par 3 prend le signe du dividende : -1. Pour un modulo toujours positif, on utilise `Math.floorMod(-7, 3)`, qui vaut 2.'),

  outputQuestion('m01-e03', java`
int days = 30;
int tokenValidityMs = days * 24 * 60 * 60 * 1000;
System.out.println(tokenValidityMs > 0);`,
  ['true', 'false', 'Une ArithmeticException est levée', 'Erreur de compilation'], 1,
  '30 jours en millisecondes font 2 592 000 000, au-delà de `Integer.MAX_VALUE` (2 147 483 647). Le calcul `int` déborde sans erreur et donne un nombre négatif. Il faut écrire `30L * 24 * 60 * 60 * 1000` ou `Duration.ofDays(30).toMillis()`.'),

  conceptQuestion('m01-e04', 'Laquelle de ces lignes ne compile pas ?',
    ['`long orderId = 3_000_000_000;`', '`float ratio = 1.5f;`', '`char letter = 65;`', '`int code = \'A\' + 1;`'], 0,
    'Un littéral entier sans suffixe est un `int`. 3 000 000 000 dépasse la plage d’un `int` : le compilateur le refuse. Il faut écrire `3_000_000_000L`. Les autres lignes sont valides : `char letter = 65` vaut `\'A\'`, et `\'A\' + 1` vaut 66.'),

  outputQuestion('m01-e05', java`
System.out.println('a' + 1);
System.out.println((char) ('a' + 1));`,
  ['98\nb', 'b\nb', 'a1\nb', '98\n98'], 0,
  'Un `char` est un nombre : `\'a\' + 1` est une addition entière qui vaut 98. Le cast `(char)` reconvertit 98 en caractère : `b`.'),

  trueFalse('m01-e06', 'Ce code compile.', false,
    '`s + 1` est un `int`, car les `short` sont promus en `int` dans les calculs. On ne peut pas l’affecter à un `short` sans cast. En revanche, `s += 1` et `s++` compilent, car ils contiennent un cast implicite.',
    java`
short retries = 1;
retries = retries + 1;`),

  outputQuestion('m01-e07', java`
System.out.println(1 + 2 + "€" + 1 + 2);`,
  ['3€3', '3€12', '12€12', '€33'], 1,
  'L’évaluation se fait de gauche à droite : `1 + 2` vaut 3 (addition), puis `3 + "€"` devient la chaîne `"3€"`. À partir de là, chaque `+` est une concaténation : `"3€1"`, puis `"3€12"`.'),

  conceptQuestion('m01-e08', 'Quelle déclaration utilisant `var` est valide ?',
    ['`var orders = new ArrayList<Order>();`', '`var total;`', '`var customer = null;`', '`private var name = "Salma";` (champ de classe)'], 0,
    '`var` exige une variable **locale** avec une valeur initiale dont le type peut être déduit. `var total;` n’a pas de valeur, `null` ne permet pas de déduire un type, et `var` est interdit pour les champs.'),

  outputQuestion('m01-e09', java`
System.out.println((int) -3.99 + " " + (byte) 200);`,
  ['-4 200', '-3 -56', '-4 -56', '-3 127'], 1,
  'Le cast d’un `double` vers un `int` **tronque** vers zéro : -3.99 devient -3. Le cast de 200 vers `byte` ne garde que les 8 bits de poids faible : 200 - 256 = -56.'),

  trueFalse('m01-e10', 'Un champ `int` non initialisé vaut 0, alors qu’une variable locale `int` non initialisée ne peut pas être lue.', true,
    'Les champs (d’instance ou `static`) reçoivent une valeur par défaut : 0, `false`, `null`… Les variables locales n’en ont pas : les lire avant de les affecter provoque l’erreur de compilation « variable might not have been initialized ».'),
];
