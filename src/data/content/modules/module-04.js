import { p, code, output, analogy, pitfall, tip, note, list, table, h, java } from '../blocks.js';

/** Module 4 — Méthodes et références. */
export default {
  id: 'm04',
  number: 4,
  title: 'Méthodes et références',
  summary: 'Primitifs et références en mémoire, aliasing, passage par valeur, surcharge, varargs, static et final : les questions préférées des recruteurs.',
  duration: '1 h 15',
  sections: [
    {
      id: 's1',
      title: 'Anatomie d’une méthode',
      blocks: [
        code(java`
public static BigDecimal applyDiscount(BigDecimal amount, int percent) throws InvalidDiscountException {
//  │      │       │           │         └─────── paramètres ───────┘     └────── exceptions ──────┘
//  │      │       │           └ nom
//  │      │       └ type de retour
//  │      └ modificateur optionnel (static, final, abstract, synchronized…)
//  └ modificateur d'accès
    if (percent < 0 || percent > 100) {
        throw new InvalidDiscountException(percent);
    }
    return amount.multiply(BigDecimal.valueOf(100 - percent))
                 .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
}`),
        p('La **signature** d’une méthode, c’est son **nom et la liste des types de ses paramètres**. Le type de retour, les noms des paramètres et les exceptions n’en font pas partie. Deux méthodes d’une même classe ne peuvent pas avoir la même signature.'),
        list([
          'Une méthode non `void` doit renvoyer une valeur dans **tous** les chemins d’exécution, sinon le code ne compile pas.',
          'Le nom commence par un verbe en camelCase : `calculateTotal`, `findByEmail`, `isExpired`.',
          'Une bonne méthode fait **une seule chose** et tient en quelques lignes. C’est le principe de responsabilité unique appliqué à petite échelle.',
        ]),
      ],
    },
    {
      id: 's2',
      title: 'Primitifs et références en mémoire',
      blocks: [
        p('C’est la notion la plus importante de ce module. Une variable de type primitif contient **la valeur elle-même**. Une variable de type objet contient **une référence**, c’est-à-dire l’adresse de l’objet, qui vit dans le **heap**.'),
        code(java`
int quantity = 3;                        // la variable contient 3
Order order = new Order("CMD-42");       // la variable contient l'adresse d'un objet Order`),
        output(`
STACK (variables locales)          HEAP (objets)
┌────────────────────────┐        ┌──────────────────────────┐
│ quantity │ 3           │        │ Order                    │
│ order    │ @7a81 ──────┼──────► │   id     = "CMD-42"      │
└────────────────────────┘        │   status = CREATED       │
                                  └──────────────────────────┘`, 'Représentation en mémoire'),
        analogy('Une référence est une **télécommande** : la variable ne contient pas la télévision, seulement de quoi la piloter. Copier la variable, c’est acheter une deuxième télécommande pour la **même** télévision. Et `null`, c’est une télécommande qui n’est reliée à aucune télévision : appuyer sur un bouton provoque une `NullPointerException`.'),
        h('L’aliasing : deux variables, un seul objet'),
        code(java`
Order original = new Order("CMD-42");
Order alias = original;          // copie de la RÉFÉRENCE, pas de l'objet

alias.setStatus(OrderStatus.PAID);
System.out.println(original.getStatus());   // PAID : c'est le même objet
System.out.println(original == alias);      // true

alias = new Order("CMD-43");     // alias pointe maintenant ailleurs
System.out.println(original.getId());       // CMD-42 : original n'a pas changé`),
        pitfall('`List<Order> backup = orders;` ne fait **pas** de sauvegarde : les deux variables désignent la même liste. Pour copier, il faut créer une nouvelle liste (`new ArrayList<>(orders)`), et même alors, les objets `Order` restent partagés (copie superficielle, détaillée dans le module 6).'),
        h('Quand un objet devient-il inaccessible ?'),
        p('Quand plus aucune référence ne pointe vers un objet, le programme ne peut plus l’atteindre : il devient éligible au **ramasse-miettes** (garbage collector), qui libérera sa mémoire plus tard. En Java, on ne libère jamais la mémoire à la main.'),
      ],
    },
    {
      id: 's3',
      title: 'Java passe toujours par valeur',
      blocks: [
        p('Question d’entretien incontournable : « Java passe-t-il les objets par référence ? » La réponse est **non**. Java passe **toujours par valeur** : la méthode reçoit une **copie** de chaque argument. Pour un objet, c’est la **référence** qui est copiée.'),
        h('Cas 1 : un primitif'),
        code(java`
static void addBonus(int points) {
    points += 100;              // modifie la copie locale
}

int loyaltyPoints = 50;
addBonus(loyaltyPoints);
System.out.println(loyaltyPoints);   // 50`),
        h('Cas 2 : modifier l’objet pointé'),
        code(java`
static void markAsPaid(Order order) {
    order.setStatus(OrderStatus.PAID);   // même objet que l'appelant : modification visible
}

Order order = new Order("CMD-42");
markAsPaid(order);
System.out.println(order.getStatus());   // PAID`),
        h('Cas 3 : réaffecter le paramètre'),
        code(java`
static void replace(Order order) {
    order = new Order("CMD-99");         // la copie locale pointe ailleurs
    order.setStatus(OrderStatus.PAID);   // modifie le NOUVEL objet
}

Order order = new Order("CMD-42");
replace(order);
System.out.println(order.getId());       // CMD-42 : l'appelant n'a rien vu`),
        analogy('Vous donnez à un collègue une **photocopie** de l’adresse d’un client. S’il va chez le client et repeint sa porte, vous verrez la porte repeinte (cas 2). S’il rature l’adresse sur sa photocopie pour en écrire une autre, votre feuille à vous n’a pas changé (cas 3).'),
        h('Conséquences à connaître'),
        list([
          'Une méthode `swap(a, b)` qui échange deux objets est **impossible** en Java : elle n’échangerait que ses copies locales.',
          'Une `String` passée à une méthode semble « ne pas être modifiée » : ce n’est pas un passage par valeur spécial, c’est parce qu’une `String` est **immuable** et que toute « modification » crée un nouvel objet (cas 3).',
          'Pour « renvoyer » plusieurs valeurs, on renvoie un objet (un `record`, par exemple) plutôt que de modifier les paramètres.',
        ]),
        pitfall('Réponse type attendue en entretien : « Java passe toujours par valeur. Pour les objets, la valeur copiée est la référence : la méthode peut donc modifier l’objet pointé, mais pas faire pointer la variable de l’appelant vers un autre objet. »'),
      ],
    },
    {
      id: 's4',
      title: 'La surcharge (overloading)',
      blocks: [
        p('Surcharger une méthode, c’est déclarer **plusieurs méthodes de même nom avec des paramètres différents** (nombre, types ou ordre). Le compilateur choisit laquelle appeler **à la compilation**, d’après les types des arguments.'),
        code(java`
public class NotificationService {
    public void send(String userId, String message) { }
    public void send(User user, String message) { }
    public void send(List<User> users, String message) { }

    // public boolean send(String userId, String message) { }  // ERREUR : seul le type de retour change
}`),
        h('Comment le compilateur choisit'),
        p('Il cherche en trois phases et s’arrête dès qu’une phase trouve un candidat :'),
        table(['Phase', 'Conversions autorisées', 'Exemple pour un argument `int`'], [
          ['1', 'type exact, puis élargissement (`int → long → double`)', '`m(int)`, puis `m(long)`, puis `m(double)`'],
          ['2', 'autoboxing / unboxing', '`m(Integer)`, puis `m(Object)`'],
          ['3', 'varargs', '`m(int...)`'],
        ]),
        code(java`
static void log(long value)    { System.out.println("long"); }
static void log(Integer value) { System.out.println("Integer"); }
static void log(int... values) { System.out.println("varargs"); }

log(5);   // "long" : l'élargissement (phase 1) gagne contre le boxing (phase 2)`),
        h('Le cas de null'),
        code(java`
static void audit(Object event) { System.out.println("Object"); }
static void audit(String event) { System.out.println("String"); }

audit(null);   // "String" : la méthode la plus spécifique gagne (String est un Object)

static void track(String id)  { }
static void track(Integer id) { }
// track(null);   // ERREUR : appel ambigu, aucune n'est plus spécifique que l'autre
track((String) null);   // OK : le cast lève l'ambiguïté`),
        pitfall('Java n’enchaîne pas élargissement **puis** boxing : un `int` ne peut pas être passé à `m(Long)`. Il faudrait passer `5L`.'),
        tip('Ne confondez pas **surcharge** (même nom, paramètres différents, choix à la compilation) et **redéfinition** (même signature dans une sous-classe, choix à l’exécution, module 5). C’est une question classique.'),
      ],
    },
    {
      id: 's5',
      title: 'Les varargs',
      blocks: [
        p('Un paramètre **varargs** (`Type... nom`) accepte zéro, un ou plusieurs arguments. Dans la méthode, il se manipule comme un **tableau**.'),
        code(java`
public static String buildPath(String root, String... segments) {
    StringBuilder path = new StringBuilder(root);
    for (String segment : segments) {      // segments est un String[]
        path.append('/').append(segment);
    }
    return path.toString();
}

buildPath("/api");                          // "/api" : segments est un tableau vide
buildPath("/api", "v2", "orders", "42");    // "/api/v2/orders/42"
buildPath("/api", new String[] {"v2"});     // on peut aussi passer un tableau`),
        list([
          'Le varargs doit être le **dernier** paramètre.',
          'Une méthode ne peut avoir **qu’un seul** varargs.',
          'Le tableau n’est jamais `null` quand on passe zéro argument : il est vide. Mais `buildPath("/api", (String[]) null)` passe bien `null`.',
        ]),
        note('Vous utilisez déjà des varargs : `String.format(String format, Object... args)`, `List.of(E... elements)` ou `Arrays.asList(T... a)`.'),
      ],
    },
    {
      id: 's6',
      title: 'static : membre de classe ou d’instance',
      blocks: [
        p('Un membre `static` appartient à la **classe** elle-même, pas à un objet. Il existe en un seul exemplaire, partagé par toutes les instances.'),
        code(java`
public class Invoice {
    private static int issuedCount = 0;          // un seul compteur pour toute l'application
    private static final String PREFIX = "FAC-";

    private final String number;                 // un numéro différent par facture

    public Invoice() {
        issuedCount++;
        this.number = PREFIX + issuedCount;
    }

    public static int getIssuedCount() {         // appelée sur la classe : Invoice.getIssuedCount()
        // return number;                        // ERREUR : pas d'objet courant (pas de this)
        return issuedCount;
    }
}`),
        analogy('Dans une entreprise, le **nom de la société** est commun à tous les employés : c’est `static`. Le **numéro de badge** est propre à chaque employé : c’est un champ d’instance. Le règlement intérieur (méthode `static`) ne peut pas parler « du badge » sans préciser de quel employé il s’agit.'),
        list([
          'Une méthode `static` ne peut pas utiliser `this` ni accéder directement aux membres d’instance.',
          'Une méthode d’instance peut utiliser les membres `static` sans restriction.',
          'Les **classes utilitaires** (`Math`, `Collections`, `Objects`) ne contiennent que des méthodes `static` et un constructeur `private` pour empêcher l’instanciation.',
          'Un bloc `static { ... }` s’exécute une seule fois, au chargement de la classe.',
        ]),
        pitfall('On peut appeler une méthode `static` via une variable d’instance : `invoice.getIssuedCount()` compile, mais c’est trompeur. Le compilateur ne regarde que le **type déclaré** : même `((Invoice) null).getIssuedCount()` fonctionne sans `NullPointerException`.'),
        pitfall('Un compteur `static` modifié par plusieurs threads (comme `issuedCount++`) n’est pas sûr : deux requêtes simultanées peuvent obtenir le même numéro. En production, on utilise une `AtomicInteger` ou une séquence en base de données (module 13).'),
      ],
    },
    {
      id: 's7',
      title: 'final et effectively final',
      blocks: [
        table(['Où', 'Effet de `final`'], [
          ['Variable locale', 'ne peut être affectée qu’une seule fois'],
          ['Paramètre', 'ne peut pas être réaffecté dans la méthode'],
          ['Champ', 'doit être affecté exactement une fois : à la déclaration, dans un bloc d’initialisation ou dans **chaque** constructeur'],
          ['Méthode', 'ne peut pas être redéfinie dans une sous-classe'],
          ['Classe', 'ne peut pas avoir de sous-classe (`String`, `Integer`)'],
        ]),
        code(java`
public final class Money {               // personne ne peut hériter de Money
    private final BigDecimal amount;     // affecté une seule fois
    private final String currency;

    public Money(BigDecimal amount, String currency) {
        this.amount = amount;
        this.currency = currency;
    }
}`),
        h('final ne veut pas dire immuable'),
        code(java`
final List<String> roles = new ArrayList<>();
roles.add("ADMIN");                // OK : on modifie l'objet
// roles = new ArrayList<>();      // ERREUR : on ne peut pas changer la référence`),
        analogy('`final` sur une variable, c’est souder la télécommande à une télévision : impossible de la relier à une autre. Mais on peut toujours changer de chaîne sur cette télévision.'),
        h('Effectively final'),
        p('Une variable locale jamais réaffectée après son initialisation est dite **effectively final**, même sans le mot-clé. Seules ces variables peuvent être utilisées dans une lambda ou une classe anonyme (modules 5 et 8).'),
        code(java`
String tenant = request.getTenant();      // jamais réaffectée : effectively final
orders.forEach(o -> o.setTenant(tenant)); // OK

int counter = 0;
// orders.forEach(o -> counter++);        // ERREUR : counter n'est pas effectively final`),
        pitfall('Question fréquente : « Quelle différence entre `final`, `finally` et `finalize()` ? » `final` est un modificateur. `finally` est le bloc d’un `try` toujours exécuté (module 11). `finalize()` est une ancienne méthode de nettoyage de `Object`, dépréciée depuis Java 9 et à ne plus utiliser.'),
      ],
    },
    {
      id: 's8',
      title: 'Bien concevoir une méthode',
      blocks: [
        p('En entretien comme en revue de code, on juge vite la qualité d’un développeur à ses méthodes. Voici les critères que les équipes appliquent.'),
        table(['Critère', 'À faire', 'À éviter'], [
          ['Nom', 'un verbe qui dit ce que fait la méthode : `calculateShippingCost`, `findActiveCustomers`', '`process`, `doIt`, `handleData`'],
          ['Taille', 'une seule responsabilité, quelques lignes', 'une méthode de 200 lignes avec des commentaires « étape 1, étape 2 »'],
          ['Paramètres', '0 à 3 ; au-delà, un objet paramètre (record) ou un Builder', '`createUser(String, String, String, String, boolean, int)`'],
          ['Paramètres booléens', 'deux méthodes explicites : `archive()` et `restore()`', '`update(order, true)` : que signifie `true` ?'],
          ['Retour', 'un `Optional`, une collection vide, ou une exception explicite', 'renvoyer `null` pour signifier « rien »'],
          ['Effets de bord', 'séparer les questions (requêtes) des actions (commandes)', 'une méthode `isValid()` qui modifie l’objet'],
          ['Validation', 'clauses de garde au début', 'des vérifications dispersées dans le corps'],
        ]),
        code(java`
// Avant : six paramètres, un booléen mystérieux
Invoice create(String customerId, String email, BigDecimal amount, String currency, boolean urgent, int dueDays) { }

// Après : un objet paramètre immuable, qui se valide lui-même
public record InvoiceRequest(String customerId, String email, Money amount, Priority priority, Period paymentTerm) {
    public InvoiceRequest {
        Objects.requireNonNull(customerId, "customerId");
        Objects.requireNonNull(amount, "amount");
    }
}
Invoice create(InvoiceRequest request) { }`),
        h('Séparer commandes et requêtes'),
        p('Une **requête** renvoie une information sans rien modifier (`getBalance()`, `isExpired()`). Une **commande** modifie l’état et ne renvoie rien, ou un résultat de l’action (`withdraw(amount)`). Mélanger les deux crée des surprises : appeler deux fois une méthode « de lecture » ne doit jamais changer le résultat.'),
        h('Les fonctions pures'),
        p('Une méthode **pure** ne dépend que de ses paramètres et ne modifie rien à l’extérieur. Elle renvoie toujours le même résultat pour les mêmes arguments. Elle est triviale à tester, sûre en concurrence, et facile à comprendre.'),
        code(java`
// Pure : testable sans aucun objet ni mock
static BigDecimal applyVat(BigDecimal amountExclTax, BigDecimal rate) {
    return amountExclTax.multiply(BigDecimal.ONE.add(rate)).setScale(2, RoundingMode.HALF_UP);
}

// Impure : dépend de l'heure, de la base et modifie un compteur
BigDecimal price(String sku) {
    callCount++;
    Product product = repository.find(sku);
    return LocalTime.now().getHour() < 12 ? product.morningPrice() : product.price();
}`),
        tip('Isolez la logique métier dans des méthodes pures, et gardez les effets de bord (base de données, réseau, heure, aléatoire) aux extrémités. C’est l’idée centrale de l’architecture hexagonale et de cette plateforme elle-même.'),
      ],
    },
    {
      id: 's9',
      title: 'La classe utilitaire Objects',
      blocks: [
        p('`java.util.Objects` (Java 7, enrichie depuis) regroupe des méthodes `static` qui gèrent proprement `null`. On la croise dans presque tous les projets.'),
        table(['Méthode', 'Rôle', 'Exemple'], [
          ['`requireNonNull(x, "nom")`', 'lever une `NullPointerException` claire si `x` est `null`', 'validation d’un paramètre de constructeur'],
          ['`requireNonNullElse(x, défaut)`', '`x` s’il n’est pas `null`, sinon la valeur par défaut (Java 9)', '`requireNonNullElse(locale, Locale.FRANCE)`'],
          ['`requireNonNullElseGet(x, supplier)`', 'idem, la valeur par défaut n’est calculée que si nécessaire', ''],
          ['`equals(a, b)`', 'comparer sans risque de `NullPointerException`', '`Objects.equals(order.coupon(), code)`'],
          ['`hash(a, b, c)`', 'calculer un `hashCode` à partir de plusieurs champs', 'dans `hashCode()`'],
          ['`hashCode(x)`', '0 pour `null`, sinon `x.hashCode()`', ''],
          ['`toString(x, défaut)`', 'texte de `x`, ou la valeur par défaut si `null`', 'affichage'],
          ['`isNull(x)` / `nonNull(x)`', 'tests utilisables comme référence de méthode', '`list.stream().filter(Objects::nonNull)`'],
          ['`checkIndex(i, taille)`', 'lever `IndexOutOfBoundsException` si l’index est invalide (Java 9)', 'accès à un tableau'],
        ]),
        code(java`
public final class Shipment {
    private final String trackingNumber;
    private final Address destination;

    public Shipment(String trackingNumber, Address destination) {
        this.trackingNumber = Objects.requireNonNull(trackingNumber, "trackingNumber");
        this.destination = Objects.requireNonNull(destination, "destination");
    }
}

new Shipment(null, address);
// java.lang.NullPointerException: trackingNumber
// -> l'erreur pointe immédiatement le bon paramètre, au lieu d'une NPE plus tard, ailleurs`),
        tip('Valider les paramètres dès l’entrée (« fail fast ») transforme une `NullPointerException` mystérieuse survenant dix appels plus loin en une erreur claire, sur la bonne ligne, avec le nom du paramètre fautif.'),
      ],
    },
  ],
  keyPoints: [
    'La signature d’une méthode = son nom + les types de ses paramètres.',
    'Une variable objet contient une référence ; copier la variable crée un alias, pas une copie.',
    'Java passe toujours par valeur ; pour un objet, c’est la référence qui est copiée.',
    'Une méthode peut modifier l’objet reçu, mais pas réaffecter la variable de l’appelant.',
    'Surcharge : choix à la compilation ; exact/élargissement, puis boxing, puis varargs.',
    '`null` choisit la surcharge la plus spécifique, ou provoque une ambiguïté.',
    'Varargs : dernier paramètre, un seul par méthode, reçu comme un tableau.',
    '`static` appartient à la classe ; pas de `this` dans une méthode `static`.',
    '`final` fige la référence, pas l’objet ; les lambdas exigent des variables effectively final.',
    'Bonne méthode : un verbe, une responsabilité, peu de paramètres, pas de booléen mystérieux, pas de `null` renvoyé.',
    '`Objects.requireNonNull`, `requireNonNullElse`, `equals`, `hash`, `nonNull` gèrent `null` proprement.',
  ],
  sources: [
    { label: 'Oracle — Passing Information to a Method or a Constructor', url: 'https://docs.oracle.com/javase/tutorial/java/javaOO/arguments.html' },
    { label: 'Oracle — Defining Methods (surcharge)', url: 'https://docs.oracle.com/javase/tutorial/java/javaOO/methods.html' },
    { label: 'Oracle — Understanding Class Members (static)', url: 'https://docs.oracle.com/javase/tutorial/java/javaOO/classvars.html' },
    { label: 'Java Language Specification SE 21 — 15.12, Method Invocation Expressions', url: 'https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.12' },
    { label: 'Java Language Specification SE 21 — 4.12.4, final Variables', url: 'https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.12.4' },
  ],
};
