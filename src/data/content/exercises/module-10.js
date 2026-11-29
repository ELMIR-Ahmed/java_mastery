import { outputQuestion, conceptQuestion, trueFalse } from './factory.js';
import { java } from '../blocks.js';

/** Exercices du module 10 — Lambdas et Streams. */
export default [
  outputQuestion('m10-e01', java`
Stream<String> ids = Stream.of("CMD-1", "CMD-2").peek(id -> System.out.print(id + " "));
System.out.println("fin");`,
  ['CMD-1 CMD-2 fin', 'fin', 'fin CMD-1 CMD-2', 'Rien'], 1,
  'Les opérations intermédiaires comme `peek` sont **paresseuses** : sans opération terminale, le pipeline n’est jamais exécuté.'),

  outputQuestion('m10-e02', java`
List<Integer> amounts = List.of(5, 12, 30, 8);
Optional<Integer> first = amounts.stream()
        .filter(a -> { System.out.print(a + " "); return a > 10; })
        .findFirst();
System.out.println("-> " + first.get());`,
  ['5 12 30 8 -> 12', '5 12 -> 12', '12 -> 12', '5 12 30 -> 12'], 1,
  '`findFirst()` est court-circuitante : les éléments passent un par un dans le pipeline, et le traitement s’arrête dès qu’un élément satisfait le filtre. 30 et 8 ne sont jamais testés.'),

  outputQuestion('m10-e03', java`
Stream<String> ids = Stream.of("CMD-1", "CMD-2");
System.out.println(ids.count());
System.out.println(ids.count());`,
  ['2 puis 2', '2 puis 0', '2, puis une IllegalStateException est levée', 'Erreur de compilation'], 2,
  'Un Stream ne peut être consommé qu’une seule fois. La deuxième opération terminale lève une `IllegalStateException` : « stream has already been operated upon or closed ».'),

  outputQuestion('m10-e04', java`
List<String> statuses = List.of("PAID", "SHIPPED", "PAID", "CANCELLED", "PAID");
Map<String, Long> counts = statuses.stream()
        .collect(Collectors.groupingBy(s -> s, TreeMap::new, Collectors.counting()));
System.out.println(counts);`,
  ['{PAID=3, SHIPPED=1, CANCELLED=1}', '{CANCELLED=1, PAID=3, SHIPPED=1}', '[CANCELLED, PAID, SHIPPED]', '{CANCELLED=1, PAID=1, SHIPPED=1}'], 1,
  '`groupingBy` avec `counting()` compte les éléments par clé. La fabrique `TreeMap::new` produit une map triée par clé.'),

  outputQuestion('m10-e05', java`
record Order(String customer, int total) { }

Map<String, Integer> byCustomer = Stream.of(new Order("C1", 10), new Order("C1", 5))
        .collect(Collectors.toMap(Order::customer, Order::total));
System.out.println(byCustomer);`,
  ['{C1=15}', '{C1=5}', 'Une IllegalStateException est levée', '{C1=10}'], 2,
  '`toMap` sans fonction de fusion lève une `IllegalStateException` (« Duplicate key ») quand deux éléments ont la même clé. Il faut écrire `toMap(Order::customer, Order::total, Integer::sum)`.'),

  outputQuestion('m10-e06', java`
static String fallback() {
    System.out.print("fallback ");
    return "Invité";
}

String name = Optional.of("Salma").orElse(fallback());
System.out.println(name);`,
  ['Salma', 'fallback Salma', 'fallback Invité', 'Invité'], 1,
  'L’argument de `orElse` est évalué **avant** l’appel, même si l’Optional contient une valeur. `orElseGet(() -> fallback())` n’appellerait la méthode que si l’Optional était vide.'),

  outputQuestion('m10-e07', java`
List<List<String>> orderLines = List.of(List.of("SKU-1", "SKU-2"), List.of("SKU-2", "SKU-3"));
System.out.println(orderLines.stream().flatMap(List::stream).distinct().count());`,
  ['2', '3', '4', 'Erreur de compilation'], 1,
  '`flatMap` aplatit les deux listes en un seul Stream de quatre références, puis `distinct()` supprime le doublon « SKU-2 ». Il en reste 3.'),

  outputQuestion('m10-e08', java`
List<Integer> salaries = List.of(9000, 12000, 15000, 12000);
System.out.println(salaries.stream()
        .distinct()
        .sorted(Comparator.reverseOrder())
        .skip(1)
        .findFirst()
        .orElse(-1));`,
  ['15000', '12000', '9000', '-1'], 1,
  'Question d’entretien classique : le deuxième salaire le plus élevé. Après `distinct()` et un tri décroissant, on obtient 15000, 12000, 9000 ; `skip(1)` saute le premier.'),

  conceptQuestion('m10-e09', 'Quelle lambda est équivalente à la référence de méthode `String::compareTo` utilisée comme `Comparator<String>` ?',
    ['`s -> s.compareTo()`', '`(a, b) -> a.compareTo(b)`', '`(a, b) -> String.compareTo(a, b)`', '`() -> compareTo()`'], 1,
    'Pour une méthode d’instance référencée par le nom de sa classe, le premier paramètre de la lambda devient l’objet sur lequel la méthode est appelée, et les suivants deviennent ses arguments.'),

  trueFalse('m10-e10', '`Optional` est conçu pour être utilisé comme type de champ dans les entités et les DTO.', false,
    '`Optional` est prévu comme **type de retour** de méthode, pour signaler qu’un résultat peut être absent. Il n’est pas sérialisable et alourdit les champs et les paramètres.'),
];
