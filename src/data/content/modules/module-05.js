import { p, code, output, analogy, pitfall, tip, note, list, table, h, java } from '../blocks.js';

/** Module 5 — Programmation orientée objet. */
export default {
  id: 'm05',
  number: 5,
  title: 'Programmation orientée objet',
  summary: 'Classes, constructeurs, encapsulation, héritage, polymorphisme, redéfinition, classes abstraites, interfaces, classes imbriquées et le contrat equals/hashCode.',
  duration: '2 h',
  sections: [
    {
      id: 's1',
      title: 'Classes, objets et constructeurs',
      blocks: [
        p('Une **classe** décrit une famille d’objets : leurs données (les **champs**) et leurs comportements (les **méthodes**). Un **objet** est une instance concrète de cette classe, créée avec `new`.'),
        analogy('La classe est le **plan d’architecte** d’un appartement ; les objets sont les appartements construits à partir de ce plan. Tous ont la même disposition, mais chacun a ses propres occupants et sa propre couleur de murs.'),
        code(java`
public class Customer {
    private final String id;
    private String email;
    private boolean vip;

    // Constructeur principal
    public Customer(String id, String email, boolean vip) {
        this.id = id;           // this distingue le champ du paramètre
        this.email = email;
        this.vip = vip;
    }

    // Constructeur secondaire : délègue au principal avec this(...)
    public Customer(String id, String email) {
        this(id, email, false);
    }

    public boolean isVip() { return vip; }
}

Customer c1 = new Customer("C-001", "salma@shop.ma", true);
Customer c2 = new Customer("C-002", "omar@shop.ma");`),
        list([
          'Si vous n’écrivez **aucun** constructeur, le compilateur ajoute un constructeur par défaut sans paramètre. Dès que vous en écrivez un, ce constructeur par défaut disparaît.',
          'Un constructeur n’a pas de type de retour. `public void Customer()` est une **méthode** qui porte le nom de la classe, pas un constructeur.',
          '`this(...)` ou `super(...)` doit être la **première instruction** du constructeur, et on ne peut pas avoir les deux.',
        ]),
        note('Java 25 a assoupli cette dernière règle (JEP 513, Flexible Constructor Bodies) : on peut désormais valider les arguments avant d’appeler `super(...)`, sans pour autant accéder à l’objet en cours de construction. Les questions d’entretien se basent encore souvent sur la règle classique.', 'Java moderne'),
        h('L’ordre d’initialisation'),
        code(java`
class BaseService {
    static { System.out.println("1. static BaseService"); }
    { System.out.println("3. instance BaseService"); }
    BaseService() { System.out.println("4. constructeur BaseService"); }
}

class PaymentService extends BaseService {
    static { System.out.println("2. static PaymentService"); }
    { System.out.println("5. instance PaymentService"); }
    PaymentService() { System.out.println("6. constructeur PaymentService"); }
}

new PaymentService();`),
        output(`
1. static BaseService
2. static PaymentService
3. instance BaseService
4. constructeur BaseService
5. instance PaymentService
6. constructeur PaymentService`),
        p('Les blocs `static` s’exécutent une seule fois, au chargement des classes, du parent vers l’enfant. Ensuite, à chaque `new`, l’objet est construit **du parent vers l’enfant** : initialiseurs puis constructeur du parent, puis ceux de l’enfant.'),
      ],
    },
    {
      id: 's2',
      title: 'Encapsulation et modificateurs d’accès',
      blocks: [
        p('Encapsuler, c’est **cacher l’état interne** d’un objet et n’exposer que des opérations qui garantissent ses règles métier (ses **invariants**). Les champs sont `private`, et l’extérieur passe par des méthodes.'),
        code(java`
public class BankAccount {
    private final String iban;
    private BigDecimal balance = BigDecimal.ZERO;   // invariant : jamais négatif

    public BankAccount(String iban) {
        this.iban = Objects.requireNonNull(iban, "iban est obligatoire");
    }

    public void deposit(BigDecimal amount) {
        requirePositive(amount);
        balance = balance.add(amount);
    }

    public void withdraw(BigDecimal amount) {
        requirePositive(amount);
        if (balance.compareTo(amount) < 0) {
            throw new InsufficientFundsException(iban, balance, amount);
        }
        balance = balance.subtract(amount);
    }

    public BigDecimal getBalance() { return balance; }   // lecture seule : pas de setBalance()

    private static void requirePositive(BigDecimal amount) {
        if (amount == null || amount.signum() <= 0) {
            throw new IllegalArgumentException("Le montant doit être strictement positif");
        }
    }
}`),
        analogy('Un distributeur de billets ne vous laisse pas ouvrir le coffre pour prendre l’argent vous-même. Il propose des opérations (retirer, consulter) et vérifie à chaque fois que vous avez le droit de le faire. Le coffre, c’est le champ `private`.'),
        pitfall('Générer automatiquement un getter **et un setter** pour chaque champ n’est pas de l’encapsulation : `setBalance()` permettrait de contourner toutes les règles. N’exposez que les opérations qui ont un sens métier.'),
        table(['Modificateur', 'Classe', 'Package', 'Sous-classe (autre package)', 'Partout'], [
          ['`private`', 'oui', 'non', 'non', 'non'],
          ['(aucun) « package-private »', 'oui', 'oui', 'non', 'non'],
          ['`protected`', 'oui', 'oui', 'oui', 'non'],
          ['`public`', 'oui', 'oui', 'oui', 'oui'],
        ]),
        tip('Commencez toujours par le niveau d’accès le plus restrictif possible, et n’ouvrez que si c’est nécessaire. Le « package-private » est très utile pour les classes internes à un module métier.'),
      ],
    },
    {
      id: 's3',
      title: 'L’héritage',
      blocks: [
        p('Avec `extends`, une classe **hérite** des champs et méthodes accessibles de sa classe parente, et peut en ajouter ou en redéfinir. Java n’autorise **qu’un seul parent** par classe. Toutes les classes héritent, directement ou non, de `Object`.'),
        code(java`
public class Employee {
    protected final String name;
    protected final BigDecimal baseSalary;

    public Employee(String name, BigDecimal baseSalary) {
        this.name = name;
        this.baseSalary = baseSalary;
    }

    public BigDecimal monthlyCost() {
        return baseSalary;
    }
}

public class Manager extends Employee {
    private final BigDecimal bonus;

    public Manager(String name, BigDecimal baseSalary, BigDecimal bonus) {
        super(name, baseSalary);      // appel obligatoire : Employee n'a pas de constructeur sans paramètre
        this.bonus = bonus;
    }

    @Override
    public BigDecimal monthlyCost() {
        return super.monthlyCost().add(bonus);   // réutilise le comportement du parent
    }
}`),
        list([
          'Les **constructeurs ne sont pas hérités**. Si vous n’appelez pas `super(...)`, le compilateur ajoute `super()` : il faut alors que le parent ait un constructeur sans paramètre.',
          'Les membres `private` du parent existent dans l’objet, mais la sous-classe ne peut pas y accéder directement.',
          'Le test à se poser : « un `Manager` **est-un** `Employee` ? » Si la phrase n’a pas de sens, l’héritage est une erreur.',
        ]),
        h('Composition plutôt qu’héritage'),
        p('L’héritage crée un couplage fort : un changement dans le parent peut casser toutes les sous-classes. Quand la relation est « **a-un** » plutôt que « est-un », on préfère la **composition** : l’objet contient une référence vers un autre objet et lui délègue le travail.'),
        code(java`
// Mauvais : un OrderService n'est pas une liste
public class OrderService extends ArrayList<Order> { }

// Bon : un OrderService UTILISE un repository
public class OrderService {
    private final OrderRepository repository;
    private final PaymentGateway paymentGateway;

    public OrderService(OrderRepository repository, PaymentGateway paymentGateway) {
        this.repository = repository;
        this.paymentGateway = paymentGateway;
    }
}`),
        tip('« Préférez la composition à l’héritage » est un conseil célèbre d’« Effective Java » (Joshua Bloch) et du livre « Design Patterns ». C’est aussi ainsi que fonctionne l’injection de dépendances de Spring.'),
      ],
    },
    {
      id: 's4',
      title: 'Le polymorphisme',
      blocks: [
        p('Le **polymorphisme** permet de manipuler des objets de classes différentes à travers un **type commun**, tout en exécutant le comportement propre à chaque objet. C’est la **liaison dynamique** : la méthode appelée est choisie **à l’exécution**, selon le type réel de l’objet.'),
        code(java`
public interface PaymentMethod {
    BigDecimal fee(BigDecimal amount);
    String label();
}

public class CardPayment implements PaymentMethod {
    public BigDecimal fee(BigDecimal amount) { return amount.multiply(new BigDecimal("0.015")); }
    public String label() { return "Carte bancaire"; }
}

public class BankTransfer implements PaymentMethod {
    public BigDecimal fee(BigDecimal amount) { return BigDecimal.ZERO; }
    public String label() { return "Virement"; }
}

List<PaymentMethod> methods = List.of(new CardPayment(), new BankTransfer());
for (PaymentMethod method : methods) {
    // Le même appel, un comportement différent selon l'objet réel
    System.out.println(method.label() + " : " + method.fee(new BigDecimal("200")));
}`),
        output(`
Carte bancaire : 3.000
Virement : 0`),
        analogy('Le bouton « lecture » d’une télécommande universelle : le même geste lance un film sur le lecteur Blu-ray et une chanson sur l’enceinte. La télécommande ne connaît pas l’appareil ; c’est l’appareil qui sait comment « lire ».'),
        h('Type déclaré et type réel'),
        p('Dans `PaymentMethod method = new CardPayment();`, le **type déclaré** (`PaymentMethod`) décide de ce que le **compilateur** autorise ; le **type réel** (`CardPayment`) décide de la méthode exécutée.'),
        code(java`
PaymentMethod method = new CardPayment();
method.fee(amount);                 // OK : fee() existe dans PaymentMethod
// method.cardNetwork();            // ERREUR de compilation : inconnue de PaymentMethod

if (method instanceof CardPayment card) {   // pattern matching (Java 16)
    System.out.println(card.cardNetwork());
}

PaymentMethod other = new BankTransfer();
CardPayment wrong = (CardPayment) other;    // compile, mais ClassCastException à l'exécution`),
        tip('Si votre code est rempli de `if (x instanceof A) ... else if (x instanceof B)`, c’est souvent le signe qu’une méthode polymorphe manque : ajoutez-la au type commun et laissez chaque classe l’implémenter. C’est le principe ouvert/fermé (le « O » de SOLID).'),
      ],
    },
    {
      id: 's5',
      title: 'Redéfinition, masquage et leurs règles',
      blocks: [
        p('**Redéfinir** (override) une méthode, c’est fournir dans une sous-classe une nouvelle implémentation avec **la même signature**. L’annotation `@Override` demande au compilateur de vérifier que vous redéfinissez bien quelque chose : utilisez-la toujours.'),
        table(['Règle', 'Explication'], [
          ['Même signature', 'même nom, mêmes types de paramètres'],
          ['Type de retour', 'identique ou **sous-type** (retour covariant)'],
          ['Visibilité', 'identique ou **plus large** (`protected` peut devenir `public`, pas l’inverse)'],
          ['Exceptions vérifiées', 'les mêmes, des sous-classes, ou aucune ; jamais de nouvelle exception vérifiée plus large'],
          ['Non redéfinissables', 'méthodes `private`, `static` et `final`'],
        ]),
        code(java`
class ReportGenerator {
    protected Report generate() throws IOException { /* ... */ }
}

class PdfReportGenerator extends ReportGenerator {
    @Override
    public PdfReport generate() { /* ... */ }   // OK : plus visible, retour covariant, moins d'exceptions
}`),
        h('Surcharge ou redéfinition ?'),
        table(['', 'Surcharge (overload)', 'Redéfinition (override)'], [
          ['Où', 'même classe (ou héritée)', 'sous-classe'],
          ['Paramètres', 'différents', 'identiques'],
          ['Choix de la méthode', 'à la compilation (type déclaré des arguments)', 'à l’exécution (type réel de l’objet)'],
          ['Polymorphisme', 'statique', 'dynamique'],
        ]),
        h('Le masquage : static et champs'),
        p('Les méthodes `static` et les **champs** ne sont pas polymorphes : une sous-classe qui déclare le même nom **masque** (hides) celui du parent. C’est alors le **type déclaré** qui décide.'),
        code(java`
class Parent {
    String name = "parent";
    static String type() { return "Parent.type"; }
    String describe() { return "Parent.describe"; }
}

class Child extends Parent {
    String name = "child";
    static String type() { return "Child.type"; }
    @Override String describe() { return "Child.describe"; }
}

Parent p = new Child();
System.out.println(p.name);        // parent        : champ, type déclaré
System.out.println(p.type());      // Parent.type   : static, type déclaré
System.out.println(p.describe());  // Child.describe : méthode d'instance, type réel`),
        pitfall('N’appelez jamais une méthode redéfinissable dans un constructeur. Le constructeur du parent s’exécute **avant** l’initialisation des champs de l’enfant : la version redéfinie verrait donc des champs encore à `null` ou à `0`.'),
      ],
    },
    {
      id: 's6',
      title: 'Classes abstraites et interfaces',
      blocks: [
        h('Classe abstraite'),
        p('Une classe abstraite se déclare avec le mot-clé `abstract` **placé avant `class`**, dans l’en-tête de la classe : `public abstract class DataImporter`. Sans ce mot-clé, la classe est concrète. Une classe abstraite ne peut pas être instanciée. Elle peut avoir des champs, des constructeurs, des méthodes concrètes et des méthodes `abstract` (sans corps) que les sous-classes doivent implémenter. Elle sert à **partager du code et de l’état** entre des classes proches.'),
        code(java`
public abstract class PaymentProcessor {        // abstract AVANT class : classe abstraite
    protected final String merchantId;          // une classe abstraite peut avoir un état

    protected PaymentProcessor(String merchantId) {   // ... et un constructeur, appelé par super(...)
        this.merchantId = merchantId;
    }

    public abstract Receipt charge(Order order);       // méthode abstraite : pas de corps, un point-virgule

    public String describe() {                         // méthode concrète, héritée telle quelle
        return getClass().getSimpleName() + " pour " + merchantId;
    }
}

public class StripeProcessor extends PaymentProcessor {   // classe concrète : pas de mot-clé abstract
    public StripeProcessor(String merchantId) { super(merchantId); }

    @Override
    public Receipt charge(Order order) { /* appel à l'API du prestataire */ }
}

// PaymentProcessor p = new PaymentProcessor("M-1");    // ERREUR : PaymentProcessor is abstract; cannot be instantiated
PaymentProcessor p = new StripeProcessor("M-1");        // OK : on instancie une sous-classe concrète`, 'Déclarer une classe abstraite'),
        table(['Règle', 'Exemple'], [
          ['Le mot-clé `abstract` se place dans l’en-tête, avant `class`', '`public abstract class PaymentProcessor`'],
          ['Une classe qui contient **une** méthode abstraite doit être déclarée `abstract`', 'sinon : erreur « is not abstract and does not override abstract method »'],
          ['Une classe peut être `abstract` sans aucune méthode abstraite', 'pour interdire son instanciation directe'],
          ['Une méthode abstraite n’a pas de corps', '`public abstract Receipt charge(Order order);`'],
          ['`abstract` est incompatible avec `final`, `private` et `static` sur une méthode', 'une méthode abstraite doit pouvoir être redéfinie'],
          ['`abstract final class` ne compile pas', 'une classe abstraite existe pour être héritée'],
          ['Une sous-classe concrète doit implémenter **toutes** les méthodes abstraites', 'sinon, elle doit être déclarée `abstract` à son tour'],
        ]),
        pitfall('L’ordre `abstract public class` compile aussi, mais la convention (et l’ordre recommandé par la spécification Java) est d’écrire le modificateur d’accès en premier : `public abstract class`. En entretien, on vous demandera souvent : « Une classe abstraite peut-elle avoir un constructeur ? » Oui : il est appelé par les sous-classes avec `super(...)`.'),
        code(java`
// Pattern « Template Method » : l'algorithme est fixé, les étapes varient
public abstract class DataImporter {            // abstract AVANT class
    public final ImportResult importFile(Path file) throws IOException {
        List<String> lines = Files.readAllLines(file);
        List<Record> records = lines.stream().map(this::parse).toList();
        validate(records);
        return save(records);
    }

    protected abstract Record parse(String line);   // chaque format l'implémente
    protected void validate(List<Record> records) { /* règles communes */ }
    protected abstract ImportResult save(List<Record> records);
}

public class CsvCustomerImporter extends DataImporter {   // concrète : implémente les deux méthodes abstraites
    @Override protected Record parse(String line) { /* découpe sur ';' */ }
    @Override protected ImportResult save(List<Record> records) { /* insertion en base */ }
}`),
        h('Interface'),
        p('Une interface définit un **contrat** : ce qu’un objet sait faire, sans dire comment. Une classe peut implémenter **plusieurs** interfaces.'),
        code(java`
public interface Notifier {
    int MAX_RETRIES = 3;                      // implicitement public static final

    void send(Notification notification);    // implicitement public abstract

    default void sendAll(List<Notification> notifications) {   // Java 8 : méthode par défaut
        notifications.forEach(this::send);
    }

    static Notifier noop() {                  // Java 8 : méthode statique
        return notification -> { };
    }

    private void log(String message) { }      // Java 9 : méthode privée, pour factoriser
}

public class EmailNotifier implements Notifier, AutoCloseable {
    @Override public void send(Notification n) { /* SMTP */ }
    @Override public void close() { /* ferme la connexion */ }
}`),
        table(['', 'Classe abstraite', 'Interface'], [
          ['Instanciable', 'non', 'non'],
          ['Héritage multiple', 'non : un seul parent', 'oui : plusieurs interfaces'],
          ['État (champs)', 'oui, de tout type', 'seulement des constantes'],
          ['Constructeur', 'oui', 'non'],
          ['Méthodes concrètes', 'oui', '`default`, `static`, `private`'],
          ['Usage typique', 'partager du code entre classes proches', 'définir une capacité ou un contrat'],
        ]),
        h('Le conflit des méthodes default'),
        code(java`
interface Auditable { default String describe() { return "auditable"; } }
interface Exportable { default String describe() { return "exportable"; } }

class Invoice implements Auditable, Exportable {
    @Override
    public String describe() {                 // OBLIGATOIRE : sinon erreur de compilation
        return Auditable.super.describe() + " + " + Exportable.super.describe();
    }
}`),
        tip('En pratique : programmez **vers des interfaces** (`List`, `PaymentGateway`, `OrderRepository`) et utilisez une classe abstraite seulement pour factoriser du code commun. C’est ce qui rend le code testable et extensible.'),
      ],
    },
    {
      id: 's7',
      title: 'Les classes imbriquées',
      blocks: [
        table(['Sorte', 'Déclaration', 'Accès à l’instance englobante', 'Usage typique'], [
          ['Classe imbriquée statique', '`static class Builder` dans la classe', 'non', 'Builder, DTO interne'],
          ['Classe interne', '`class Entry` (sans `static`)', 'oui, nécessite une instance englobante', 'itérateur d’une collection'],
          ['Classe locale', 'dans une méthode', 'oui, et aux variables effectively final', 'rare'],
          ['Classe anonyme', '`new Interface() { ... }`', 'oui', 'implémentation ponctuelle, remplacée souvent par une lambda'],
        ]),
        code(java`
public class HttpRequest {
    private final String url;
    private final String method;
    private final Map<String, String> headers;

    private HttpRequest(Builder builder) {
        this.url = builder.url;
        this.method = builder.method;
        this.headers = Map.copyOf(builder.headers);
    }

    public static Builder builder(String url) { return new Builder(url); }

    // Classe imbriquée statique : pas besoin d'un HttpRequest pour créer un Builder
    public static class Builder {
        private final String url;
        private String method = "GET";
        private final Map<String, String> headers = new HashMap<>();

        private Builder(String url) { this.url = url; }

        public Builder method(String method) { this.method = method; return this; }
        public Builder header(String name, String value) { headers.put(name, value); return this; }
        public HttpRequest build() { return new HttpRequest(this); }
    }
}

HttpRequest request = HttpRequest.builder("https://api.shop.ma/orders")
        .method("POST")
        .header("Authorization", "Bearer " + token)
        .build();`),
        code(java`
// Classe anonyme (avant Java 8)...
Comparator<Order> byDate = new Comparator<Order>() {
    @Override
    public int compare(Order a, Order b) {
        return a.getCreatedAt().compareTo(b.getCreatedAt());
    }
};

// ... remplacée aujourd'hui par une lambda ou une méthode fabrique
Comparator<Order> byDateModern = Comparator.comparing(Order::getCreatedAt);`),
        pitfall('Une classe interne non statique garde une référence cachée vers l’objet englobant. Si elle vit plus longtemps que lui (un listener enregistré, une tâche planifiée), elle l’empêche d’être libéré : c’est une **fuite mémoire** classique. Préférez `static` quand l’accès à l’instance n’est pas nécessaire.'),
      ],
    },
    {
      id: 's8',
      title: 'equals, hashCode et toString',
      blocks: [
        p('Toute classe hérite de `Object` trois méthodes essentielles. Par défaut, `equals()` se comporte comme `==` (même objet), `hashCode()` dérive de l’identité de l’objet et `toString()` affiche quelque chose comme `User@1b6d3586`.'),
        h('Le contrat d’equals'),
        list([
          '**Réflexif** : `x.equals(x)` est vrai.',
          '**Symétrique** : si `x.equals(y)`, alors `y.equals(x)`.',
          '**Transitif** : si `x.equals(y)` et `y.equals(z)`, alors `x.equals(z)`.',
          '**Cohérent** : le résultat ne change pas tant que les objets ne changent pas.',
          '`x.equals(null)` renvoie **false**, sans exception.',
        ]),
        h('Le contrat de hashCode'),
        list([
          'Deux objets **égaux** selon `equals()` **doivent** avoir le même `hashCode()`.',
          'Deux objets différents **peuvent** avoir le même `hashCode()` (une collision), mais moins il y en a, plus les `HashMap` sont rapides.',
        ]),
        code(java`
public final class User {
    private final String email;     // identifiant métier
    private final String displayName;

    public User(String email, String displayName) {
        this.email = email.toLowerCase(Locale.ROOT);
        this.displayName = displayName;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;                        // raccourci
        if (!(o instanceof User other)) return false;       // gère aussi null
        return email.equals(other.email);                  // mêmes champs que hashCode
    }

    @Override
    public int hashCode() {
        return Objects.hash(email);
    }

    @Override
    public String toString() {
        return "User{email='" + email + "', displayName='" + displayName + "'}";
    }
}`),
        h('Ce qui se passe si on oublie hashCode'),
        code(java`
// Imaginons User avec equals() redéfini mais PAS hashCode()
Set<User> subscribers = new HashSet<>();
subscribers.add(new User("salma@shop.ma", "Salma"));
subscribers.add(new User("salma@shop.ma", "Salma I."));

System.out.println(subscribers.size());   // 2 : doublon !
System.out.println(subscribers.contains(new User("salma@shop.ma", "")));   // false (presque toujours)`),
        analogy('Un `HashSet` est un vestiaire avec des casiers numérotés. Le `hashCode()` donne le numéro du casier, `equals()` vérifie l’étiquette à l’intérieur. Si deux manteaux identiques reçoivent des numéros de casier différents, on ne retrouvera jamais le second manteau en cherchant dans le casier du premier.'),
        pitfall('Utiliser dans `equals()` et `hashCode()` un champ **mutable**, puis le modifier alors que l’objet est déjà dans un `HashSet` ou sert de clé dans une `HashMap`, rend l’objet introuvable. Basez-vous sur des champs immuables (identifiant, e-mail normalisé).'),
        tip('Les `record` (Java 16, module 7) génèrent automatiquement `equals()`, `hashCode()` et `toString()` à partir de leurs composants. Pour les entités JPA, la question est plus délicate : on en reparlera avec Spring.'),
      ],
    },
    {
      id: 's9',
      title: 'Les méthodes héritées de Object',
      blocks: [
        p('Toute classe hérite de `java.lang.Object`. Connaître ses méthodes et leur rôle est une question d’entretien fréquente.'),
        table(['Méthode', 'Comportement par défaut', 'À redéfinir ?'], [
          ['`equals(Object)`', 'identité (`==`)', 'oui pour les objets valeur et les entités comparées par identifiant'],
          ['`hashCode()`', 'dérivé de l’identité de l’objet', 'toujours en même temps qu’`equals`'],
          ['`toString()`', '`NomDeClasse@hash` en hexadécimal', 'oui, pour les logs et le débogage (sans données sensibles)'],
          ['`getClass()`', 'la classe réelle de l’objet à l’exécution', 'non (`final`)'],
          ['`clone()`', 'copie superficielle, `protected`, exige `Cloneable`', 'rarement : préférer un constructeur de copie (module 6)'],
          ['`finalize()`', 'appelée avant la libération par le GC', 'jamais : dépréciée pour suppression'],
          ['`wait()`, `notify()`, `notifyAll()`', 'coordination entre threads sur le verrou de l’objet', 'non (`final`) ; préférer `java.util.concurrent` (module 13)'],
        ]),
        h('instanceof ou getClass() dans equals ?'),
        code(java`
// Avec instanceof : une sous-classe peut être égale à sa classe parente
if (!(o instanceof Money other)) return false;

// Avec getClass : seules deux instances de la MÊME classe exacte peuvent être égales
if (o == null || getClass() != o.getClass()) return false;
Money other = (Money) o;`),
        p('`instanceof` respecte le principe de substitution, mais casse la **symétrie** d’`equals` si une sous-classe ajoute un champ comparé. `getClass()` garde un contrat strict, au prix de la substitution. La solution la plus simple : déclarer la classe `final` (ou utiliser un record), et alors `instanceof` est parfaitement sûr. C’est ce que recommande « Effective Java » (item 10).'),
        h('Un toString utile'),
        code(java`
@Override
public String toString() {
    return "Order{id=" + id + ", status=" + status + ", lines=" + lines.size() + "}";
    // jamais le numéro de carte, le mot de passe ou l'adresse complète : les logs sont lus par beaucoup de monde
}`),
      ],
    },
    {
      id: 's10',
      title: 'Bien concevoir ses classes',
      blocks: [
        h('Le principe de substitution de Liskov'),
        p('Partout où le code attend un objet de la classe parente, on doit pouvoir passer une sous-classe **sans changer le comportement attendu**. Une sous-classe ne doit ni exiger plus (préconditions plus fortes) ni promettre moins (postconditions plus faibles).'),
        code(java`
public class SavingsAccount {
    public void withdraw(BigDecimal amount) { /* débite le compte */ }
}

// Violation : un compte bloqué « est-un » compte, mais refuse une opération promise par le parent
public class FrozenAccount extends SavingsAccount {
    @Override
    public void withdraw(BigDecimal amount) {
        throw new UnsupportedOperationException("Compte bloqué");
    }
}

// Tout code qui fait account.withdraw(...) sur un SavingsAccount peut maintenant échouer.
// Meilleure conception : l'état « bloqué » est une donnée vérifiée par une règle métier,
// et withdraw lève une exception métier DOCUMENTÉE dans le contrat du parent.`),
        p('Le signe d’alerte : une sous-classe qui redéfinit une méthode pour lever `UnsupportedOperationException` ou pour ne rien faire. C’est souvent le signal qu’il fallait une interface plus petite (principe I de SOLID) ou de la composition.'),
        h('Cohésion et couplage'),
        table(['Notion', 'Définition', 'Objectif'], [
          ['**Cohésion**', 'à quel point les membres d’une classe travaillent ensemble vers un même but', '**forte** : une classe = une responsabilité claire'],
          ['**Couplage**', 'à quel point une classe dépend des détails d’une autre', '**faible** : dépendre d’interfaces, exposer peu'],
        ]),
        h('La loi de Déméter : ne parlez qu’à vos voisins'),
        code(java`
// Couplage fort : le service connaît toute la structure interne de Order, Customer et Address
String city = order.getCustomer().getAddress().getCity();

// Mieux : demander directement l'information à l'objet concerné
String city = order.shippingCity();`),
        h('protected en détail'),
        p('`protected` donne accès au **package** et aux **sous-classes**, même situées dans un autre package. Mais dans un autre package, une sous-classe ne peut accéder au membre `protected` qu’**à travers une référence de son propre type** (ou d’un sous-type), pas à travers une référence de la classe parente.'),
        code(java`
package com.shop.core;
public class Product {
    protected BigDecimal basePrice;
}

package com.shop.promo;
public class DiscountedProduct extends Product {
    void compare(Product other, DiscountedProduct sibling) {
        BigDecimal mine = this.basePrice;          // OK : hérité
        BigDecimal theirs = sibling.basePrice;     // OK : référence de type DiscountedProduct
        // BigDecimal p = other.basePrice;         // ERREUR : référence de type Product, autre package
    }
}`),
        tip('Utilisez `protected` avec parcimonie : un champ `protected` fait partie du contrat public de la classe pour toutes ses sous-classes, et devient difficile à modifier. Préférez des champs `private` avec des méthodes `protected` si nécessaire.'),
      ],
    },
  ],
  keyPoints: [
    'Le constructeur par défaut disparaît dès qu’on écrit un constructeur ; `this(...)` / `super(...)` en première ligne.',
    'Initialisation : blocs `static` au chargement, puis parent avant enfant à chaque `new`.',
    'Encapsulation : champs `private`, opérations métier qui protègent les invariants, pas de setter automatique.',
    'Héritage simple uniquement ; constructeurs non hérités ; préférez la composition.',
    'Polymorphisme : le type déclaré contrôle la compilation, le type réel choisit la méthode.',
    'Redéfinition : même signature, retour covariant, visibilité égale ou plus large, `@Override`.',
    'Champs et méthodes `static` sont masqués, pas redéfinis : le type déclaré décide.',
    '`public abstract class X` : `abstract` avant `class` ; une méthode abstraite impose une classe abstraite.',
    'Classe abstraite pour partager du code ; interface pour un contrat ; conflit de `default` à résoudre.',
    'Classe imbriquée `static` pour un Builder ; une classe interne garde une référence vers l’englobante.',
    '`equals()` et `hashCode()` se redéfinissent ensemble, sur les mêmes champs immuables.',
    'Méthodes de `Object` : equals, hashCode, toString, getClass, clone, finalize (dépréciée), wait/notify.',
    'Liskov : une sous-classe ne doit pas restreindre le contrat du parent ; forte cohésion, faible couplage.',
  ],
  sources: [
    { label: 'Oracle — Classes and Objects (tutoriel officiel)', url: 'https://docs.oracle.com/javase/tutorial/java/javaOO/index.html' },
    { label: 'Oracle — Interfaces and Inheritance (tutoriel officiel)', url: 'https://docs.oracle.com/javase/tutorial/java/IandI/index.html' },
    { label: 'Java SE 21 API — java.lang.Object (contrats equals et hashCode)', url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html' },
    { label: 'Java Language Specification SE 21 — 8.4.8, Inheritance, Overriding, and Hiding', url: 'https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.8' },
    { label: 'JEP 394 — Pattern Matching for instanceof', url: 'https://openjdk.org/jeps/394' },
    { label: 'JEP 513 — Flexible Constructor Bodies', url: 'https://openjdk.org/jeps/513' },
    { label: 'Joshua Bloch — Effective Java, 3e édition (Addison-Wesley)', url: 'https://www.oreilly.com/library/view/effective-java-3rd/9780134686097/' },
  ],
};
