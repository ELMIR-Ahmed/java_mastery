import { outputQuestion, conceptQuestion, trueFalse } from './factory.js';
import { java } from '../blocks.js';

/** Exercices du module 9 — Collections et generics. */
export default [
  outputQuestion('m09-e01', java`
Set<String> tags = new LinkedHashSet<>(List.of("java", "spring", "java", "sql"));
System.out.println(tags);`,
  ['[java, spring, java, sql]', '[java, spring, sql]', '[java, sql, spring]', 'Une IllegalArgumentException est levée'], 1,
  'Un `Set` élimine les doublons. `LinkedHashSet` conserve l’ordre de la première insertion. Avec un `HashSet`, l’ordre ne serait pas garanti.'),

  outputQuestion('m09-e02', java`
Map<String, Integer> stock = new TreeMap<>(Map.of("SKU-3", 1, "SKU-1", 5, "SKU-2", 0));
System.out.println(stock.keySet());`,
  ['[SKU-3, SKU-1, SKU-2]', '[SKU-1, SKU-2, SKU-3]', 'un ordre imprévisible', '[SKU-3, SKU-2, SKU-1]'], 1,
  'Une `TreeMap` trie ses clés selon leur ordre naturel (ici alphabétique), quel que soit l’ordre d’insertion.'),

  outputQuestion('m09-e03', java`
Map<Integer, Integer> counts = new HashMap<>();
for (int status : new int[] {200, 404, 200, 500, 200}) {
    counts.merge(status, 1, Integer::sum);
}
System.out.println(counts.get(200) + " " + counts.get(301));`,
  ['3 0', '3 null', '1 null', 'Une NullPointerException est levée'], 1,
  '`merge` insère 1 si la clé est absente, sinon additionne avec `Integer::sum` : 200 apparaît 3 fois. Pour une clé absente, `get` renvoie `null`. La concaténation avec `+ " " +` n’unboxe pas : elle affiche « null ».'),

  outputQuestion('m09-e04', java`
List<String> orders = new ArrayList<>(List.of("A", "B", "C"));
for (String order : orders) {
    if (order.equals("A")) {
        orders.remove(order);
    }
}
System.out.println(orders);`,
  ['[B, C]', '[A, B, C]', 'Une ConcurrentModificationException est levée', 'Une IndexOutOfBoundsException est levée'], 2,
  'Supprimer un élément pendant un `for-each` modifie la liste dans le dos de l’itérateur. Au tour suivant, `next()` détecte le changement et lève une `ConcurrentModificationException`. Utilisez `removeIf`.'),

  outputQuestion('m09-e05', java`
List<String> orders = new ArrayList<>(List.of("A", "B", "C"));
for (String order : orders) {
    if (order.equals("B")) {
        orders.remove(order);
    }
}
System.out.println(orders);`,
  ['[A, C]', '[A, B, C]', 'Une ConcurrentModificationException est levée', '[A]'], 0,
  'Piège célèbre : en supprimant l’avant-dernier élément, la taille passe à 2 alors que l’itérateur est à la position 2. `hasNext()` renvoie `false`, la boucle s’arrête sans appeler `next()` et donc sans exception. Le code « marche », par hasard.'),

  outputQuestion('m09-e06', java`
PriorityQueue<Integer> urgency = new PriorityQueue<>(List.of(3, 1, 2));
System.out.println(urgency.poll() + " " + urgency.poll());`,
  ['3 1', '1 2', '1 3', '3 2'], 1,
  'Une `PriorityQueue` renvoie toujours le plus petit élément (selon l’ordre naturel ou le `Comparator`) avec `poll()`, quel que soit l’ordre d’insertion.'),

  outputQuestion('m09-e07', java`
record Task(String name, int priority) { }

List<Task> tasks = new ArrayList<>(List.of(new Task("deploy", 2), new Task("backup", 1), new Task("audit", 2)));
tasks.sort(Comparator.comparingInt(Task::priority).reversed().thenComparing(Task::name));
System.out.println(tasks.get(0).name());`,
  ['deploy', 'backup', 'audit', 'Erreur de compilation'], 2,
  '`reversed()` inverse le comparateur construit jusque-là : priorité décroissante. `thenComparing` départage ensuite par nom croissant. Parmi « deploy » et « audit » (priorité 2), « audit » vient en premier.'),

  conceptQuestion('m09-e08', 'Laquelle de ces lignes compile ?',
    ['`List<Object> items = new ArrayList<String>();`', '`List<? extends Number> amounts = new ArrayList<Integer>();`', '`List<int> quantities = new ArrayList<>();`', '`List<? extends Number> amounts = new ArrayList<>(); amounts.add(1);`'], 1,
    '`List<String>` n’est pas un sous-type de `List<Object>`. Le wildcard `? extends Number` accepte une `List<Integer>`, mais interdit d’y ajouter quoi que ce soit (sauf `null`). Les generics n’acceptent pas les types primitifs.'),

  trueFalse('m09-e09', 'Une `HashMap` accepte une clé `null`, alors qu’une `TreeMap` avec l’ordre naturel la refuse.', true,
    '`HashMap` traite la clé `null` à part (bucket 0). `TreeMap` doit comparer les clés avec `compareTo`, ce qui lève une `NullPointerException` pour `null`.'),
];
