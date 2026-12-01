import { p, code, output, analogy, pitfall, tip, note, list, table, h, java } from '../blocks.js';

/** Module 9 — Collections et generics. */
export default {
  id: 'm09',
  number: 9,
  title: 'Collections et generics',
  summary: 'List, Set, Map, Queue : choisir la bonne structure, comprendre le fonctionnement interne de HashMap, trier avec Comparator et écrire du code générique.',
  duration: '2 h',
  sections: [
    {
      id: 's1',
      title: 'Panorama du framework Collections',
      blocks: [
        output(`
Iterable
└── Collection
    ├── List      ordonnée, doublons autorisés, accès par index   ArrayList, LinkedList
    ├── Set       pas de doublon                                   HashSet, LinkedHashSet, TreeSet
    └── Queue     file d'attente                                   ArrayDeque, PriorityQueue
        └── Deque double extrémité (pile et file)                 ArrayDeque, LinkedList

Map (n'hérite PAS de Collection)  clé -> valeur                    HashMap, LinkedHashMap, TreeMap`, 'Hiérarchie simplifiée'),
        table(['Besoin', 'Structure', 'Exemple réel'], [
          ['Garder l’ordre d’insertion, accès par position', '`ArrayList`', 'lignes d’une facture'],
          ['Éliminer les doublons', '`HashSet`', 'adresses e-mail des abonnés'],
          ['Éliminer les doublons en gardant l’ordre', '`LinkedHashSet`', 'pages visitées dans une session'],
          ['Éléments toujours triés', '`TreeSet` / `TreeMap`', 'créneaux horaires disponibles'],
          ['Associer une clé à une valeur', '`HashMap`', 'stock par référence produit'],
          ['File FIFO ou pile LIFO', '`ArrayDeque`', 'tâches à traiter, historique « annuler »'],
          ['Traiter d’abord le plus prioritaire', '`PriorityQueue`', 'tickets de support par niveau d’urgence'],
        ]),
        tip('Déclarez vos variables avec l’**interface** et choisissez l’implémentation à droite : `List<Order> orders = new ArrayList<>();`. Le reste du code ne dépend pas de l’implémentation, qu’on peut changer en une ligne.'),
      ],
    },
    {
      id: 's2',
      title: 'Les listes',
      blocks: [
        table(['Opération', '`ArrayList` (tableau dynamique)', '`LinkedList` (liste doublement chaînée)'], [
          ['`get(i)`', 'O(1)', 'O(n)'],
          ['`add(e)` en fin', 'O(1) amorti', 'O(1)'],
          ['`add(0, e)` en tête', 'O(n) : décale tous les éléments', 'O(1)'],
          ['`remove(i)` au milieu', 'O(n)', 'O(n) pour trouver l’élément'],
          ['Mémoire', 'compacte', 'un nœud (et deux références) par élément'],
        ]),
        p('Une `ArrayList` stocke ses éléments dans un tableau. Quand il est plein, elle en alloue un plus grand (environ 1,5 fois la taille) et recopie tout : c’est pourquoi l’ajout en fin est « O(1) amorti ».'),
        tip('Dans la pratique, `ArrayList` est presque toujours plus rapide, grâce au cache du processeur. Pour une file ou une pile, préférez `ArrayDeque` à `LinkedList`. Réponse attendue en entretien : « ArrayList par défaut ».'),
        h('Supprimer pendant un parcours'),
        code(java`
List<Order> orders = new ArrayList<>(loadOrders());

// for (Order o : orders) {
//     if (o.isCancelled()) orders.remove(o);   // ConcurrentModificationException
// }

orders.removeIf(Order::isCancelled);          // la bonne façon (Java 8)

Iterator<Order> it = orders.iterator();       // ou avec un Iterator explicite
while (it.hasNext()) {
    if (it.next().isExpired()) {
        it.remove();                          // seule suppression autorisée pendant l'itération
    }
}`),
        p('Le `for-each` utilise un `Iterator` caché. Chaque collection compte ses modifications (`modCount`) : si elle change pendant le parcours par un autre moyen que l’itérateur, l’itérateur lève une `ConcurrentModificationException` (comportement « fail-fast »).'),
      ],
    },
    {
      id: 's3',
      title: 'Les ensembles (Set)',
      blocks: [
        table(['Implémentation', 'Ordre de parcours', '`add` / `contains`', 'S’appuie sur'], [
          ['`HashSet`', 'aucun ordre garanti', 'O(1) en moyenne', '`hashCode()` et `equals()`'],
          ['`LinkedHashSet`', 'ordre d’insertion', 'O(1) en moyenne', '`hashCode()` et `equals()`'],
          ['`TreeSet`', 'ordre trié', 'O(log n)', '`compareTo()` ou un `Comparator`'],
        ]),
        code(java`
Set<String> tags = new LinkedHashSet<>();
tags.add("java");
tags.add("spring");
boolean added = tags.add("java");     // false : déjà présent
System.out.println(tags);             // [java, spring]

TreeSet<LocalTime> slots = new TreeSet<>(List.of(LocalTime.of(14, 0), LocalTime.of(9, 30), LocalTime.of(11, 0)));
slots.first();                        // 09:30
slots.ceiling(LocalTime.of(10, 0));   // 11:00 : premier créneau à partir de 10 h`),
        pitfall('Un `TreeSet` considère deux éléments comme identiques si `compareTo()` renvoie 0, **sans regarder `equals()`**. Trier des utilisateurs par nom seulement dans un `TreeSet` fera disparaître les homonymes. Le `Comparator` doit être « cohérent avec equals », par exemple en ajoutant un critère de départage sur l’identifiant.'),
      ],
    },
    {
      id: 's4',
      title: 'Les Map et le fonctionnement de HashMap',
      blocks: [
        p('C’est **la** question d’entretien sur les collections : « Comment fonctionne une `HashMap` ? »'),
        list([
          'Une `HashMap` contient un **tableau de compartiments** (buckets). Sa taille est une puissance de 2 (16 par défaut).',
          'Pour `put(key, value)`, Java calcule `key.hashCode()`, le mélange (`h ^ (h >>> 16)`) puis en déduit l’index du bucket : `hash & (taille - 1)`.',
          'Si le bucket est vide, l’entrée y est placée. Sinon, c’est une **collision** : Java parcourt les entrées du bucket et utilise `equals()` pour trouver une clé identique (remplacement de la valeur) ou ajoute l’entrée.',
          'Depuis Java 8, un bucket qui dépasse **8 entrées** est transformé en **arbre rouge-noir** (si le tableau a au moins 64 buckets) : le pire cas passe de O(n) à O(log n).',
          'Quand le nombre d’entrées dépasse **taille × 0,75** (le facteur de charge), le tableau **double** et toutes les entrées sont redistribuées (rehash).',
        ]),
        output(`
index :  0      1      2      3    ...   15
       [   ]  [ • ]  [   ]  [ • ]       [   ]
                │             │
                ▼             ▼
          ("SKU-7", 12)  ("SKU-3", 4) ──► ("SKU-19", 0)    collision : même bucket`, 'Structure interne simplifiée'),
        analogy('Une `HashMap` est un **mur de casiers numérotés** dans une salle de sport. Le `hashCode()` indique le numéro du casier ; si plusieurs personnes partagent un casier (collision), on lit les étiquettes une à une avec `equals()`. Quand la salle est pleine aux trois quarts, on construit un mur deux fois plus grand et on redistribue toutes les affaires.'),
        h('Les méthodes à connaître'),
        code(java`
Map<String, Integer> stock = new HashMap<>();
stock.put("SKU-1", 10);
stock.getOrDefault("SKU-9", 0);                    // 0 au lieu de null
stock.putIfAbsent("SKU-1", 99);                    // ne remplace pas : vaut toujours 10
stock.merge("SKU-1", 5, Integer::sum);             // 15 : ajoute ou combine
stock.computeIfAbsent("SKU-2", sku -> fetchFromWarehouse(sku));

Map<String, List<Order>> byCustomer = new HashMap<>();
byCustomer.computeIfAbsent(order.customerId(), id -> new ArrayList<>()).add(order);

for (Map.Entry<String, Integer> entry : stock.entrySet()) {   // parcourir clés ET valeurs
    System.out.println(entry.getKey() + " -> " + entry.getValue());
}`),
        table(['Implémentation', 'Ordre', 'Clé `null`', 'Usage'], [
          ['`HashMap`', 'aucun', 'une seule autorisée', 'cas général'],
          ['`LinkedHashMap`', 'insertion (ou accès)', 'oui', 'cache LRU, réponses JSON ordonnées'],
          ['`TreeMap`', 'trié par clé', 'non (`NullPointerException`)', 'plages de valeurs, `floorKey`, `headMap`'],
          ['`ConcurrentHashMap`', 'aucun', 'non', 'accès concurrents (module 13)'],
        ]),
        pitfall('Ne modifiez jamais un objet utilisé comme **clé** d’une `HashMap` si cela change son `hashCode()` : il resterait dans l’ancien bucket et deviendrait introuvable. Les meilleures clés sont immuables : `String`, `Long`, enum, record.'),
      ],
    },
    {
      id: 's5',
      title: 'Files, piles et files de priorité',
      blocks: [
        table(['Action', 'Lève une exception si impossible', 'Renvoie une valeur spéciale'], [
          ['Ajouter', '`add(e)`', '`offer(e)` → `false`'],
          ['Retirer la tête', '`remove()`', '`poll()` → `null`'],
          ['Lire la tête', '`element()`', '`peek()` → `null`'],
        ]),
        code(java`
Deque<String> undoStack = new ArrayDeque<>();     // pile (LIFO) : remplace l'ancienne classe Stack
undoStack.push("ajout ligne 1");
undoStack.push("ajout ligne 2");
undoStack.pop();                                   // "ajout ligne 2"

Queue<Job> jobs = new ArrayDeque<>();             // file (FIFO)
jobs.offer(new Job("export-csv"));
Job next = jobs.poll();

record Ticket(String id, int priority) { }
PriorityQueue<Ticket> support = new PriorityQueue<>(Comparator.comparingInt(Ticket::priority));
support.offer(new Ticket("T-3", 3));
support.offer(new Ticket("T-1", 1));
support.poll();                                    // Ticket[id=T-1, priority=1] : le plus prioritaire`),
        pitfall('Parcourir une `PriorityQueue` avec un `for-each` ne donne **pas** les éléments dans l’ordre de priorité : seule la tête est garantie (c’est un tas binaire). Pour les obtenir dans l’ordre, appelez `poll()` en boucle.'),
        note('`ArrayDeque` refuse `null` et est plus rapide que `Stack` (synchronisée, héritée de `Vector`) et que `LinkedList`.'),
      ],
    },
    {
      id: 's6',
      title: 'Trier : Comparable et Comparator',
      blocks: [
        p('`Comparable<T>` définit l’ordre **naturel** d’une classe (une seule méthode `compareTo`). `Comparator<T>` définit un ordre **externe**, et on peut en avoir autant qu’on veut.'),
        code(java`
public record Invoice(String number, LocalDate dueDate, BigDecimal amount) implements Comparable<Invoice> {
    @Override
    public int compareTo(Invoice other) {
        return number.compareTo(other.number);    // ordre naturel : par numéro
    }
}

List<Invoice> invoices = new ArrayList<>(loadInvoices());
Collections.sort(invoices);                       // ordre naturel

invoices.sort(Comparator.comparing(Invoice::dueDate)          // par échéance
        .thenComparing(Invoice::amount, Comparator.reverseOrder())   // puis montant décroissant
        .thenComparing(Invoice::number));                     // puis numéro

invoices.sort(Comparator.comparing(Invoice::dueDate, Comparator.nullsLast(Comparator.naturalOrder())));`),
        list([
          '`compareTo` renvoie un nombre **négatif**, **zéro** ou **positif**, pas forcément -1 ou 1.',
          'Le contrat exige l’antisymétrie et la transitivité, comme `equals`.',
          '`List.sort` et `Collections.sort` sont **stables** : deux éléments égaux gardent leur ordre relatif.',
        ]),
        pitfall('N’écrivez jamais `return a.getAge() - b.getAge();` : la soustraction peut **déborder** pour de grandes valeurs (par exemple des horodatages) et inverser le résultat. Utilisez `Integer.compare(a, b)` ou `Comparator.comparingInt(...)`.'),
      ],
    },
    {
      id: 's7',
      title: 'Les generics',
      blocks: [
        p('Les **generics** (Java 5) permettent d’écrire une classe ou une méthode une seule fois pour plusieurs types, avec une vérification à la **compilation**.'),
        code(java`
// Une réponse d'API paginée, réutilisable pour n'importe quel type d'élément
public record Page<T>(List<T> items, int page, int totalPages) {
    public <R> Page<R> map(Function<T, R> mapper) {           // méthode générique
        return new Page<>(items.stream().map(mapper).toList(), page, totalPages);
    }
}

Page<Order> orders = repository.findPage(0);
Page<OrderDto> dtos = orders.map(OrderDto::from);

// Méthode générique avec une borne : T doit être comparable
public static <T extends Comparable<T>> T max(List<T> values) {
    T best = values.get(0);
    for (T v : values) if (v.compareTo(best) > 0) best = v;
    return best;
}`),
        h('L’effacement de type (type erasure)'),
        p('Les generics n’existent qu’à la compilation : le compilateur vérifie les types, puis les **efface**. À l’exécution, une `List<String>` et une `List<Integer>` sont toutes deux de simples `List`.'),
        list([
          'Impossible d’écrire `new T()` ou `new T[10]`.',
          'Impossible d’écrire `obj instanceof List<String>` (seulement `instanceof List<?>`).',
          'Deux méthodes `process(List<String>)` et `process(List<Integer>)` ont la même signature après effacement : erreur de compilation.',
          'Les types primitifs ne sont pas autorisés : `List<int>` n’existe pas, d’où les wrappers (module 8).',
        ]),
        h('Les wildcards et la règle PECS'),
        p('`List<String>` n’est **pas** un sous-type de `List<Object>`, même si `String` est un sous-type d’`Object`. Les wildcards assouplissent cette règle.'),
        code(java`
// ? extends : on LIT des Number (Producer Extends)
static double total(List<? extends Number> amounts) {
    double sum = 0;
    for (Number n : amounts) sum += n.doubleValue();
    return sum;
}
total(List.of(1, 2, 3));            // List<Integer> accepté
total(List.of(1.5, 2.5));           // List<Double> accepté

// ? super : on ÉCRIT des Integer (Consumer Super)
static void addDefaults(List<? super Integer> target) {
    target.add(0);
    target.add(1);
}
addDefaults(new ArrayList<Number>());   // accepté
addDefaults(new ArrayList<Object>());   // accepté`),
        analogy('Une liste `? extends Number` est un **distributeur** de nombres : vous pouvez en retirer des `Number`, mais vous ne savez pas quel type exact il accepte, donc vous ne pouvez rien y ajouter. Une liste `? super Integer` est une **boîte aux lettres** pour entiers : vous pouvez y déposer des `Integer`, mais ce que vous en ressortez n’est garanti que comme `Object`.'),
        pitfall('Évitez les **types bruts** (`List` sans paramètre) : ils désactivent la vérification et provoquent des `ClassCastException` loin de la vraie cause. Le compilateur les signale par un avertissement « unchecked ».'),
      ],
    },
    {
      id: 's8',
      title: 'Complexité et choix en entretien',
      blocks: [
        table(['Structure', 'Ajout', 'Recherche', 'Suppression', 'Ordonnée'], [
          ['`ArrayList`', 'O(1) amorti', 'O(n) par valeur, O(1) par index', 'O(n)', 'insertion'],
          ['`HashSet` / `HashMap`', 'O(1) moyen', 'O(1) moyen', 'O(1) moyen', 'non'],
          ['`LinkedHashMap`', 'O(1) moyen', 'O(1) moyen', 'O(1) moyen', 'insertion ou accès'],
          ['`TreeSet` / `TreeMap`', 'O(log n)', 'O(log n)', 'O(log n)', 'triée'],
          ['`ArrayDeque`', 'O(1) aux extrémités', 'O(n)', 'O(1) aux extrémités', 'insertion'],
          ['`PriorityQueue`', 'O(log n)', 'O(n)', 'O(log n) pour la tête', 'tête seulement'],
        ]),
        tip('Dans un exercice d’algorithmique, la `HashMap` est souvent la clé d’une solution en O(n) : compter des occurrences, retrouver un complément (« two sum »), regrouper des anagrammes. Pensez-y dès que la solution naïve a deux boucles imbriquées.'),
        code(java`
// Compter les codes d'erreur dans des logs : O(n)
Map<Integer, Integer> counts = new HashMap<>();
for (int status : statuses) {
    counts.merge(status, 1, Integer::sum);
}`),
      ],
    },
    {
      id: 's9',
      title: 'Parcourir et modifier une collection',
      blocks: [
        table(['Technique', 'Modification autorisée pendant le parcours', 'Usage'], [
          ['`for (T x : list)`', 'aucune (sinon `ConcurrentModificationException`)', 'lecture simple'],
          ['`for (int i = 0; i < list.size(); i++)`', 'oui, mais attention aux index après une suppression', 'besoin de l’index'],
          ['`Iterator` + `it.remove()`', 'suppression de l’élément courant', 'suppression conditionnelle complexe'],
          ['`ListIterator`', 'suppression, remplacement (`set`) et ajout (`add`), dans les deux sens', 'transformation en place d’une liste'],
          ['`list.removeIf(predicate)`', 'suppression', 'le plus lisible'],
          ['`list.replaceAll(operator)`', 'remplacement de chaque élément', 'normaliser des valeurs'],
          ['`map.entrySet().removeIf(...)`', 'suppression d’entrées', 'purger un cache'],
          ['`map.replaceAll((k, v) -> ...)`', 'remplacement des valeurs', 'appliquer une remise à tous les prix'],
        ]),
        code(java`
List<String> emails = new ArrayList<>(List.of(" Salma@Shop.MA", "omar@shop.ma ", "invalid"));
emails.replaceAll(e -> e.strip().toLowerCase(Locale.ROOT));
emails.removeIf(e -> !e.contains("@"));                     // [salma@shop.ma, omar@shop.ma]

ListIterator<OrderLine> it = lines.listIterator();
while (it.hasNext()) {
    OrderLine line = it.next();
    if (line.quantity() == 0) it.remove();                  // supprimer
    else if (line.isGift()) it.set(line.withPrice(BigDecimal.ZERO));   // remplacer
}

Map<String, BigDecimal> prices = new HashMap<>(catalog);
prices.replaceAll((sku, price) -> price.multiply(new BigDecimal("0.90")));    // -10 % partout
prices.entrySet().removeIf(entry -> entry.getValue().signum() == 0);`),
        h('Fail-fast ou faiblement cohérent ?'),
        table(['Famille', 'Comportement si la collection change pendant le parcours', 'Exemples'], [
          ['**Fail-fast**', 'lève une `ConcurrentModificationException` dès que possible', '`ArrayList`, `HashMap`, `HashSet`'],
          ['**Copie à l’écriture**', 'l’itérateur parcourt une photo de la collection au moment de sa création', '`CopyOnWriteArrayList`'],
          ['**Faiblement cohérent**', 'pas d’exception ; peut voir ou non les changements faits pendant le parcours', '`ConcurrentHashMap`, `ConcurrentLinkedQueue`'],
        ]),
        p('Le comportement fail-fast n’est **pas une garantie** : il sert à détecter des bugs, pas à rendre le code thread-safe (souvenez-vous de l’exercice où supprimer l’avant-dernier élément ne lève aucune exception).'),
      ],
    },
    {
      id: 's10',
      title: 'Les boîtes à outils Collections et Arrays',
      blocks: [
        table(['Méthode', 'Rôle'], [
          ['`Collections.sort(list)` / `list.sort(cmp)`', 'trier (tri fusion stable, O(n log n))'],
          ['`Collections.reverse(list)`, `shuffle(list)`', 'inverser, mélanger'],
          ['`Collections.max(coll)`, `min(coll, cmp)`', 'plus grand, plus petit'],
          ['`Collections.frequency(coll, x)`', 'nombre d’occurrences'],
          ['`Collections.nCopies(3, "-")`', 'liste immuable de n copies'],
          ['`Collections.emptyList()`, `emptyMap()`', 'collections vides immuables (à renvoyer au lieu de `null`)'],
          ['`Collections.swap(list, i, j)`', 'échanger deux éléments'],
          ['`Collections.disjoint(a, b)`', '`true` si aucun élément commun'],
          ['`Collections.binarySearch(sorted, x)`', 'recherche dichotomique dans une liste **triée**'],
        ]),
        table(['Méthode', 'Rôle'], [
          ['`Arrays.sort(tab)`', 'trier (dual-pivot quicksort pour les primitifs, tri stable pour les objets)'],
          ['`Arrays.binarySearch(tab, x)`', 'recherche dans un tableau trié ; résultat négatif si absent'],
          ['`Arrays.toString(tab)`', '`[1, 2, 3]` au lieu de `[I@1b6d3586`'],
          ['`Arrays.deepToString(matrix)`', 'affichage d’un tableau à plusieurs dimensions'],
          ['`Arrays.equals(a, b)`', 'compare le **contenu** (`a.equals(b)` compare les références !)'],
          ['`Arrays.fill(tab, 0)`', 'remplir'],
          ['`Arrays.copyOf(tab, n)`, `copyOfRange(tab, from, to)`', 'copier (et agrandir ou tronquer)'],
          ['`Arrays.asList(...)`', 'vue liste de taille fixe (module 6)'],
          ['`Arrays.stream(tab)`', 'Stream sur un tableau'],
        ]),
        code(java`
int[] responseTimes = {120, 45, 300, 87};
Arrays.sort(responseTimes);                        // [45, 87, 120, 300]
Arrays.binarySearch(responseTimes, 120);           // 2
Arrays.binarySearch(responseTimes, 100);           // -3 : -(point d'insertion) - 1
System.out.println(responseTimes);                 // [I@6d06d69c  : pas lisible
System.out.println(Arrays.toString(responseTimes));// [45, 87, 120, 300]

int[] a = {1, 2}, b = {1, 2};
a.equals(b);                                       // false : références différentes
Arrays.equals(a, b);                               // true

Set<String> morning = new HashSet<>(List.of("A", "B", "C"));
Set<String> evening = Set.of("B", "C", "D");
Set<String> both = new HashSet<>(morning);
both.retainAll(evening);                           // intersection : [B, C]
morning.addAll(evening);                           // union : [A, B, C, D]
morning.removeAll(Set.of("A"));                    // différence`),
        tip('Une recherche dichotomique (`binarySearch`) est en O(log n) au lieu de O(n), mais elle n’a de sens que sur des données **déjà triées** : sur un tableau non trié, le résultat est imprévisible.'),
      ],
    },
    {
      id: 's11',
      title: 'NavigableMap et NavigableSet',
      blocks: [
        p('`TreeMap` et `TreeSet` implémentent `NavigableMap` et `NavigableSet` : en plus de trier, ils savent répondre à des questions de **voisinage** en O(log n).'),
        table(['Méthode', 'Renvoie'], [
          ['`floorKey(k)`', 'la plus grande clé ≤ k'],
          ['`ceilingKey(k)`', 'la plus petite clé ≥ k'],
          ['`lowerKey(k)` / `higherKey(k)`', 'strictement inférieure / supérieure'],
          ['`firstKey()` / `lastKey()`', 'la plus petite / la plus grande'],
          ['`headMap(k)` / `tailMap(k)`', 'vue des clés < k / ≥ k'],
          ['`subMap(a, b)`', 'vue des clés dans [a, b['],
          ['`descendingMap()`', 'vue dans l’ordre inverse'],
          ['`pollFirstEntry()`', 'retire et renvoie la plus petite entrée'],
        ]),
        code(java`
// Barème de frais de livraison par tranche de poids (en grammes)
NavigableMap<Integer, BigDecimal> shippingRates = new TreeMap<>(Map.of(
        0, new BigDecimal("4.90"),
        2_000, new BigDecimal("7.90"),
        10_000, new BigDecimal("14.90"),
        30_000, new BigDecimal("39.00")));

shippingRates.floorEntry(1_500).getValue();     // 4.90  : tranche 0 - 2 kg
shippingRates.floorEntry(2_000).getValue();     // 7.90  : tranche 2 - 10 kg
shippingRates.floorEntry(25_000).getValue();    // 14.90 : tranche 10 - 30 kg

// Créneaux de rendez-vous libres après 14 h
NavigableSet<LocalTime> freeSlots = new TreeSet<>(List.of(
        LocalTime.of(9, 0), LocalTime.of(11, 30), LocalTime.of(14, 0), LocalTime.of(16, 30)));
freeSlots.tailSet(LocalTime.of(14, 0), true);   // [14:00, 16:30]
freeSlots.higher(LocalTime.of(14, 0));          // 16:30`),
        analogy('Une `TreeMap` est une **grille tarifaire** : pour un poids de 1,5 kg, on cherche la ligne juste en dessous (« à partir de 0 kg »). `floorEntry` fait exactement cela, sans parcourir toute la grille.'),
      ],
    },
  ],
  keyPoints: [
    'Déclarez avec l’interface (`List`, `Map`), choisissez l’implémentation à droite.',
    '`ArrayList` par défaut ; `ArrayDeque` pour les piles et files ; évitez `LinkedList` et `Stack`.',
    'Supprimer pendant un `for-each` : `ConcurrentModificationException` ; utilisez `removeIf` ou `Iterator.remove`.',
    '`HashSet`/`HashMap` reposent sur `hashCode` et `equals` ; `TreeSet`/`TreeMap` sur `compareTo`.',
    'HashMap : buckets, index `hash & (n-1)`, collisions, arbre au-delà de 8, redimensionnement à 75 %.',
    'Méthodes utiles : `getOrDefault`, `putIfAbsent`, `merge`, `computeIfAbsent`, `entrySet`.',
    '`Comparator.comparing().thenComparing()` ; jamais de soustraction dans `compareTo`.',
    'Generics : vérifiés à la compilation puis effacés ; PECS : `? extends` pour lire, `? super` pour écrire.',
    '`removeIf`, `replaceAll`, `ListIterator` pour modifier en parcourant ; fail-fast n’est pas une garantie de thread-safety.',
    '`Arrays.toString`, `Arrays.equals`, `binarySearch` (sur données triées) ; `retainAll`, `addAll`, `removeAll` pour les opérations d’ensembles.',
    '`TreeMap.floorEntry`, `ceilingKey`, `headMap`, `tailMap` : recherches par voisinage en O(log n).',
  ],
  sources: [
    { label: 'Oracle — Collections (tutoriel officiel)', url: 'https://docs.oracle.com/javase/tutorial/collections/index.html' },
    { label: 'Java SE 21 API — java.util.HashMap', url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html' },
    { label: 'Java SE 21 API — java.util.Comparator', url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Comparator.html' },
    { label: 'Oracle — Generics (tutoriel officiel)', url: 'https://docs.oracle.com/javase/tutorial/java/generics/index.html' },
    { label: 'JEP 180 — Handle Frequent HashMap Collisions with Balanced Trees', url: 'https://openjdk.org/jeps/180' },
    { label: 'Joshua Bloch — Effective Java, 3e édition, item 31 (PECS)', url: 'https://www.oreilly.com/library/view/effective-java-3rd/9780134686097/' },
  ],
};
