import { outputQuestion, conceptQuestion, trueFalse } from './factory.js';
import { java } from '../blocks.js';

/** Exercices du module 3 — String et API de base. */
export default [
  outputQuestion('m03-e01', java`
String a = "ADMIN";
String b = new String("ADMIN");
System.out.println(a == b);
System.out.println(a.equals(b));
System.out.println(a == b.intern());`,
  ['true\ntrue\ntrue', 'false\ntrue\ntrue', 'false\ntrue\nfalse', 'false\nfalse\ntrue'], 1,
  '`new String` crée un objet distinct du littéral du pool : `==` renvoie `false`. Le contenu est identique : `equals` renvoie `true`. `intern()` renvoie l’objet du pool, qui est justement `a`.'),

  outputQuestion('m03-e02', java`
String language = "java";
language.toUpperCase();
System.out.println(language);`,
  ['JAVA', 'java', 'Java', 'Erreur de compilation'], 1,
  '`String` est immuable : `toUpperCase()` renvoie une nouvelle chaîne, qui est ici perdue. Il faut écrire `language = language.toUpperCase();`.'),

  outputQuestion('m03-e03', java`
StringBuilder sb = new StringBuilder("CMD-");
String id = sb.toString();
sb.append(42);
System.out.println(id + " " + sb);`,
  ['CMD-42 CMD-42', 'CMD- CMD-42', 'CMD- CMD-', 'CMD-42 CMD-'], 1,
  '`toString()` crée une nouvelle `String`, copie indépendante du contenu au moment de l’appel. Modifier le `StringBuilder` ensuite ne change pas `id`.'),

  outputQuestion('m03-e04', java`
StringBuilder first = new StringBuilder("ok");
StringBuilder second = new StringBuilder("ok");
System.out.println(first.equals(second));`,
  ['true', 'false', 'Erreur de compilation', 'Une exception est levée'], 1,
  '`StringBuilder` ne redéfinit pas `equals()` : c’est celui d’`Object`, qui compare les références. Pour comparer le contenu : `first.compareTo(second) == 0` (Java 11+) ou `first.toString().equals(second.toString())`.'),

  outputQuestion('m03-e05', java`
String ip = "192.168.1.10";
System.out.println(ip.split(".").length);`,
  ['4', '0', '1', '3'], 1,
  '`split()` prend une expression régulière, et `.` signifie « n’importe quel caractère ». Tous les caractères sont des séparateurs, il ne reste que des chaînes vides, qui sont supprimées en fin de tableau : la longueur vaut 0. Il faut écrire `split("\\\\.")`.'),

  outputQuestion('m03-e06', java`
BigDecimal x = new BigDecimal("2.0");
BigDecimal y = new BigDecimal("2.00");
System.out.println(x.equals(y) + " " + (x.compareTo(y) == 0));`,
  ['true true', 'false true', 'true false', 'false false'], 1,
  '`BigDecimal.equals()` compare la valeur **et** l’échelle (nombre de décimales) : 2.0 et 2.00 sont différents. `compareTo()` ne compare que la valeur numérique. Pour comparer des montants, utilisez `compareTo`.'),

  outputQuestion('m03-e07', java`
LocalDate dueDate = LocalDate.of(2026, 1, 31);
dueDate.plusMonths(1);
System.out.println(dueDate);`,
  ['2026-02-28', '2026-01-31', '2026-03-03', '2026-02-31'], 1,
  'Les classes de `java.time` sont immuables : `plusMonths()` renvoie une nouvelle date, ignorée ici. Si on l’avait récupérée, on aurait obtenu 2026-02-28, ajustée au dernier jour valide de février.'),

  conceptQuestion('m03-e08', 'Laquelle de ces affirmations n’est **pas** une raison de l’immuabilité de `String` ?',
    ['Permettre le partage des littéraux dans le String Pool', 'Pouvoir mettre en cache le `hashCode()`', 'Partager une chaîne entre threads sans synchronisation', 'Modifier une chaîne sans créer de nouvel objet'], 3,
    'C’est justement l’inverse : une `String` ne peut jamais être modifiée, toute transformation crée un nouvel objet. Pour modifier une chaîne en place, on utilise `StringBuilder`.'),

  outputQuestion('m03-e09', java`
String prefix = "ja";
String word = prefix + "va";
System.out.println((word == "java") + " " + word.equals("java"));`,
  ['true true', 'false true', 'true false', 'false false'], 1,
  '`prefix` n’est pas une constante (`final` manquant) : la concaténation se fait à l’exécution et crée un nouvel objet, différent du littéral `"java"` du pool. Avec `final String prefix = "ja";`, le compilateur aurait calculé la constante et `==` aurait renvoyé `true`.'),

  trueFalse('m03-e10', '`StringBuffer` est thread-safe alors que `StringBuilder` ne l’est pas.', true,
    'Les méthodes de `StringBuffer` sont `synchronized`. `StringBuilder` offre la même API sans synchronisation, ce qui le rend plus rapide : c’est le choix par défaut quand un seul thread construit la chaîne.'),

  conceptQuestion('m03-e11', 'Une application de facturation doit calculer des montants TTC. Quel type faut-il utiliser ?',
    ['`double`', '`float`', '`BigDecimal`, créé à partir de `String`', '`BigDecimal`, créé avec `new BigDecimal(19.99)`'], 2,
    '`double` et `float` ne représentent pas exactement la plupart des décimaux (0.1 + 0.2 ≠ 0.3). `BigDecimal` est exact, à condition de ne pas le créer à partir d’un `double`, qui apporte son imprécision : `new BigDecimal("19.99")` ou `BigDecimal.valueOf(19.99)`.'),
];
