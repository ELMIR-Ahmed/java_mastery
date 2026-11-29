import { outputQuestion, conceptQuestion, trueFalse } from './factory.js';
import { java } from '../blocks.js';

/** Exercices du module 12 — JVM et mémoire. */
export default [
  conceptQuestion('m12-e01', 'Dans `Order order = new Order("CMD-1");` écrit dans une méthode, où se trouvent la variable `order` et l’objet `Order` ?',
    ['Les deux dans la pile', 'Les deux dans le tas', 'La variable dans la pile du thread, l’objet dans le tas', 'La variable dans le tas, l’objet dans la Metaspace'], 2,
    'Les variables locales (ici une référence) vivent dans le cadre de la méthode, sur la pile du thread. Les objets créés avec `new` vivent dans le tas, partagé par tous les threads.'),

  outputQuestion('m12-e02', java`
static int depth(int level) {
    return depth(level + 1);
}

System.out.println(depth(0));`,
  ['0', 'Une StackOverflowError est levée', 'Une OutOfMemoryError est levée', 'Boucle infinie sans erreur'], 1,
  'Chaque appel empile un nouveau cadre sur la pile du thread. Sans condition d’arrêt, la pile est vite saturée et la JVM lève une `StackOverflowError`, qui est une `Error`, pas une `Exception`.'),

  conceptQuestion('m12-e03', 'Quel ramasse-miettes la JVM utilise-t-elle par défaut depuis Java 9 sur une machine serveur ?',
    ['Serial', 'Parallel', 'G1', 'ZGC'], 2,
    'G1 (Garbage-First) est le collecteur par défaut depuis Java 9 (JEP 248). ZGC est une alternative pour les applications qui exigent des pauses très courtes sur de gros tas.'),

  trueFalse('m12-e04', '`System.gc()` force immédiatement un passage du ramasse-miettes.', false,
    '`System.gc()` n’est qu’une suggestion que la JVM peut ignorer (et qu’on peut même désactiver avec `-XX:+DisableExplicitGC`). Il ne faut pas s’en servir pour gérer la mémoire.'),

  conceptQuestion('m12-e05', 'Lequel de ces codes provoque une fuite mémoire dans un service qui tourne pendant des semaines ?',
    ['Une variable locale `List` remplie dans une méthode', 'Un champ `static final List<Event>` auquel chaque requête ajoute un événement, sans jamais en retirer', 'Un `StringBuilder` créé dans une boucle', 'Un objet `LocalDate` partagé entre threads'], 1,
    'Une collection `static` vit aussi longtemps que la classe : tout ce qu’on y ajoute reste atteignable et ne peut pas être libéré. La mémoire augmente à chaque requête jusqu’à l’`OutOfMemoryError`.'),

  conceptQuestion('m12-e06', 'Que devient une entrée d’une `WeakHashMap` quand plus aucune référence forte ne pointe vers sa clé ?',
    ['Elle reste indéfiniment', 'Elle peut être supprimée automatiquement après un passage du ramasse-miettes', 'La map lève une exception', 'La valeur devient null mais la clé reste'], 1,
    'Les clés d’une `WeakHashMap` sont des références faibles : quand la clé n’est plus référencée ailleurs, le ramasse-miettes peut la libérer, et l’entrée disparaît de la map.'),

  conceptQuestion('m12-e07', 'Quelle option fixe la taille **maximale** du tas ?',
    ['`-Xms2g`', '`-Xmx2g`', '`-Xss2m`', '`-XX:MaxMetaspaceSize=2g`'], 1,
    '`-Xmx` fixe la taille maximale du tas, `-Xms` sa taille initiale, `-Xss` la taille de la pile de chaque thread. Dépasser `-Xmx` provoque une `OutOfMemoryError: Java heap space`.'),

  trueFalse('m12-e08', 'Chaque thread possède sa propre pile, mais tous les threads partagent le même tas.', true,
    'C’est précisément pour cela que les objets partagés entre threads posent des problèmes de concurrence (module 13), alors que les variables locales, elles, ne sont jamais partagées.'),
];
