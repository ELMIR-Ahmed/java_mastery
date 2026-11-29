import { p, code, output, analogy, pitfall, tip, note, list, table, h, java } from '../blocks.js';

/** Module 7 — Java moderne. */
export default {
  id: 'm07',
  number: 7,
  title: 'Java moderne : records, enums, sealed et pattern matching',
  summary: 'Les nouveautés de Java 14 à 25 qui changent la façon d’écrire du code métier : records, enums riches, hiérarchies scellées, pattern matching et collections séquencées.',
  duration: '1 h 30',
  sections: [
    {
      id: 's1',
      title: 'Les records',
      blocks: [
        p('Un **record** (Java 16) est une classe dédiée aux **données immuables**. On déclare ses composants une fois, et le compilateur génère le reste.'),
        code(java`
public record CustomerDto(String id, String email, boolean vip) { }

// Le compilateur génère :
// - des champs private final id, email, vip
// - un constructeur canonique CustomerDto(String id, String email, boolean vip)
// - des accesseurs id(), email(), vip()   (et non getId() !)
// - equals(), hashCode() et toString() basés sur tous les composants

CustomerDto dto = new CustomerDto("C-1", "salma@shop.ma", true);
System.out.println(dto.email());   // salma@shop.ma
System.out.println(dto);           // CustomerDto[id=C-1, email=salma@shop.ma, vip=true]`),
        h('Le constructeur compact : valider et normaliser'),
        code(java`
public record EmailAddress(String value) {
    public EmailAddress {                          // pas de parenthèses : constructeur compact
        if (value == null || !value.contains("@")) {
            throw new IllegalArgumentException("E-mail invalide : " + value);
        }
        value = value.strip().toLowerCase(Locale.ROOT);   // on réaffecte le paramètre, pas le champ
    }
}`),
        list([
          'Un record est implicitement `final` et hérite de `java.lang.Record` : il ne peut **pas** étendre une autre classe.',
          'Il **peut** implémenter des interfaces, avoir des méthodes, des champs et méthodes `static`, et des constructeurs supplémentaires qui délèguent avec `this(...)`.',
          'Il ne peut **pas** déclarer de champ d’instance en plus de ses composants.',
        ]),
        analogy('Un record est un **formulaire officiel pré-imprimé** : les cases sont fixées à l’avance, et une fois rempli, le formulaire ne se modifie plus. Pour corriger, on en remplit un nouveau.'),
        pitfall('Un record n’est immuable qu’**en surface** : un composant `List<String>` reste une liste mutable. Faites une copie défensive dans le constructeur compact : `items = List.copyOf(items);` (module 6).'),
        tip('Utilisez les records pour les DTO d’API REST, les résultats de requêtes, les clés composées de `Map` et les objets valeur (`Money`, `Period`). Évitez-les pour les entités JPA, qui doivent être mutables et avoir un constructeur sans argument.'),
      ],
    },
    {
      id: 's2',
      title: 'Les enums riches',
      blocks: [
        p('Un `enum` définit un ensemble **fixe** de constantes. En Java, chaque constante est un **objet** : un enum peut avoir des champs, un constructeur et des méthodes.'),
        code(java`
public enum OrderStatus {
    CREATED("Créée"),
    PAID("Payée"),
    SHIPPED("Expédiée"),
    DELIVERED("Livrée"),
    CANCELLED("Annulée");

    private final String label;

    OrderStatus(String label) {          // constructeur toujours privé (implicitement)
        this.label = label;
    }

    public String label() { return label; }

    public boolean canTransitionTo(OrderStatus next) {
        return switch (this) {
            case CREATED -> next == PAID || next == CANCELLED;
            case PAID -> next == SHIPPED || next == CANCELLED;
            case SHIPPED -> next == DELIVERED;
            case DELIVERED, CANCELLED -> false;
        };
    }
}

OrderStatus.valueOf("PAID");          // PAID
OrderStatus.valueOf("paid");          // IllegalArgumentException : sensible à la casse
OrderStatus.values().length;          // 5
OrderStatus.PAID.ordinal();           // 1 : position dans la déclaration`),
        h('Un comportement différent par constante'),
        p('Chaque constante peut avoir son propre corps. L’enum déclare alors une méthode `abstract`, mais **l’enum lui-même ne s’écrit jamais `abstract enum`** : c’est le compilateur qui gère.'),
        code(java`
public enum ShippingMode {
    STANDARD { public int delayDays() { return 5; } },
    EXPRESS  { public int delayDays() { return 1; } };

    public abstract int delayDays();   // méthode abstraite : chaque constante doit l'implémenter
}`),
        list([
          '`EnumMap` et `EnumSet` sont des collections très rapides pour des clés de type enum.',
          'On compare des constantes avec `==` : chaque constante n’existe qu’en un seul exemplaire.',
          'Un enum à une seule constante est la façon la plus sûre d’écrire un **Singleton** (« Effective Java », item 3).',
        ]),
        pitfall('Ne stockez jamais `ordinal()` en base de données : ajouter une constante au milieu de l’enum décalerait toutes les valeurs. Stockez `name()`, ou un code explicite. Avec JPA, utilisez `@Enumerated(EnumType.STRING)`.'),
      ],
    },
    {
      id: 's3',
      title: 'Les classes et interfaces scellées',
      blocks: [
        p('Une classe ou une interface **scellée** (`sealed`, Java 17) liste exactement les types autorisés à l’étendre ou à l’implémenter, avec `permits`. Personne d’autre ne peut en hériter.'),
        code(java`
public sealed interface PaymentMethod permits CardPayment, BankTransfer, MobileWallet { }

public record CardPayment(String maskedNumber, YearMonth expiry) implements PaymentMethod { }
public record BankTransfer(String iban) implements PaymentMethod { }
public final class MobileWallet implements PaymentMethod { /* ... */ }`),
        p('Chaque sous-type autorisé doit dire comment la hiérarchie continue :'),
        table(['Modificateur du sous-type', 'Signification'], [
          ['`final`', 'personne ne peut l’étendre (les records sont implicitement `final`)'],
          ['`sealed ... permits ...`', 'il est scellé à son tour, avec sa propre liste'],
          ['`non-sealed`', 'il rouvre la hiérarchie : n’importe qui peut l’étendre'],
        ]),
        p('Les sous-types doivent se trouver dans le même module, ou dans le même package si le code n’est pas modulaire.'),
        analogy('Une hiérarchie scellée est une **liste d’invités** : le videur (le compilateur) connaît tous les noms. Il peut donc garantir qu’un `switch` traite bien tous les cas, sans `default`.'),
        h('L’intérêt : un switch exhaustif'),
        code(java`
BigDecimal fee(PaymentMethod method, BigDecimal amount) {
    return switch (method) {
        case CardPayment card -> amount.multiply(new BigDecimal("0.015"));
        case BankTransfer transfer -> BigDecimal.ZERO;
        case MobileWallet wallet -> amount.multiply(new BigDecimal("0.02"));
        // pas de default : le compilateur sait que les trois cas couvrent tout
    };
}`),
        tip('Si l’on ajoute `CryptoPayment` à la liste `permits`, chaque switch qui ne le traite pas devient une **erreur de compilation**. Avec une hiérarchie ouverte et un `default`, l’oubli passerait inaperçu jusqu’en production.'),
      ],
    },
    {
      id: 's4',
      title: 'Pattern matching avec instanceof',
      blocks: [
        p('Depuis Java 16, `instanceof` peut déclarer une variable du bon type : plus besoin de cast.'),
        code(java`
// Avant
if (event instanceof OrderPlaced) {
    OrderPlaced placed = (OrderPlaced) event;
    notifyWarehouse(placed.orderId());
}

// Java 16+
if (event instanceof OrderPlaced placed) {
    notifyWarehouse(placed.orderId());
}

// La variable est utilisable dans la suite de la condition
if (event instanceof OrderPlaced placed && placed.total().signum() > 0) { }

// Et après un test négatif, grâce au flux de contrôle
if (!(event instanceof OrderPlaced placed)) {
    return;
}
notifyWarehouse(placed.orderId());    // placed est connue ici`),
        pitfall('Avec `||`, la variable n’est **pas** utilisable à droite : `if (obj instanceof String s || s.isEmpty())` ne compile pas, car `s` n’est pas forcément affectée quand on évalue la partie droite.'),
        note('C’est l’écriture idiomatique d’`equals()` moderne : `if (!(o instanceof User other)) return false;` (module 5).'),
      ],
    },
    {
      id: 's5',
      title: 'Pattern matching dans switch et record patterns',
      blocks: [
        p('Java 21 a finalisé le pattern matching dans `switch` (JEP 441) et les **record patterns** (JEP 440), qui « déconstruisent » un record en ses composants.'),
        code(java`
sealed interface Shipment permits Parcel, Freight, Pickup { }
record Parcel(double weightKg, String country) implements Shipment { }
record Freight(int pallets) implements Shipment { }
record Pickup(String storeId) implements Shipment { }

static BigDecimal shippingCost(Shipment shipment) {
    return switch (shipment) {
        case null -> throw new IllegalArgumentException("Envoi manquant");
        case Parcel(double kg, String country) when kg > 30 -> new BigDecimal("49.00");  // garde
        case Parcel(double kg, String country) when !country.equals("MA") -> new BigDecimal("19.00");
        case Parcel p -> new BigDecimal("6.90");
        case Freight(int pallets) -> BigDecimal.valueOf(120L * pallets);
        case Pickup pickup -> BigDecimal.ZERO;
    };
}`),
        list([
          '**Motif de type** : `case Parcel p`.',
          '**Record pattern** : `case Parcel(double kg, String country)`, avec `var` possible : `case Parcel(var kg, var country)`.',
          '**Garde** : `when condition`, évaluée seulement si le motif correspond.',
          '`case null` : traite explicitement `null` au lieu de lever une `NullPointerException`.',
        ]),
        pitfall('L’**ordre** des `case` compte : un motif plus général placé avant un motif plus précis le rend inatteignable, et le compilateur le refuse (« this case label is dominated by a preceding case label »). Mettez les gardes et les cas précis en premier.'),
        note('Java 22 a ajouté les variables anonymes `_` (JEP 456) pour ignorer un composant : `case Parcel(_, String country)`.', 'Java moderne'),
      ],
    },
    {
      id: 's6',
      title: 'Les autres nouveautés à connaître',
      blocks: [
        table(['Version (LTS en gras)', 'Année', 'Nouveautés marquantes'], [
          ['**Java 8**', '2014', 'lambdas, Streams, `Optional`, `java.time`, méthodes `default`'],
          ['Java 9 et 10', '2017-2018', 'modules, `List.of`, JShell ; `var`'],
          ['**Java 11**', '2018', 'client HTTP standard, `String.strip/isBlank/lines/repeat`, lancement d’un fichier source'],
          ['Java 14 à 16', '2020-2021', 'switch expressions, text blocks, records, `instanceof` avec motif, messages de NPE détaillés'],
          ['**Java 17**', '2021', 'classes scellées'],
          ['**Java 21**', '2023', 'virtual threads, pattern matching dans switch, record patterns, collections séquencées'],
          ['**Java 25**', '2025', 'fichiers source compacts, corps de constructeur flexibles, `ScopedValue`'],
        ]),
        h('Les collections séquencées (Java 21)'),
        code(java`
List<String> events = new ArrayList<>(List.of("login", "view", "checkout"));
events.getFirst();       // "login"   (avant : events.get(0))
events.getLast();        // "checkout" (avant : events.get(events.size() - 1))
events.reversed();       // vue inversée : [checkout, view, login]

LinkedHashMap<String, Integer> visits = new LinkedHashMap<>();
visits.putFirst("home", 10);    // nouvelles méthodes de SequencedMap
visits.lastEntry();`),
        h('Les messages de NullPointerException détaillés (Java 14)'),
        output(`
Exception in thread "main" java.lang.NullPointerException:
  Cannot invoke "String.toLowerCase()" because the return value of
  "Customer.getEmail()" is null`, 'Message de la JVM'),
        tip('En entretien, citer les versions LTS (8, 11, 17, 21, 25) et deux ou trois nouveautés de chacune montre que vous suivez l’évolution du langage. La plupart des entreprises migrent aujourd’hui de Java 8 ou 11 vers 17 ou 21.'),
      ],
    },
  ],
  keyPoints: [
    'Un record génère champs `private final`, constructeur, accesseurs `x()`, `equals`, `hashCode` et `toString`.',
    'Constructeur compact pour valider et normaliser ; un record est `final` et immuable seulement en surface.',
    'Un enum peut avoir champs, constructeur et méthodes ; ne stockez pas `ordinal()`.',
    'Méthode `abstract` par constante possible, mais on n’écrit jamais `abstract enum`.',
    '`sealed ... permits` liste les sous-types ; chacun est `final`, `sealed` ou `non-sealed`.',
    'Hiérarchie scellée + switch = exhaustivité vérifiée sans `default`.',
    '`instanceof Type t` évite le cast ; la variable n’est pas utilisable après `||`.',
    'Java 21 : motifs dans switch, record patterns, gardes `when`, `case null` ; l’ordre des cas compte.',
    'Collections séquencées : `getFirst()`, `getLast()`, `reversed()`.',
  ],
  sources: [
    { label: 'JEP 395 — Records', url: 'https://openjdk.org/jeps/395' },
    { label: 'JEP 409 — Sealed Classes', url: 'https://openjdk.org/jeps/409' },
    { label: 'JEP 394 — Pattern Matching for instanceof', url: 'https://openjdk.org/jeps/394' },
    { label: 'JEP 441 — Pattern Matching for switch', url: 'https://openjdk.org/jeps/441' },
    { label: 'JEP 440 — Record Patterns', url: 'https://openjdk.org/jeps/440' },
    { label: 'JEP 431 — Sequenced Collections', url: 'https://openjdk.org/jeps/431' },
    { label: 'Oracle — Enum Types (tutoriel officiel)', url: 'https://docs.oracle.com/javase/tutorial/java/javaOO/enum.html' },
  ],
};
