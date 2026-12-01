import { p, code, output, analogy, pitfall, tip, note, list, table, h, java } from '../blocks.js';

/** Module 11 — Exceptions et localisation. */
export default {
  id: 'm11',
  number: 11,
  title: 'Exceptions et localisation',
  summary: 'Hiérarchie des exceptions, checked ou unchecked, try/catch/finally, try-with-resources, exceptions métier, bonnes pratiques, et formatage selon la langue de l’utilisateur.',
  duration: '1 h 30',
  sections: [
    {
      id: 's1',
      title: 'La hiérarchie des exceptions',
      blocks: [
        output(`
Throwable
├── Error                     problèmes graves de la JVM : on ne les attrape pas
│   ├── OutOfMemoryError
│   └── StackOverflowError
└── Exception                 checked : le compilateur oblige à les traiter
    ├── IOException
    ├── SQLException
    └── RuntimeException      unchecked : le compilateur n'oblige à rien
        ├── NullPointerException
        ├── IllegalArgumentException
        │   └── NumberFormatException
        ├── IllegalStateException
        ├── ArithmeticException
        ├── IndexOutOfBoundsException
        ├── ClassCastException
        └── UnsupportedOperationException`, 'Hiérarchie simplifiée'),
        table(['', 'Checked (vérifiée)', 'Unchecked (non vérifiée)'], [
          ['Classes', '`Exception` et ses sous-classes, sauf `RuntimeException`', '`RuntimeException`, `Error` et leurs sous-classes'],
          ['Obligation', 'attraper (`catch`) ou déclarer (`throws`)', 'aucune'],
          ['Signifie', 'un problème **externe** prévisible : fichier absent, réseau coupé', 'un **bug** ou une règle violée : argument invalide, état incohérent'],
          ['Exemples', '`IOException`, `SQLException`, `InterruptedException`', '`NullPointerException`, `IllegalArgumentException`'],
        ]),
        analogy('Une exception **checked** est une alerte météo annoncée : le code est obligé de prévoir un parapluie. Une exception **unchecked** est une chute dans l’escalier : on ne la prévoit pas à chaque marche, on corrige l’escalier. Une **Error** est un tremblement de terre : le programme ne peut rien y faire.'),
      ],
    },
    {
      id: 's2',
      title: 'try, catch et finally',
      blocks: [
        code(java`
public Invoice loadInvoice(Path file) {
    try {
        String content = Files.readString(file);
        return parser.parse(content);
    } catch (NoSuchFileException e) {                 // la plus précise d'abord
        throw new InvoiceNotFoundException(file, e);
    } catch (IOException | ParseException e) {        // multi-catch (Java 7)
        throw new InvoiceReadException("Lecture impossible : " + file, e);
    } finally {
        metrics.increment("invoice.load");             // toujours exécuté
    }
}`),
        list([
          'Les `catch` sont testés **dans l’ordre** : un `catch (IOException e)` placé avant `catch (NoSuchFileException e)` rend le second inatteignable, ce qui est une **erreur de compilation**.',
          'Dans un multi-catch, les types ne doivent pas être liés par héritage, et la variable est implicitement `final`.',
          'Le bloc `finally` s’exécute que le `try` se termine normalement, par un `return` ou par une exception. Seuls un `System.exit()` ou un arrêt brutal de la JVM l’empêchent.',
        ]),
        h('Les pièges de finally'),
        code(java`
static int attempts() {
    int count = 1;
    try {
        return count;          // la valeur 1 est mise de côté ici
    } finally {
        count = 99;            // ne change pas la valeur déjà mise de côté
    }
}
// attempts() renvoie 1

@SuppressWarnings("finally")
static String status() {
    try {
        throw new IllegalStateException("panne");
    } finally {
        return "OK";           // écrase l'exception : elle disparaît sans trace !
    }
}
// status() renvoie "OK"`),
        pitfall('Un `return` dans un `finally` **avale** l’exception du `try` et écrase sa valeur de retour. Les IDE le signalent : n’en écrivez jamais. Le `finally` sert à libérer des ressources, pas à décider du résultat.'),
      ],
    },
    {
      id: 's3',
      title: 'try-with-resources',
      blocks: [
        p('Toute ressource qui implémente `AutoCloseable` (fichier, connexion JDBC, flux réseau) peut être déclarée dans un **try-with-resources** (Java 7) : elle est fermée automatiquement, même en cas d’exception.'),
        code(java`
String sql = "SELECT id, email FROM customers WHERE country = ?";
try (Connection connection = dataSource.getConnection();
     PreparedStatement statement = connection.prepareStatement(sql)) {
    statement.setString(1, "MA");
    try (ResultSet rows = statement.executeQuery()) {
        while (rows.next()) {
            emails.add(rows.getString("email"));
        }
    }
}   // fermeture automatique : rows, puis statement, puis connection`),
        list([
          'Les ressources sont fermées dans l’**ordre inverse** de leur déclaration.',
          'Si le `try` lève une exception **et** que `close()` en lève une aussi, la première est propagée et la seconde lui est attachée comme exception **supprimée** (`e.getSuppressed()`).',
          'Depuis Java 9, une variable effectively final déjà déclarée peut être utilisée directement : `try (connection) { ... }`.',
        ]),
        code(java`
class AuditFile implements AutoCloseable {
    private final String name;
    AuditFile(String name) { this.name = name; System.out.println("ouverture " + name); }
    @Override public void close() { System.out.println("fermeture " + name); }
}

try (AuditFile a = new AuditFile("A"); AuditFile b = new AuditFile("B")) {
    System.out.println("traitement");
}`),
        output(`
ouverture A
ouverture B
traitement
fermeture B
fermeture A`, 'Sortie'),
        analogy('Le try-with-resources est un **groom** d’hôtel : quoi qu’il arrive pendant votre séjour, il referme les portes en partant, en commençant par la dernière ouverte.'),
      ],
    },
    {
      id: 's4',
      title: 'Lever et créer ses exceptions',
      blocks: [
        p('`throw` lève une exception ; `throws` (dans la signature) déclare qu’une méthode peut lever une exception checked.'),
        code(java`
// Exception métier unchecked : une règle de gestion violée
public class InsufficientFundsException extends RuntimeException {
    private final String accountId;
    private final BigDecimal missing;

    public InsufficientFundsException(String accountId, BigDecimal missing) {
        super("Solde insuffisant sur " + accountId + " : il manque " + missing);
        this.accountId = accountId;
        this.missing = missing;
    }

    public String getAccountId() { return accountId; }
    public BigDecimal getMissing() { return missing; }
}

// Exception technique enveloppée : on garde la cause !
public class PaymentGatewayException extends RuntimeException {
    public PaymentGatewayException(String message, Throwable cause) {
        super(message, cause);
    }
}

try {
    gatewayClient.charge(request);
} catch (IOException e) {
    throw new PaymentGatewayException("Le prestataire de paiement ne répond pas", e);   // chaînage
}`),
        list([
          'Nommez l’exception d’après le **problème** : `OrderNotFoundException`, `InvalidCouponException`.',
          'Fournissez les constructeurs avec **message** et avec **cause**.',
          'Ajoutez les données utiles au diagnostic (identifiant, montant), et pas de données sensibles (mot de passe, numéro de carte complet).',
        ]),
        h('Checked ou unchecked pour ses propres exceptions ?'),
        p('La tendance actuelle (et le choix de Spring) est de privilégier les exceptions **unchecked** : elles n’encombrent pas toutes les signatures, et la couche web les traduit en réponse HTTP à un seul endroit. On réserve les checked aux situations que l’appelant **peut et doit** gérer immédiatement.'),
        pitfall('Envelopper une exception **sans** passer la cause (`new MyException("erreur")` au lieu de `new MyException("erreur", e)`) perd la pile d’appels d’origine. En production, c’est des heures de diagnostic en plus.'),
      ],
    },
    {
      id: 's5',
      title: 'Les bonnes pratiques',
      blocks: [
        code(java`
// 1. Ne jamais avaler une exception
try { sendInvoice(order); } catch (Exception e) { }                 // MAUVAIS : erreur invisible

// 2. Journaliser OU propager, pas les deux (sinon le log est en double)
catch (IOException e) {
    log.error("Échec d'envoi", e);
    throw new InvoiceSendException(order.id(), e);                   // MAUVAIS : double log
}

// 3. Attraper précisément, pas Exception ou Throwable
catch (Exception e) { }                                              // attrape aussi les bugs (NPE…)

// 4. Échouer tôt : valider à l'entrée
public Order(String id, List<OrderLine> lines) {
    this.id = Objects.requireNonNull(id, "id");                    // NPE avec un message clair
    if (lines.isEmpty()) throw new IllegalArgumentException("Une commande contient au moins une ligne");
}

// 5. Pas d'exception pour le flux normal
try { return Integer.parseInt(input); } catch (NumberFormatException e) { return 0; }   // acceptable à la frontière
Optional<Customer> customer = repository.findById(id);              // mieux que lever puis attraper`),
        table(['Exception standard', 'Quand la lever'], [
          ['`IllegalArgumentException`', 'un argument a une valeur interdite'],
          ['`NullPointerException` (via `Objects.requireNonNull`)', 'un argument obligatoire est `null`'],
          ['`IllegalStateException`', 'l’objet n’est pas dans un état qui permet l’opération (commande déjà expédiée)'],
          ['`UnsupportedOperationException`', 'l’opération n’est pas prise en charge (liste non modifiable)'],
          ['`NoSuchElementException`', 'l’élément demandé n’existe pas'],
        ]),
        tip('Dans une application Spring, les exceptions remontent jusqu’à un `@RestControllerAdvice` qui les traduit en réponses HTTP (404, 409, 422…) à un seul endroit. Le code métier se contente de lever des exceptions explicites (module 15).'),
        note('Une méthode redéfinie ne peut pas déclarer d’exception **checked** plus large que la méthode parente (module 5). Et une lambda ne peut pas lever d’exception checked si l’interface fonctionnelle ne la déclare pas : c’est pourquoi `Files.readString` dans un `map()` ne compile pas sans `try/catch`.'),
      ],
    },
    {
      id: 's6',
      title: 'Localisation et formatage',
      blocks: [
        p('Une application utilisée dans plusieurs pays doit afficher les nombres, les montants et les dates selon les conventions de l’utilisateur. C’est le rôle de `Locale`.'),
        code(java`
Locale france = Locale.FRANCE;                     // fr_FR
Locale maroc = Locale.of("fr", "MA");               // Java 19 : Locale.of remplace new Locale(...)

NumberFormat.getNumberInstance(Locale.US).format(1234567.891);     // "1,234,567.891"
NumberFormat.getNumberInstance(Locale.FRANCE).format(1234567.891); // "1 234 567,891" (espace insécable)
NumberFormat.getCurrencyInstance(Locale.FRANCE).format(19.99);     // "19,99 €"

DateTimeFormatter longDate = DateTimeFormatter.ofPattern("EEEE d MMMM yyyy", Locale.FRANCE);
LocalDate.of(2026, 11, 29).format(longDate);                       // "dimanche 29 novembre 2026"`),
        h('Les messages traduits : ResourceBundle'),
        code(java`
// src/main/resources/messages.properties       (par défaut)
// order.confirmed=Your order {0} is confirmed.
// src/main/resources/messages_fr.properties
// order.confirmed=Votre commande {0} est confirmée.

ResourceBundle bundle = ResourceBundle.getBundle("messages", Locale.FRANCE);
String text = MessageFormat.format(bundle.getString("order.confirmed"), "CMD-42");
// "Votre commande CMD-42 est confirmée."`),
        p('Java cherche le fichier le plus précis (`messages_fr_FR`), puis `messages_fr`, puis la langue par défaut de la machine, puis `messages.properties`. Une clé absente partout lève une `MissingResourceException`.'),
        pitfall('Les formats dépendent de la Locale **par défaut** de la machine si on ne la précise pas. Un serveur configuré en anglais et un poste de développement en français produisent des fichiers CSV différents. Pour les formats techniques (JSON, CSV, logs), utilisez toujours `Locale.ROOT`.'),
      ],
    },
    {
      id: 's7',
      title: 'Lire une pile d’appels',
      blocks: [
        p('Savoir lire une **stack trace** est l’une des compétences les plus utiles au quotidien. Elle se lit de **haut en bas** : l’exception, son message, puis les méthodes, de la plus récente à la plus ancienne.'),
        output(`
com.shop.billing.InvoiceReadException: Lecture impossible : invoices/FAC-42.json
    at com.shop.billing.InvoiceService.loadInvoice(InvoiceService.java:58)
    at com.shop.billing.InvoiceController.get(InvoiceController.java:31)
    at java.base/jdk.internal.reflect.DirectMethodHandleAccessor.invoke(...)
    ... 48 more
Caused by: java.nio.file.NoSuchFileException: invoices/FAC-42.json
    at java.base/sun.nio.fs.UnixException.translateToIOException(UnixException.java:92)
    at java.base/java.nio.file.Files.readString(Files.java:3299)
    at com.shop.billing.InvoiceService.loadInvoice(InvoiceService.java:52)
    ... 52 more`, 'Une pile d’appels réelle'),
        list([
          '**Première ligne** : le type de l’exception et son message.',
          '**Lignes `at`** : où elle a été levée, puis qui a appelé qui. Cherchez la première ligne qui appartient à **votre** code (ici `InvoiceService.java:58`).',
          '**`Caused by`** : l’exception d’origine, conservée grâce au chaînage. La **dernière** cause est souvent la vraie raison : ici, le fichier n’existe pas.',
          '**`... 48 more`** : lignes identiques à celles de l’exception englobante, omises pour la lisibilité.',
          '**`Suppressed:`** : exceptions supprimées, par exemple levées par un `close()` dans un try-with-resources.',
        ]),
        tip('Dans un IDE, cliquez sur `InvoiceService.java:58` pour aller directement à la ligne. Dans les logs de production, commencez toujours par chercher le dernier `Caused by`.'),
      ],
    },
    {
      id: 's8',
      title: 'Exceptions, logs et API web',
      blocks: [
        h('Concevoir une hiérarchie d’exceptions métier'),
        code(java`
public abstract class BusinessException extends RuntimeException {    // abstract avant class : jamais levée telle quelle
    private final String code;                                          // code stable, lisible par le front-end

    protected BusinessException(String code, String message) {
        super(message);
        this.code = code;
    }

    public String getCode() { return code; }
}

public class OrderNotFoundException extends BusinessException {
    public OrderNotFoundException(String orderId) {
        super("ORDER_NOT_FOUND", "Commande introuvable : " + orderId);
    }
}

public class OrderAlreadyShippedException extends BusinessException {
    public OrderAlreadyShippedException(String orderId) {
        super("ORDER_ALREADY_SHIPPED", "La commande " + orderId + " est déjà expédiée");
    }
}`),
        h('Traduire les exceptions en réponses HTTP'),
        table(['Exception', 'Code HTTP', 'Signification pour le client'], [
          ['`OrderNotFoundException`', '404 Not Found', 'la ressource n’existe pas'],
          ['`MethodArgumentNotValidException` (`@Valid`)', '400 Bad Request', 'la requête est mal formée, avec le détail des champs'],
          ['`OrderAlreadyShippedException`', '409 Conflict', 'l’état actuel interdit l’opération'],
          ['`InsufficientFundsException`', '422 Unprocessable Content', 'requête valide, mais règle métier violée'],
          ['`AccessDeniedException`', '403 Forbidden', 'droits insuffisants'],
          ['toute autre exception', '500 Internal Server Error', 'erreur inattendue : message générique, détails dans les logs seulement'],
        ]),
        pitfall('Ne renvoyez jamais la pile d’appels ni le message d’une exception technique au client : ils révèlent la structure interne (noms de tables, chemins de fichiers, versions de bibliothèques) et facilitent les attaques. Le client reçoit un message générique et un identifiant de corrélation ; les détails restent dans les logs.'),
        h('Journaliser correctement avec SLF4J'),
        code(java`
private static final Logger log = LoggerFactory.getLogger(PaymentService.class);

log.info("Paiement accepté pour la commande {} : {} centimes", orderId, amount);   // paramètres {}
log.warn("Prestataire lent ({} ms) pour la commande {}", elapsedMs, orderId);
log.error("Échec du paiement pour la commande {}", orderId, exception);             // exception EN DERNIER : pile complète

// À éviter
log.info("Paiement accepté pour " + orderId);      // concaténation faite même si le niveau INFO est désactivé
log.error("Erreur : " + e.getMessage());           // perd la pile d'appels et la cause`),
        table(['Niveau', 'Quand l’utiliser'], [
          ['`ERROR`', 'une opération a échoué et nécessite une intervention'],
          ['`WARN`', 'situation anormale mais gérée (nouvelle tentative, valeur par défaut)'],
          ['`INFO`', 'événements métier importants (commande créée, paiement accepté)'],
          ['`DEBUG`', 'détails utiles pour diagnostiquer, désactivés en production'],
          ['`TRACE`', 'détails très fins (contenu des requêtes)'],
        ]),
      ],
    },
    {
      id: 's9',
      title: 'Exceptions checked et lambdas',
      blocks: [
        p('Les interfaces fonctionnelles standard (`Function`, `Consumer`…) ne déclarent aucune exception checked. Une lambda qui appelle `Files.readString` (qui lève `IOException`) ne compile donc pas dans un `map`.'),
        code(java`
List<Path> files = List.of(Path.of("a.json"), Path.of("b.json"));

// Ne compile pas : unreported exception IOException
// files.stream().map(Files::readString).toList();

// Solution 1 : envelopper dans une exception unchecked, en gardant la cause
List<String> contents = files.stream()
        .map(path -> {
            try {
                return Files.readString(path);
            } catch (IOException e) {
                throw new UncheckedIOException("Lecture impossible : " + path, e);
            }
        })
        .toList();

// Solution 2 : extraire une méthode, plus lisible
private static String read(Path path) {
    try {
        return Files.readString(path);
    } catch (IOException e) {
        throw new UncheckedIOException(e);
    }
}
List<String> contents2 = files.stream().map(MyService::read).toList();`),
        p('Le JDK fournit `UncheckedIOException` exactement pour ce cas. On peut aussi définir sa propre interface fonctionnelle qui déclare `throws Exception`, comme `Callable<V>`.'),
        h('Récapitulatif : que faire d’une exception ?'),
        table(['Situation', 'Réaction'], [
          ['Je peux corriger le problème ici (valeur par défaut, nouvelle tentative)', 'attraper et traiter'],
          ['Je ne peux rien faire, mais l’appelant peut', 'laisser remonter (déclarer `throws` si elle est checked)'],
          ['Je change de couche (accès aux données vers métier)', 'envelopper dans une exception du niveau supérieur, **avec la cause**'],
          ['C’est un bug (argument invalide, état incohérent)', 'laisser remonter une exception unchecked, la corriger dans le code'],
          ['Je suis à la frontière (contrôleur, tâche planifiée)', 'journaliser une fois et produire une réponse propre'],
        ]),
      ],
    },
  ],
  keyPoints: [
    '`Throwable` → `Error` (on ne les attrape pas) et `Exception` ; `RuntimeException` et ses filles sont unchecked.',
    'Checked : attraper ou déclarer ; unchecked : bugs et règles violées.',
    'Les `catch` vont du plus précis au plus général ; multi-catch avec `|`.',
    '`finally` s’exécute toujours ; un `return` dans `finally` avale l’exception.',
    'try-with-resources : fermeture automatique en ordre inverse, exceptions supprimées attachées.',
    'Exceptions métier : nom explicite, message, cause, données de diagnostic.',
    'Ne jamais avaler ; journaliser ou propager ; attraper précisément ; échouer tôt.',
    '`Locale` pour les formats destinés aux utilisateurs, `Locale.ROOT` pour les formats techniques.',
    'Stack trace : lire de haut en bas, chercher la première ligne de son code et le dernier `Caused by`.',
    'Hiérarchie d’exceptions métier avec un code stable ; traduction en 400, 404, 409, 422, 500 ; jamais de détails techniques au client.',
    'SLF4J : paramètres `{}`, exception en dernier argument ; `UncheckedIOException` dans les lambdas.',
  ],
  sources: [
    { label: 'Oracle — Exceptions (tutoriel officiel)', url: 'https://docs.oracle.com/javase/tutorial/essential/exceptions/index.html' },
    { label: 'Oracle — The try-with-resources Statement', url: 'https://docs.oracle.com/javase/tutorial/essential/exceptions/tryResourceClose.html' },
    { label: 'Java Language Specification SE 21 — Chapitre 11, Exceptions', url: 'https://docs.oracle.com/javase/specs/jls/se21/html/jls-11.html' },
    { label: 'Java SE 21 API — java.util.ResourceBundle', url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ResourceBundle.html' },
    { label: 'Oracle — Internationalization (tutoriel officiel)', url: 'https://docs.oracle.com/javase/tutorial/i18n/index.html' },
    { label: 'Joshua Bloch — Effective Java, 3e édition, items 69 à 77', url: 'https://www.oreilly.com/library/view/effective-java-3rd/9780134686097/' },
  ],
};
