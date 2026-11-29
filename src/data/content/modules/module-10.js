import { p, code, output, analogy, pitfall, tip, note, list, table, h, java } from '../blocks.js';

/** Module 10 — Lambdas et Streams. */
export default {
  id: 'm10',
  number: 10,
  title: 'Lambdas et Streams',
  summary: 'Interfaces fonctionnelles, lambdas, références de méthode, pipelines de Streams, collecteurs et Optional : le style fonctionnel attendu dans tout projet Java moderne.',
  duration: '2 h',
  sections: [
    {
      id: 's1',
      title: 'Interfaces fonctionnelles et lambdas',
      blocks: [
        p('Une **interface fonctionnelle** possède **une seule méthode abstraite**. Une **lambda** est une façon concise d’en fournir l’implémentation, sans écrire de classe.'),
        code(java`
@FunctionalInterface                        // facultatif : le compilateur vérifie qu'il n'y a qu'une méthode abstraite
public interface DiscountRule {
    BigDecimal apply(BigDecimal amount);
}

// Classe anonyme (avant Java 8)
DiscountRule blackFriday = new DiscountRule() {
    @Override
    public BigDecimal apply(BigDecimal amount) {
        return amount.multiply(new BigDecimal("0.70"));
    }
};

// Lambda : même comportement
DiscountRule blackFridayLambda = amount -> amount.multiply(new BigDecimal("0.70"));`),
        table(['Forme', 'Exemple'], [
          ['Sans paramètre', '`() -> UUID.randomUUID().toString()`'],
          ['Un paramètre', '`order -> order.isPaid()`'],
          ['Plusieurs paramètres', '`(a, b) -> a.add(b)`'],
          ['Types explicites', '`(Order o) -> o.total()`'],
          ['Bloc de plusieurs instructions', '`order -> { log(order); return order.total(); }`'],
        ]),
        analogy('Une interface fonctionnelle est une **prise électrique** d’un format donné. Une lambda est un appareil branché dessus : peu importe sa marque, tant qu’il a la bonne fiche (les bons paramètres et le bon type de retour).'),
        list([
          'Une lambda ne peut utiliser que des variables locales **effectively final** (module 4).',
          'Dans une lambda, `this` désigne l’objet englobant ; dans une classe anonyme, il désigne l’instance anonyme.',
          'Les méthodes `default` et `static` ne comptent pas : `Comparator` a des dizaines de méthodes, mais une seule abstraite (`compare`).',
        ]),
      ],
    },
    {
      id: 's2',
      title: 'Le package java.util.function',
      blocks: [
        table(['Interface', 'Méthode', 'Rôle', 'Exemple réel'], [
          ['`Predicate<T>`', '`boolean test(T)`', 'tester une condition', '`order -> order.total().compareTo(MIN) >= 0`'],
          ['`Function<T, R>`', '`R apply(T)`', 'transformer', '`Order::toDto`'],
          ['`Consumer<T>`', '`void accept(T)`', 'consommer, effet de bord', '`email -> mailer.send(email)`'],
          ['`Supplier<T>`', '`T get()`', 'fournir une valeur', '`() -> LocalDate.now()`'],
          ['`UnaryOperator<T>`', '`T apply(T)`', 'transformer en même type', '`String::strip`'],
          ['`BinaryOperator<T>`', '`T apply(T, T)`', 'combiner deux valeurs', '`BigDecimal::add`'],
          ['`BiFunction<T, U, R>`', '`R apply(T, U)`', 'transformer deux entrées', '`(price, qty) -> price.multiply(qty)`'],
        ]),
        p('Il existe des versions spécialisées pour les primitifs, qui évitent l’autoboxing : `IntPredicate`, `ToIntFunction<T>`, `LongSupplier`…'),
        h('Composer des fonctions'),
        code(java`
Predicate<User> isActive = User::isActive;
Predicate<User> isAdmin = user -> user.roles().contains("ADMIN");
Predicate<User> canDeploy = isActive.and(isAdmin);              // and, or, negate
Predicate<User> isGuest = Predicate.not(User::isRegistered);    // Java 11

Function<String, String> normalize = String::strip;
Function<String, String> pipeline = normalize.andThen(String::toLowerCase);  // strip puis toLowerCase
pipeline.apply("  Salma@Shop.MA ");                             // "salma@shop.ma"`),
        tip('Ces interfaces permettent d’injecter un comportement : une méthode `List<User> filter(List<User> users, Predicate<User> rule)` sert pour toutes les règles, présentes et futures. C’est le pattern Strategy sans classe supplémentaire.'),
      ],
    },
    {
      id: 's3',
      title: 'Les références de méthode',
      blocks: [
        p('Une **référence de méthode** (`Classe::methode`) est un raccourci pour une lambda qui ne fait qu’appeler une méthode existante.'),
        table(['Sorte', 'Syntaxe', 'Lambda équivalente'], [
          ['Méthode statique', '`Integer::parseInt`', '`s -> Integer.parseInt(s)`'],
          ['Méthode d’un objet précis', '`mailer::send`', '`email -> mailer.send(email)`'],
          ['Méthode d’instance du paramètre', '`Order::total`', '`order -> order.total()`'],
          ['Constructeur', '`ArrayList::new`', '`() -> new ArrayList<>()`'],
        ]),
        code(java`
List<String> rawIds = List.of(" 42", "7 ", " 13 ");
List<Integer> ids = rawIds.stream()
        .map(String::strip)        // méthode d'instance du paramètre
        .map(Integer::parseInt)    // méthode statique
        .toList();

orders.forEach(auditLog::record);  // méthode d'un objet précis
Supplier<List<Order>> factory = ArrayList::new;   // constructeur`),
        pitfall('`String::compareTo` utilisé comme `Comparator<String>` prend **deux** paramètres : le premier devient l’objet sur lequel la méthode est appelée (`(a, b) -> a.compareTo(b)`). C’est la troisième sorte du tableau, avec deux arguments.'),
      ],
    },
    {
      id: 's4',
      title: 'Le fonctionnement d’un Stream',
      blocks: [
        p('Un **Stream** décrit une suite de traitements sur des données : une **source**, des opérations **intermédiaires** (qui renvoient un Stream) et une opération **terminale** (qui produit le résultat).'),
        code(java`
List<String> vipEmails = customers.stream()          // source
        .filter(Customer::isVip)                      // intermédiaire
        .map(Customer::email)                         // intermédiaire
        .map(String::toLowerCase)                     // intermédiaire
        .sorted()                                     // intermédiaire
        .toList();                                    // terminale : déclenche tout le calcul`),
        analogy('Un Stream est une **chaîne de montage** : les postes (filtrer, transformer, trier) sont installés à l’avance, mais rien ne bouge tant que quelqu’un n’appuie pas sur le bouton de démarrage, c’est-à-dire l’opération terminale. Et chaque pièce passe par tous les postes avant la suivante.'),
        h('Paresseux et traité élément par élément'),
        code(java`
Stream.of("CMD-1", "CMD-2", "CMD-3", "CMD-4")
        .filter(id -> { System.out.println("filter " + id); return !id.endsWith("2"); })
        .map(id -> { System.out.println("map " + id); return id.toLowerCase(); })
        .findFirst();`),
        output(`
filter CMD-1
map CMD-1`, 'Sortie'),
        p('Sans opération terminale, rien ne s’affiche. Et `findFirst()` est **court-circuitante** : dès qu’un élément traverse tout le pipeline, le calcul s’arrête. Les éléments suivants ne sont jamais traités.'),
        list([
          'Un Stream ne **stocke** rien et ne **modifie** pas sa source.',
          'Un Stream ne s’utilise **qu’une fois** : une deuxième opération terminale lève une `IllegalStateException`.',
          'Sources : `collection.stream()`, `Stream.of(...)`, `Arrays.stream(tableau)`, `IntStream.range(0, 10)`, `Files.lines(path)`, `Stream.iterate(...)`.',
        ]),
      ],
    },
    {
      id: 's5',
      title: 'Les opérations essentielles',
      blocks: [
        table(['Intermédiaires', 'Rôle'], [
          ['`filter(predicate)`', 'garder les éléments qui vérifient la condition'],
          ['`map(function)`', 'transformer chaque élément'],
          ['`flatMap(function)`', 'transformer chaque élément en Stream, puis tout aplatir'],
          ['`distinct()`', 'supprimer les doublons (selon `equals`)'],
          ['`sorted()` / `sorted(comparator)`', 'trier'],
          ['`limit(n)` / `skip(n)`', 'garder les n premiers / sauter les n premiers'],
          ['`peek(action)`', 'observer sans modifier (débogage)'],
        ]),
        table(['Terminales', 'Résultat'], [
          ['`toList()`, `collect(...)`', 'une collection'],
          ['`forEach(action)`', 'rien (effet de bord)'],
          ['`count()`', '`long`'],
          ['`reduce(identity, op)`', 'une valeur combinée'],
          ['`min(cmp)`, `max(cmp)`, `findFirst()`', '`Optional<T>`'],
          ['`anyMatch`, `allMatch`, `noneMatch`', '`boolean`, avec court-circuit'],
        ]),
        code(java`
// Toutes les références produits commandées, sans doublon
List<String> skus = orders.stream()
        .flatMap(order -> order.lines().stream())   // Stream<Order> -> Stream<OrderLine>
        .map(OrderLine::sku)
        .distinct()
        .sorted()
        .toList();

// Chiffre d'affaires total
BigDecimal revenue = orders.stream()
        .map(Order::total)
        .reduce(BigDecimal.ZERO, BigDecimal::add);

// Les 3 plus grosses commandes du mois
List<Order> top3 = orders.stream()
        .filter(o -> o.createdAt().getMonth() == Month.NOVEMBER)
        .sorted(Comparator.comparing(Order::total).reversed())
        .limit(3)
        .toList();

boolean anyUnpaid = orders.stream().anyMatch(o -> !o.isPaid());

// Streams primitifs : pas d'autoboxing, et des méthodes dédiées
int totalItems = orders.stream().mapToInt(Order::itemCount).sum();
OptionalDouble avg = orders.stream().mapToInt(Order::itemCount).average();`),
        pitfall('`map` produit **un** résultat par élément ; `flatMap` en produit **zéro, un ou plusieurs** et aplatit le tout. `orders.stream().map(o -> o.lines())` donne un `Stream<List<OrderLine>>`, pas un `Stream<OrderLine>`.'),
      ],
    },
    {
      id: 's6',
      title: 'Les collecteurs',
      blocks: [
        code(java`
// Chiffre d'affaires par client
Map<String, BigDecimal> revenueByCustomer = orders.stream()
        .collect(Collectors.groupingBy(
                Order::customerId,
                Collectors.reducing(BigDecimal.ZERO, Order::total, BigDecimal::add)));

// Nombre de commandes par statut, dans l'ordre de l'enum
Map<OrderStatus, Long> countByStatus = orders.stream()
        .collect(Collectors.groupingBy(Order::status, () -> new EnumMap<>(OrderStatus.class), Collectors.counting()));

// Commandes payées / non payées
Map<Boolean, List<Order>> paidOrNot = orders.stream()
        .collect(Collectors.partitioningBy(Order::isPaid));

// Index par identifiant
Map<String, Order> byId = orders.stream()
        .collect(Collectors.toMap(Order::id, Function.identity()));

// Liste lisible pour un e-mail
String summary = orders.stream()
        .map(Order::id)
        .collect(Collectors.joining(", ", "Commandes : ", "."));`),
        table(['Collecteur', 'Résultat'], [
          ['`groupingBy(f)`', '`Map<K, List<T>>`'],
          ['`groupingBy(f, counting())`', '`Map<K, Long>`'],
          ['`groupingBy(f, mapping(g, toSet()))`', '`Map<K, Set<R>>`'],
          ['`partitioningBy(predicate)`', '`Map<Boolean, List<T>>` (deux clés, toujours présentes)'],
          ['`toMap(k, v)` / `toMap(k, v, merge)`', '`Map<K, V>`'],
          ['`joining(sep)`', '`String`'],
          ['`summingLong`, `averagingDouble`, `summarizingInt`', 'statistiques'],
        ]),
        pitfall('`Collectors.toMap(k, v)` lève une `IllegalStateException` (« Duplicate key ») si deux éléments ont la même clé. Si c’est possible, passez une fonction de fusion : `toMap(Order::customerId, Order::total, BigDecimal::add)`.'),
      ],
    },
    {
      id: 's7',
      title: 'Optional',
      blocks: [
        p('`Optional<T>` (Java 8) est un **conteneur** qui contient une valeur ou rien. Il sert de **type de retour** pour signaler clairement qu’un résultat peut être absent.'),
        code(java`
public Optional<Customer> findByEmail(String email) {
    return Optional.ofNullable(customersByEmail.get(email));
}

String name = repository.findByEmail("salma@shop.ma")
        .filter(Customer::isActive)
        .map(Customer::displayName)
        .orElse("Invité");

Customer customer = repository.findByEmail(email)
        .orElseThrow(() -> new CustomerNotFoundException(email));

repository.findByEmail(email).ifPresentOrElse(
        c -> mailer.sendWelcome(c),
        () -> log.warn("Client introuvable : {}", email));`),
        table(['Méthode', 'Comportement'], [
          ['`Optional.of(x)`', 'lève une `NullPointerException` si `x` est `null`'],
          ['`Optional.ofNullable(x)`', 'vide si `x` est `null`'],
          ['`orElse(valeur)`', 'valeur **toujours évaluée**, même si l’Optional est plein'],
          ['`orElseGet(supplier)`', 'supplier appelé **seulement** si l’Optional est vide'],
          ['`orElseThrow()`', 'lève `NoSuchElementException` si vide (Java 10)'],
          ['`map` / `flatMap` / `filter`', 'transformer sans tester la présence'],
        ]),
        pitfall('`findById(id).orElse(createDefaultCustomer())` appelle `createDefaultCustomer()` **à chaque fois**, même quand le client existe. Si cette méthode écrit en base, vous créez des clients fantômes. Utilisez `orElseGet(() -> createDefaultCustomer())`.'),
        list([
          'N’utilisez pas `Optional` pour un **champ** ni un **paramètre** de méthode : c’est un type de retour.',
          'Évitez `optional.get()` sans vérification : c’est une `NullPointerException` déguisée.',
          'Ne renvoyez jamais `null` à la place d’un `Optional`.',
          'Pour une collection, renvoyez une collection vide plutôt qu’un `Optional<List<T>>`.',
        ]),
      ],
    },
    {
      id: 's8',
      title: 'Bonnes pratiques et pièges',
      blocks: [
        list([
          '**Pas d’effet de bord** dans `map` ou `filter` : ces fonctions doivent seulement calculer. Les actions vont dans `forEach` ou après la collecte.',
          '**Ne modifiez jamais la source** pendant le Stream.',
          '**Lisibilité d’abord** : une boucle `for` simple est parfois plus claire qu’un Stream de dix étapes.',
          '**Streams primitifs** (`mapToInt`, `IntStream.sum()`) pour les calculs numériques.',
          '**`parallelStream()` avec prudence** : utile pour de gros calculs CPU sans état partagé, contre-productif pour de petites listes ou des appels réseau.',
        ]),
        code(java`
// Mauvais : effet de bord dans un Stream, non thread-safe et difficile à lire
List<String> emails = new ArrayList<>();
customers.stream().filter(Customer::isVip).forEach(c -> emails.add(c.email()));

// Bon : le Stream produit directement le résultat
List<String> vipEmails = customers.stream().filter(Customer::isVip).map(Customer::email).toList();`),
        tip('Les recruteurs demandent souvent d’écrire en direct : « grouper des employés par département », « trouver le deuxième salaire le plus élevé », « compter les mots d’un texte ». Entraînez-vous avec `groupingBy`, `sorted().skip(1).findFirst()` et `merge`.'),
        code(java`
// Deuxième salaire le plus élevé (distinct)
Optional<Integer> second = employees.stream()
        .map(Employee::salary)
        .distinct()
        .sorted(Comparator.reverseOrder())
        .skip(1)
        .findFirst();`),
      ],
    },
  ],
  keyPoints: [
    'Interface fonctionnelle = une seule méthode abstraite ; une lambda en fournit l’implémentation.',
    '`Predicate`, `Function`, `Consumer`, `Supplier`, `UnaryOperator`, `BinaryOperator` ; composition avec `and`, `andThen`.',
    'Quatre sortes de références de méthode : statique, objet précis, instance du paramètre, constructeur.',
    'Un Stream : source, opérations intermédiaires paresseuses, une opération terminale ; utilisable une seule fois.',
    '`map` : un pour un ; `flatMap` : un pour plusieurs, aplati.',
    '`groupingBy`, `partitioningBy`, `toMap` (attention aux doublons), `joining`.',
    '`Optional` comme type de retour ; `orElse` toujours évalué, `orElseGet` seulement si vide.',
    'Pas d’effet de bord dans `map`/`filter` ; prudence avec `parallelStream()`.',
  ],
  sources: [
    { label: 'Oracle — Lambda Expressions (tutoriel officiel)', url: 'https://docs.oracle.com/javase/tutorial/java/javaOO/lambdaexpressions.html' },
    { label: 'Java SE 21 API — package java.util.function', url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/function/package-summary.html' },
    { label: 'Java SE 21 API — package java.util.stream', url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/package-summary.html' },
    { label: 'Java SE 21 API — java.util.stream.Collectors', url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Collectors.html' },
    { label: 'Java SE 21 API — java.util.Optional', url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Optional.html' },
    { label: 'dev.java — The Stream API', url: 'https://dev.java/learn/api/streams/' },
  ],
};
