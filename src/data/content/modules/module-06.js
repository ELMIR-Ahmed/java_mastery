import { p, code, output, analogy, pitfall, tip, note, list, table, h, java } from '../blocks.js';

/** Module 6 — Copies et immuabilité. */
export default {
  id: 'm06',
  number: 6,
  title: 'Copies et immuabilité',
  summary: 'Objets mutables et immuables, copie superficielle ou profonde, vue ou copie d’une collection, et comment écrire une classe vraiment immuable.',
  duration: '1 h 15',
  sections: [
    {
      id: 's1',
      title: 'Mutable ou immuable',
      blocks: [
        p('Un objet est **immuable** si son état ne peut plus changer après sa construction. Un objet **mutable** peut être modifié par ses méthodes (setters, `add()`, `append()`…).'),
        table(['Immuables dans le JDK', 'Mutables dans le JDK'], [
          ['`String`, `Integer`, `Long`, `BigDecimal`', '`StringBuilder`, `ArrayList`, `HashMap`'],
          ['`LocalDate`, `Instant`, `Duration`', '`java.util.Date`, `Calendar`'],
          ['`List.of(...)`, `Map.of(...)`, les `record` (en surface)', 'les tableaux, la plupart des entités JPA'],
        ]),
        analogy('Un objet immuable est comme un **contrat signé** : pour changer une clause, on rédige un avenant, c’est-à-dire un nouveau document. Un objet mutable est un **brouillon** partagé : quiconque a le lien peut le modifier, y compris pendant que vous le lisez.'),
        h('Pourquoi rechercher l’immuabilité'),
        list([
          '**Prévisibilité** : un objet reçu en paramètre ne changera pas dans votre dos.',
          '**Thread-safety gratuite** : plusieurs threads peuvent lire un objet immuable sans verrou.',
          '**Clés de Map et éléments de Set sûrs** : leur `hashCode()` ne change jamais.',
          '**Partage sans risque** : inutile de copier un objet que personne ne peut modifier.',
        ]),
        p('Le revers : chaque « modification » crée un nouvel objet. C’est rarement un problème (le ramasse-miettes gère très bien les objets de courte durée), mais pour construire un résultat étape par étape, on garde des objets mutables locaux comme `StringBuilder` ou un Builder.'),
      ],
    },
    {
      id: 's2',
      title: 'La copie superficielle (shallow copy)',
      blocks: [
        p('Une copie **superficielle** crée un nouveau conteneur, mais **les objets à l’intérieur restent partagés** : seules les références sont copiées.'),
        code(java`
List<Employee> team = new ArrayList<>(List.of(new Employee("Salma", 12_000)));
List<Employee> copy = new ArrayList<>(team);      // nouvelle liste, MÊMES employés

copy.add(new Employee("Omar", 11_000));            // n'affecte pas team : listes différentes
copy.get(0).setSalary(15_000);                     // affecte team : employé partagé !

System.out.println(team.size());                   // 1
System.out.println(team.get(0).getSalary());       // 15000`),
        output(`
team ──► [ ref ] ─────────┐
                          ▼
                    Employee("Salma")
                          ▲
copy ──► [ ref , ref ]────┘   └──► Employee("Omar")`, 'Ce qui se passe en mémoire'),
        analogy('Photocopier le carnet d’adresses d’une équipe : vous avez deux carnets distincts, mais ils mènent aux **mêmes maisons**. Si quelqu’un repeint une maison, les deux carnets mènent à la maison repeinte.'),
        h('Toutes ces opérations sont superficielles'),
        list([
          '`new ArrayList<>(list)`, `new HashMap<>(map)`, `List.copyOf(list)`',
          '`Arrays.copyOf(array, n)` et `array.clone()` pour un tableau d’objets',
          '`Object.clone()` par défaut',
        ]),
        pitfall('« J’ai copié la liste, pourquoi l’original change-t-il ? » C’est la question type. Réponse : la copie est superficielle ; les éléments sont mutables et partagés. Il faut soit copier aussi chaque élément (copie profonde), soit rendre les éléments immuables.'),
      ],
    },
    {
      id: 's3',
      title: 'La copie profonde (deep copy)',
      blocks: [
        p('Une copie **profonde** copie le conteneur **et** chaque objet mutable qu’il contient, récursivement. Les deux structures deviennent totalement indépendantes.'),
        code(java`
public class Employee {
    private final String name;
    private int salary;

    public Employee(String name, int salary) { this.name = name; this.salary = salary; }

    // Constructeur de copie : la façon recommandée de copier un objet
    public Employee(Employee other) {
        this(other.name, other.salary);
    }
    // getters et setters…
}

List<Employee> deepCopy = new ArrayList<>();
for (Employee e : team) {
    deepCopy.add(new Employee(e));       // nouvel objet pour chaque élément
}
deepCopy.get(0).setSalary(20_000);       // team n'est pas affectée`),
        p('Avec les Streams (module 10), la même copie s’écrit : `team.stream().map(Employee::new).toList()`.'),
        h('Pourquoi éviter clone()'),
        list([
          '`Cloneable` est une interface **sans méthode** : elle change seulement le comportement de `Object.clone()`.',
          '`clone()` est `protected` dans `Object` et lève une exception vérifiée `CloneNotSupportedException`.',
          'Le clonage par défaut est **superficiel** : chaque champ mutable doit être recloné à la main.',
          'Il contourne les constructeurs : impossible d’initialiser correctement des champs `final`.',
        ]),
        tip('« Effective Java » (item 13) recommande de préférer un **constructeur de copie** ou une **méthode fabrique de copie** (`Employee.copyOf(other)`) à `clone()`. Exception : `array.clone()` est la façon idiomatique de copier un tableau de primitifs.'),
        pitfall('Une copie profonde n’est utile que pour les objets **mutables**. Les `String`, `Integer` ou `LocalDate` peuvent être partagés sans risque : les copier ne sert à rien.'),
      ],
    },
    {
      id: 's4',
      title: 'Vue ou copie d’une collection',
      blocks: [
        p('Les méthodes qui renvoient une collection « non modifiable » ne se comportent pas toutes pareil. La différence entre une **vue** et une **copie** est une question classique.'),
        table(['Méthode', 'Vue ou copie', 'Modifiable', 'Accepte `null`'], [
          ['`Collections.unmodifiableList(list)`', '**vue** : reflète les changements de `list`', 'non', 'oui'],
          ['`List.copyOf(list)` (Java 10)', '**copie** figée au moment de l’appel', 'non', 'non'],
          ['`List.of(a, b)` (Java 9)', 'nouvelle liste', 'non', 'non'],
          ['`Arrays.asList(array)`', '**vue** du tableau', '`set()` oui, `add()`/`remove()` non', 'oui'],
          ['`stream.toList()` (Java 16)', 'nouvelle liste', 'non', 'oui'],
          ['`stream.collect(Collectors.toList())`', 'nouvelle liste', 'aucune garantie (en pratique, une `ArrayList`)', 'oui'],
        ]),
        code(java`
List<String> roles = new ArrayList<>(List.of("USER"));
List<String> view = Collections.unmodifiableList(roles);
List<String> snapshot = List.copyOf(roles);

roles.add("ADMIN");
System.out.println(view);      // [USER, ADMIN] : la vue voit le changement
System.out.println(snapshot);  // [USER]        : la copie est figée
// view.add("X");              // UnsupportedOperationException

String[] codes = {"MA", "FR"};
List<String> asList = Arrays.asList(codes);
asList.set(0, "SN");
System.out.println(codes[0]);  // SN : la liste écrit dans le tableau
// asList.add("BE");           // UnsupportedOperationException : taille fixe`),
        analogy('Une **vue** est une fenêtre sur la pièce : on ne peut pas toucher aux meubles à travers la vitre, mais si quelqu’un les déplace à l’intérieur, on le voit. Une **copie** est une photo de la pièce : elle ne changera plus jamais.'),
        pitfall('« Non modifiable » ne veut pas dire « immuable ». Une vue non modifiable peut changer si la collection d’origine change, et une liste immuable peut contenir des objets mutables.'),
      ],
    },
    {
      id: 's5',
      title: 'Écrire une classe immuable',
      blocks: [
        p('Les cinq règles, à connaître par cœur pour l’entretien :'),
        list([
          '**1.** La classe est `final` (ou ses constructeurs sont privés) : aucune sous-classe ne peut ajouter de comportement mutable.',
          '**2.** Tous les champs sont `private final`.',
          '**3.** Aucun setter ni méthode qui modifie l’état.',
          '**4.** **Copies défensives** des objets mutables reçus dans le constructeur **et** renvoyés par les getters.',
          '**5.** Les « modifications » renvoient un **nouvel** objet (méthodes `withXxx`).',
        ]),
        code(java`
public final class Order {                               // règle 1
    private final String id;                             // règle 2
    private final List<OrderLine> lines;                 // OrderLine est elle-même immuable
    private final Instant createdAt;

    public Order(String id, List<OrderLine> lines, Instant createdAt) {
        this.id = Objects.requireNonNull(id);
        this.lines = List.copyOf(lines);                 // règle 4 : copie défensive en entrée
        this.createdAt = createdAt;                      // Instant est immuable : pas de copie
    }

    public List<OrderLine> getLines() {
        return lines;                                    // déjà non modifiable : on peut la renvoyer
    }

    public Order withLine(OrderLine line) {              // règle 5
        List<OrderLine> next = new ArrayList<>(lines);
        next.add(line);
        return new Order(id, next, createdAt);
    }
    // pas de setter : règle 3
}`),
        h('L’attaque que la copie défensive empêche'),
        code(java`
List<OrderLine> lines = new ArrayList<>(List.of(new OrderLine("SKU-1", 2)));
Order order = new Order("CMD-1", lines, Instant.now());

lines.clear();                       // sans List.copyOf, la commande serait vidée !
System.out.println(order.getLines().size());   // 1 grâce à la copie défensive`),
        h('Les records et la copie défensive'),
        p('Un `record` (module 7) a des champs `final`, mais il est seulement **immuable en surface** : si un composant est une `List` mutable, la liste peut changer. On ajoute la copie dans le constructeur compact :'),
        code(java`
public record Cart(String customerId, List<CartItem> items) {
    public Cart {                          // constructeur compact
        items = List.copyOf(items);        // copie défensive + refus des null
    }
}`),
        pitfall('Copiez **avant** de valider : `this.lines = List.copyOf(lines); if (this.lines.isEmpty()) ...`. Si vous validez l’argument puis le copiez, un autre thread pourrait le modifier entre les deux (attaque « TOCTOU », time-of-check to time-of-use).'),
      ],
    },
    {
      id: 's6',
      title: 'Immuabilité en pratique',
      blocks: [
        table(['Situation', 'Choix recommandé'], [
          ['Objet valeur : montant, adresse, période, identifiant', 'immuable (`record` ou classe `final`)'],
          ['DTO échangé avec une API REST', '`record`'],
          ['Configuration chargée au démarrage', 'immuable, partagée entre threads'],
          ['Construction progressive d’un objet complexe', 'Builder mutable, puis objet final immuable'],
          ['Entité JPA', 'mutable (exigence du framework), mais setters limités'],
        ]),
        code(java`
// Objet valeur immuable : toutes les opérations renvoient un nouvel objet
public record Money(BigDecimal amount, String currency) {
    public Money {
        Objects.requireNonNull(amount);
        Objects.requireNonNull(currency);
        amount = amount.setScale(2, RoundingMode.HALF_UP);
    }

    public Money add(Money other) {
        if (!currency.equals(other.currency)) {
            throw new IllegalArgumentException("Devises différentes : " + currency + " et " + other.currency);
        }
        return new Money(amount.add(other.amount), currency);
    }
}`),
        tip('Commencez immuable, et ne rendez un objet mutable que si vous avez une raison précise. C’est la recommandation de l’item 17 d’« Effective Java » : « Minimize mutability ».'),
        note('Rappel du module 4 : `final` sur une variable fige la **référence**, pas l’objet. Une variable `final List<String>` peut toujours recevoir des `add()`. L’immuabilité est une propriété de la **classe**, pas de la variable.'),
      ],
    },
    {
      id: 's7',
      title: 'Panorama des collections non modifiables',
      blocks: [
        table(['Fabrique', 'Version', 'Null', 'Doublons / clés en double', 'Ordre', 'Remarque'], [
          ['`List.of(...)`', '9', 'refusé', 'autorisés', 'conservé', 'immuable'],
          ['`Set.of(...)`', '9', 'refusé', '**`IllegalArgumentException`**', '**non spécifié**, change d’une exécution à l’autre', 'immuable'],
          ['`Map.of(k1, v1, …)`', '9', 'refusé', '**`IllegalArgumentException`**', 'non spécifié', 'au plus 10 paires'],
          ['`Map.ofEntries(entry(k, v), …)`', '9', 'refusé', '`IllegalArgumentException`', 'non spécifié', 'nombre illimité de paires'],
          ['`List.copyOf`, `Set.copyOf`, `Map.copyOf`', '10', 'refusé', '`Set.copyOf` élimine les doublons', 'liste : conservé', 'copie immuable'],
          ['`Collections.unmodifiableList/Set/Map(...)`', '1.2', 'accepté', 'selon la source', 'selon la source', '**vue** non modifiable'],
          ['`Collections.emptyList()`, `singletonList(x)`', '1.3', '—', '—', '—', 'immuables, très légères'],
          ['`stream.toList()`', '16', 'accepté', 'autorisés', 'conservé', 'non modifiable'],
          ['`Collectors.toUnmodifiableList()`', '10', 'refusé', 'autorisés', 'conservé', 'non modifiable'],
        ]),
        code(java`
Set<String> roles = Set.of("ADMIN", "USER", "ADMIN");   // IllegalArgumentException : duplicate element
Map<String, Integer> limits = Map.of("free", 10, "pro", 100);
limits.get("enterprise");                                 // null : la clé est absente
limits.containsKey(null);                                 // NullPointerException : les fabriques refusent null partout

Map<String, BigDecimal> vat = Map.ofEntries(
        Map.entry("MA", new BigDecimal("0.20")),
        Map.entry("FR", new BigDecimal("0.20")));`),
        pitfall('L’ordre de parcours de `Set.of` et `Map.of` est volontairement **aléatoire d’une exécution de la JVM à l’autre**. Un test qui compare `set.toString()` à une chaîne fixe passera parfois et échouera parfois. Comparez des ensembles avec `equals`, ou utilisez `LinkedHashSet` si l’ordre compte.'),
        h('Non modifiable n’est pas immuable en profondeur'),
        code(java`
List<StringBuilder> notes = List.of(new StringBuilder("brouillon"));
// notes.add(...)              -> UnsupportedOperationException : la LISTE est figée
notes.get(0).append(" modifié");   // autorisé : l'ÉLÉMENT reste mutable`),
        p('Une collection n’est vraiment immuable que si ses **éléments** le sont aussi. C’est pourquoi on remplit ces collections avec des `String`, des records, des enums ou des objets valeur immuables.'),
      ],
    },
    {
      id: 's8',
      title: 'Construire des objets immuables complexes',
      blocks: [
        p('Un objet immuable doit être complet dès sa construction. Quand il a beaucoup de champs, dont certains facultatifs, un constructeur à dix paramètres devient illisible. Le pattern **Builder** résout ce problème : un objet **mutable** temporaire accumule les valeurs, puis produit l’objet **immuable** final.'),
        code(java`
public final class EmailMessage {
    private final String to;
    private final String subject;
    private final String body;
    private final List<String> cc;
    private final boolean highPriority;

    private EmailMessage(Builder b) {
        if (b.to == null || b.subject == null) {
            throw new IllegalStateException("Destinataire et sujet obligatoires");
        }
        this.to = b.to;
        this.subject = b.subject;
        this.body = b.body;
        this.cc = List.copyOf(b.cc);          // copie défensive de l'état du builder
        this.highPriority = b.highPriority;
    }

    public static Builder to(String recipient) { return new Builder().to(recipient); }

    public EmailMessage withSubject(String newSubject) {     // « wither » : modification par copie
        return to(to).subject(newSubject).body(body).ccAll(cc).highPriority(highPriority).build();
    }

    public static final class Builder {
        private String to;
        private String subject;
        private String body = "";
        private final List<String> cc = new ArrayList<>();
        private boolean highPriority;

        private Builder() { }
        public Builder to(String to) { this.to = to; return this; }
        public Builder subject(String subject) { this.subject = subject; return this; }
        public Builder body(String body) { this.body = body; return this; }
        public Builder cc(String address) { this.cc.add(address); return this; }
        public Builder ccAll(List<String> addresses) { this.cc.addAll(addresses); return this; }
        public Builder highPriority(boolean value) { this.highPriority = value; return this; }
        public EmailMessage build() { return new EmailMessage(this); }
    }
}

EmailMessage welcome = EmailMessage.to("salma@shop.ma")
        .subject("Bienvenue")
        .body("Merci pour votre inscription.")
        .cc("support@shop.ma")
        .build();`),
        list([
          'Le constructeur de la classe est `private` : on ne peut construire l’objet que par le Builder.',
          'La validation se fait dans le constructeur (ou dans `build()`) : un objet invalide ne peut pas exister.',
          'Le Builder peut être réutilisé, mais l’objet construit est indépendant grâce à la copie défensive.',
        ]),
        note('Dans les projets réels, la bibliothèque **Lombok** génère ce code avec `@Value` (classe immuable) et `@Builder`. Il faut quand même savoir l’écrire à la main : c’est une question d’entretien classique, et Lombok ne fait pas de copie défensive des collections par défaut.'),
        h('Pourquoi l’immuabilité aide la concurrence'),
        p('Un objet immuable correctement construit (champs `final`, pas de fuite de `this` pendant la construction) peut être partagé entre threads **sans aucune synchronisation** : le modèle mémoire de Java garantit que tous les threads voient ses champs `final` complètement initialisés. C’est la façon la plus simple d’éviter les conditions de course (module 13).'),
      ],
    },
  ],
  keyPoints: [
    'Immuable = état figé après construction ; avantages : prévisibilité, thread-safety, clés de Map sûres.',
    'Copie superficielle : nouveau conteneur, éléments partagés (`new ArrayList<>(list)`, `clone()`).',
    'Copie profonde : chaque élément mutable est copié, de préférence avec un constructeur de copie.',
    'Évitez `clone()` et `Cloneable` ; `array.clone()` reste correct pour les tableaux de primitifs.',
    '`unmodifiableList` est une vue ; `List.copyOf` est une copie figée qui refuse `null`.',
    '`Arrays.asList` : taille fixe, `set()` autorisé et répercuté sur le tableau.',
    'Classe immuable : `final`, champs `private final`, pas de setter, copies défensives, méthodes `withXxx`.',
    'Un record n’est immuable qu’en surface : copie défensive des composants mutables dans le constructeur compact.',
    '`Set.of` et `Map.of` refusent doublons et `null`, et leur ordre de parcours n’est pas spécifié ; `Map.of` accepte au plus 10 paires.',
    'Builder : objet mutable temporaire, constructeur privé, validation et copie défensive dans le constructeur.',
  ],
  sources: [
    { label: 'Java SE 21 API — java.util.List (listes non modifiables)', url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html' },
    { label: 'Java SE 21 API — java.util.Collections', url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collections.html' },
    { label: 'Oracle — A Strategy for Defining Immutable Objects', url: 'https://docs.oracle.com/javase/tutorial/essential/concurrency/imstrat.html' },
    { label: 'JEP 269 — Convenience Factory Methods for Collections', url: 'https://openjdk.org/jeps/269' },
    { label: 'Joshua Bloch — Effective Java, 3e édition, items 13 et 17', url: 'https://www.oreilly.com/library/view/effective-java-3rd/9780134686097/' },
  ],
};
