import { p, code, output, analogy, pitfall, tip, note, list, table, h, java } from '../blocks.js';

/** Module 14 — I/O, JDBC et modules. */
export default {
  id: 'm14',
  number: 14,
  title: 'I/O, JDBC et modules',
  summary: 'Lire et écrire des fichiers avec java.nio.file, les flux d’octets et de caractères, la sérialisation, JDBC et les transactions, et le système de modules.',
  duration: '1 h 30',
  sections: [
    {
      id: 's1',
      title: 'Les fichiers avec java.nio.file',
      blocks: [
        p('Depuis Java 7, l’API `java.nio.file` (classes `Path` et `Files`) remplace l’ancienne classe `File` pour la plupart des usages.'),
        code(java`
Path exports = Path.of("data", "exports");                    // data/exports, avec le bon séparateur
Path report = exports.resolve("ventes-2026-11.csv");           // data/exports/ventes-2026-11.csv

Files.createDirectories(exports);                              // crée les dossiers manquants, sans erreur s'ils existent
Files.writeString(report, "client;montant\nC-1;120.00\n", StandardCharsets.UTF_8);
Files.write(report, List.of("C-2;80.00"), StandardCharsets.UTF_8, StandardOpenOption.APPEND);

List<String> lines = Files.readAllLines(report, StandardCharsets.UTF_8);   // tout en mémoire
boolean exists = Files.exists(report);
long size = Files.size(report);

// Gros fichier : lecture paresseuse, ligne par ligne, SANS oublier de fermer le flux
try (Stream<String> stream = Files.lines(Path.of("access.log"))) {
    long errors = stream.filter(line -> line.contains(" 500 ")).count();
}

// Parcourir une arborescence
try (Stream<Path> files = Files.walk(Path.of("invoices"))) {
    files.filter(p -> p.toString().endsWith(".pdf")).forEach(System.out::println);
}`),
        list([
          '`Files.readAllLines` et `Files.readString` chargent **tout** le fichier en mémoire : pratique pour de petits fichiers seulement.',
          '`Files.lines` et `Files.walk` renvoient un Stream qui garde le fichier ouvert : utilisez **toujours** un try-with-resources.',
          'Précisez l’encodage (`StandardCharsets.UTF_8`). Depuis Java 18 (JEP 400), UTF-8 est l’encodage par défaut, mais l’écrire explicitement rend le code clair et portable.',
        ]),
        pitfall('`Files.delete(path)` lève une `NoSuchFileException` si le fichier n’existe pas, alors que `Files.deleteIfExists(path)` renvoie simplement `false`. De même, `Files.createDirectory` échoue si le dossier existe, contrairement à `createDirectories`.'),
      ],
    },
    {
      id: 's2',
      title: 'Les flux : octets et caractères',
      blocks: [
        table(['', 'Octets (binaire)', 'Caractères (texte)'], [
          ['Lecture', '`InputStream`', '`Reader`'],
          ['Écriture', '`OutputStream`', '`Writer`'],
          ['Fichier', '`FileInputStream`, `Files.newInputStream`', '`Files.newBufferedReader`'],
          ['Tampon', '`BufferedInputStream`', '`BufferedReader` (méthode `readLine`)'],
          ['Usage', 'images, PDF, archives, réseau', 'CSV, JSON, logs'],
        ]),
        code(java`
// Copier un PDF par blocs, sans le charger entièrement en mémoire
try (InputStream in = Files.newInputStream(source);
     OutputStream out = Files.newOutputStream(target)) {
    in.transferTo(out);                          // Java 9
}

// Lire un CSV ligne par ligne
try (BufferedReader reader = Files.newBufferedReader(csv, StandardCharsets.UTF_8)) {
    String line;
    while ((line = reader.readLine()) != null) {
        importer.importLine(line);
    }
}`),
        analogy('Les classes d’entrées-sorties sont des **tuyaux** qu’on emboîte : un tuyau brut (le fichier), un filtre qui accumule l’eau pour la verser par seaux (le tampon), un traducteur qui transforme les octets en lettres (le `Reader`). C’est le pattern **Décorateur**.'),
        tip('Un `BufferedReader` lit le fichier par blocs de 8 Ko au lieu d’un appel système par caractère : la différence de performance est énorme sur un gros fichier.'),
      ],
    },
    {
      id: 's3',
      title: 'La sérialisation',
      blocks: [
        p('La sérialisation Java transforme un objet en suite d’octets (pour l’écrire dans un fichier ou l’envoyer sur le réseau), puis le reconstruit.'),
        code(java`
public class CartSnapshot implements Serializable {        // interface marqueur, sans méthode
    @Serial
    private static final long serialVersionUID = 1L;         // version du format

    private final String customerId;
    private final List<String> skus;
    private transient String sessionToken;                   // transient : jamais sérialisé
    // ...
}

try (ObjectOutputStream out = new ObjectOutputStream(Files.newOutputStream(file))) {
    out.writeObject(snapshot);
}`),
        list([
          'Tous les champs non `transient` doivent être sérialisables, sinon une `NotSerializableException` est levée.',
          'Les champs `static` ne sont pas sérialisés.',
          '`serialVersionUID` permet de détecter une incompatibilité entre la version qui a écrit et celle qui lit (`InvalidClassException`).',
        ]),
        pitfall('Désérialiser des données venant de l’extérieur est une **faille de sécurité** connue : un flux malveillant peut exécuter du code à la reconstruction des objets. Pour échanger des données, utilisez un format comme **JSON** (avec Jackson, intégré à Spring Boot). La sérialisation Java est réservée à des cas internes et maîtrisés.'),
      ],
    },
    {
      id: 's4',
      title: 'JDBC : accéder à une base de données',
      blocks: [
        p('**JDBC** (Java Database Connectivity) est l’API standard pour parler à une base relationnelle. Les frameworks comme JPA, Hibernate ou Spring Data l’utilisent en coulisses : la comprendre aide à diagnostiquer leurs problèmes.'),
        code(java`
public Optional<Customer> findByEmail(String email) throws SQLException {
    String sql = "SELECT id, email, full_name, created_at FROM customers WHERE email = ?";
    try (Connection connection = dataSource.getConnection();
         PreparedStatement statement = connection.prepareStatement(sql)) {
        statement.setString(1, email);                          // paramètres numérotés à partir de 1
        try (ResultSet rows = statement.executeQuery()) {
            if (!rows.next()) {
                return Optional.empty();
            }
            return Optional.of(new Customer(
                    rows.getLong("id"),
                    rows.getString("email"),
                    rows.getString("full_name"),
                    rows.getTimestamp("created_at").toInstant()));
        }
    }
}

int updated = statement.executeUpdate();   // INSERT, UPDATE, DELETE : nombre de lignes modifiées`),
        table(['Interface', 'Rôle'], [
          ['`DataSource`', 'fournit des connexions, en général depuis un pool (HikariCP dans Spring Boot)'],
          ['`Connection`', 'une session avec la base'],
          ['`PreparedStatement`', 'requête précompilée avec paramètres `?`'],
          ['`ResultSet`', 'curseur sur les lignes du résultat ; `next()` avance d’une ligne'],
        ]),
        h('Pourquoi toujours PreparedStatement'),
        code(java`
// INJECTION SQL : si email vaut  ' OR '1'='1  , la requête renvoie TOUS les clients
String sql = "SELECT * FROM customers WHERE email = '" + email + "'";

// SÛR : la valeur est envoyée séparément, jamais interprétée comme du SQL
PreparedStatement ps = connection.prepareStatement("SELECT * FROM customers WHERE email = ?");
ps.setString(1, email);`),
        pitfall('Les index de JDBC commencent à **1**, pas à 0 : `setString(1, ...)`, `getString(1)`. Et `rows.getInt("stock")` renvoie **0** pour une valeur SQL `NULL` : utilisez `rows.getObject("stock", Integer.class)` ou `wasNull()` pour faire la différence.'),
      ],
    },
    {
      id: 's5',
      title: 'Les transactions',
      blocks: [
        p('Une **transaction** regroupe plusieurs requêtes qui doivent réussir **toutes ensemble** ou **échouer toutes ensemble**. Exemple type : un virement débite un compte et en crédite un autre.'),
        code(java`
try (Connection connection = dataSource.getConnection()) {
    connection.setAutoCommit(false);                       // par défaut, chaque requête est validée seule
    try (PreparedStatement debit = connection.prepareStatement("UPDATE accounts SET balance = balance - ? WHERE id = ?");
         PreparedStatement credit = connection.prepareStatement("UPDATE accounts SET balance = balance + ? WHERE id = ?")) {
        debit.setBigDecimal(1, amount);
        debit.setLong(2, fromId);
        debit.executeUpdate();
        credit.setBigDecimal(1, amount);
        credit.setLong(2, toId);
        credit.executeUpdate();
        connection.commit();                               // tout est validé
    } catch (SQLException e) {
        connection.rollback();                             // tout est annulé
        throw e;
    }
}`),
        table(['Propriété ACID', 'Signification'], [
          ['**A**tomicité', 'tout ou rien'],
          ['**C**ohérence', 'la base passe d’un état valide à un autre (contraintes respectées)'],
          ['**I**solation', 'les transactions concurrentes ne se voient pas à moitié faites'],
          ['**D**urabilité', 'une fois validée, la transaction survit à une panne'],
        ]),
        note('Avec Spring, on n’écrit pas ce code à la main : l’annotation `@Transactional` sur une méthode de service ouvre la transaction, valide à la fin et annule en cas d’exception unchecked (module 15).'),
        tip('Pour insérer des milliers de lignes, regroupez-les avec `addBatch()` puis `executeBatch()` : un seul aller-retour réseau au lieu de milliers.'),
      ],
    },
    {
      id: 's6',
      title: 'Le système de modules (JPMS)',
      blocks: [
        p('Java 9 a introduit les **modules** (JPMS, Java Platform Module System). Un module regroupe des packages et déclare explicitement ce dont il dépend et ce qu’il expose, dans un fichier `module-info.java` placé à la racine des sources.'),
        code(java`
module com.shop.billing {
    requires java.sql;                          // dépend du module java.sql
    requires transitive com.shop.common;        // ceux qui utilisent billing voient aussi common
    exports com.shop.billing.api;               // seul ce package est accessible de l'extérieur
    opens com.shop.billing.model to com.fasterxml.jackson.databind;   // accès par réflexion pour Jackson
}`),
        table(['Directive', 'Rôle'], [
          ['`requires`', 'déclarer une dépendance'],
          ['`requires transitive`', 'transmettre la dépendance aux modules qui nous utilisent'],
          ['`exports`', 'rendre un package accessible à la compilation et à l’exécution'],
          ['`opens`', 'autoriser l’accès par réflexion (frameworks : Jackson, Hibernate, Spring)'],
          ['`uses` / `provides ... with`', 'services chargés avec `ServiceLoader`'],
        ]),
        list([
          'Un package non exporté est **inaccessible**, même pour ses classes `public` : une encapsulation plus forte que les modificateurs d’accès.',
          'Le JDK lui-même est découpé en modules (`java.base`, `java.sql`, `java.net.http`…), ce qui permet de produire une image d’exécution minimale avec `jlink`.',
          'Le code placé sur le **classpath** (sans `module-info.java`) fait partie du « module anonyme » et fonctionne comme avant Java 9.',
        ]),
        note('Dans la pratique, la plupart des applications Spring Boot n’utilisent pas de `module-info.java` et restent sur le classpath. En entretien, on attend surtout que vous sachiez ce que sont `requires`, `exports` et `opens`.'),
      ],
    },
    {
      id: 's7',
      title: 'Les niveaux d’isolation des transactions',
      blocks: [
        p('L’isolation (le « I » de ACID) n’est pas absolue : les bases proposent plusieurs **niveaux**, du plus rapide au plus strict. Chaque niveau empêche certaines **anomalies** quand plusieurs transactions s’exécutent en même temps.'),
        table(['Anomalie', 'Ce qui se passe', 'Exemple'], [
          ['**Lecture sale** (dirty read)', 'lire une donnée modifiée par une transaction **non encore validée**', 'afficher un solde qui sera annulé par un rollback'],
          ['**Lecture non répétable**', 'relire la même ligne dans la même transaction donne un résultat différent', 'le prix change entre l’affichage et la validation du panier'],
          ['**Lecture fantôme** (phantom read)', 'relire une requête renvoie des lignes **en plus ou en moins**', 'le nombre de places réservées change pendant le calcul du taux de remplissage'],
          ['**Mise à jour perdue**', 'deux transactions lisent puis écrivent la même ligne ; la seconde écrase la première', 'deux ventes simultanées du dernier article en stock'],
        ]),
        table(['Niveau', 'Lecture sale', 'Non répétable', 'Fantôme', 'Remarque'], [
          ['`READ_UNCOMMITTED`', 'possible', 'possible', 'possible', 'presque jamais utilisé'],
          ['`READ_COMMITTED`', 'empêchée', 'possible', 'possible', 'défaut de PostgreSQL, Oracle et SQL Server'],
          ['`REPEATABLE_READ`', 'empêchée', 'empêchée', 'possible selon la base', 'défaut de MySQL (InnoDB)'],
          ['`SERIALIZABLE`', 'empêchée', 'empêchée', 'empêchée', 'le plus sûr, le plus lent : des transactions peuvent échouer et doivent être rejouées'],
        ]),
        code(java`
connection.setTransactionIsolation(Connection.TRANSACTION_REPEATABLE_READ);

// Avec Spring
@Transactional(isolation = Isolation.REPEATABLE_READ)
public void reserveSeat(String flightId, String seat) { }`),
        h('Éviter les mises à jour perdues'),
        table(['Stratégie', 'Principe', 'Exemple'], [
          ['**Verrou pessimiste**', 'verrouiller la ligne à la lecture : les autres attendent', '`SELECT … FOR UPDATE`, ou `@Lock(PESSIMISTIC_WRITE)` en JPA'],
          ['**Verrou optimiste**', 'une colonne `version` ; la mise à jour échoue si la version a changé entre la lecture et l’écriture', '`@Version private long version;` en JPA → `OptimisticLockException`'],
          ['**Mise à jour atomique**', 'faire le calcul dans la requête elle-même', '`UPDATE products SET stock = stock - 1 WHERE id = ? AND stock > 0`'],
        ]),
        analogy('Le verrou **pessimiste** est une salle de réunion fermée à clé : un seul occupant à la fois, les autres attendent devant la porte. Le verrou **optimiste** est un document partagé avec un numéro de version : tout le monde travaille en même temps, et celui qui enregistre une version périmée doit recharger et recommencer.'),
      ],
    },
    {
      id: 's8',
      title: 'Opérations avancées sur les fichiers',
      blocks: [
        table(['Méthode', 'Rôle', 'Options utiles'], [
          ['`Files.copy(src, dst, options…)`', 'copier', '`REPLACE_EXISTING`, `COPY_ATTRIBUTES`'],
          ['`Files.move(src, dst, options…)`', 'déplacer ou renommer', '`ATOMIC_MOVE` : déplacement tout ou rien'],
          ['`Files.createTempFile(prefix, suffix)`', 'fichier temporaire au nom unique', ''],
          ['`Files.newBufferedWriter(path, options…)`', 'écrire progressivement', '`CREATE`, `APPEND`, `TRUNCATE_EXISTING`, `CREATE_NEW`'],
          ['`Files.list(dir)`', 'contenu d’un dossier (un niveau)', 'Stream à fermer'],
          ['`Files.walk(dir, profondeur)`', 'arborescence complète', 'Stream à fermer'],
          ['`Files.newDirectoryStream(dir, "*.csv")`', 'filtrer avec un motif « glob »', ''],
          ['`Files.getLastModifiedTime(path)`, `size`, `isReadable`', 'attributs', ''],
        ]),
        h('Écrire un fichier de façon sûre'),
        code(java`
// Écrire dans un fichier temporaire, puis le renommer : les lecteurs ne voient
// jamais un fichier à moitié écrit, même si l'application plante pendant l'écriture.
Path target = Path.of("exports", "catalogue.json");
Path temp = Files.createTempFile(target.getParent(), "catalogue-", ".tmp");
try (BufferedWriter writer = Files.newBufferedWriter(temp, StandardCharsets.UTF_8)) {
    writer.write(json);
}
Files.move(temp, target, StandardCopyOption.REPLACE_EXISTING, StandardCopyOption.ATOMIC_MOVE);`),
        h('Le motif glob'),
        table(['Motif', 'Correspond à'], [
          ['`*.csv`', 'tous les fichiers `.csv` du dossier'],
          ['`**/*.pdf`', 'tous les `.pdf` de l’arborescence (avec `PathMatcher`)'],
          ['`facture-202?-*.pdf`', '`?` = un caractère, `*` = n’importe quelle suite'],
          ['`*.{jpg,png}`', 'plusieurs extensions'],
        ]),
        pitfall('Ne construisez jamais un chemin à partir d’une saisie utilisateur sans contrôle : `Path.of("uploads").resolve(userInput)` avec `userInput = "../../etc/passwd"` sort du dossier prévu (attaque par traversée de répertoire). Normalisez avec `normalize()` et vérifiez que le résultat `startsWith` le dossier autorisé.'),
      ],
    },
    {
      id: 's9',
      title: 'JSON avec Jackson',
      blocks: [
        p('Les API REST échangent du JSON. Dans l’écosystème Java, la bibliothèque **Jackson** (intégrée à Spring Boot) convertit les objets en JSON et inversement.'),
        code(java`
ObjectMapper mapper = new ObjectMapper()
        .registerModule(new JavaTimeModule())                         // LocalDate, Instant… (Spring Boot le fait)
        .disable(SerializationFeature.WRITE_DATES_AS_TIMESTAMPS)       // dates au format ISO "2026-11-29"
        .disable(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES);   // tolérer les champs inconnus

public record OrderDto(
        String id,
        @JsonProperty("customer_id") String customerId,      // nom différent dans le JSON
        BigDecimal total,
        LocalDate createdOn,
        @JsonIgnore String internalNote) { }                  // jamais exposé

String json = mapper.writeValueAsString(order);              // objet -> JSON
OrderDto parsed = mapper.readValue(json, OrderDto.class);    // JSON -> objet
List<OrderDto> list = mapper.readValue(jsonArray, new TypeReference<List<OrderDto>>() { });`),
        table(['Annotation', 'Rôle'], [
          ['`@JsonProperty("nom")`', 'nom du champ dans le JSON'],
          ['`@JsonIgnore`', 'exclure un champ'],
          ['`@JsonInclude(Include.NON_NULL)`', 'ne pas écrire les champs `null`'],
          ['`@JsonFormat(pattern = "dd/MM/yyyy")`', 'format d’une date'],
          ['`@JsonCreator`', 'constructeur ou fabrique à utiliser pour désérialiser'],
          ['`@JsonIgnoreProperties(ignoreUnknown = true)`', 'tolérer les champs inconnus pour une classe'],
        ]),
        list([
          'Les **records** sont pris en charge directement : ce sont les DTO idéaux.',
          '`new TypeReference<List<OrderDto>>() { }` contourne l’effacement de type (module 9) : c’est une classe anonyme qui garde l’information générique.',
          'Sérialiser une entité JPA avec des relations bidirectionnelles provoque une récursion infinie : exposez des DTO.',
        ]),
        tip('`BigDecimal` est sérialisé en nombre JSON (`19.99`). Les clients JavaScript lisent les nombres en `double` : pour des montants exacts, certaines API préfèrent les envoyer en centimes entiers ou en chaînes de caractères.'),
      ],
    },
  ],
  keyPoints: [
    '`Path.of`, `Files.readAllLines`, `Files.writeString`, `Files.createDirectories` ; précisez l’encodage.',
    '`Files.lines` et `Files.walk` doivent être fermés : try-with-resources.',
    'Octets : `InputStream`/`OutputStream` ; caractères : `Reader`/`Writer` ; toujours avec un tampon.',
    'Sérialisation : `Serializable`, `serialVersionUID`, `transient` ; préférez JSON pour les échanges.',
    'JDBC : `DataSource`, `Connection`, `PreparedStatement`, `ResultSet` ; index à partir de 1.',
    'Toujours `PreparedStatement` contre l’injection SQL.',
    'Transactions : `setAutoCommit(false)`, `commit`, `rollback` ; propriétés ACID.',
    'Modules : `module-info.java` avec `requires`, `exports`, `opens`.',
    'Isolation : lectures sales, non répétables, fantômes ; READ_COMMITTED (défaut courant) à SERIALIZABLE ; verrous pessimiste et optimiste (`@Version`).',
    'Écriture sûre : fichier temporaire puis `Files.move(..., ATOMIC_MOVE)` ; se protéger de la traversée de répertoire.',
    'Jackson : `ObjectMapper`, `JavaTimeModule`, `@JsonProperty`, `@JsonIgnore`, `TypeReference` ; exposer des DTO, pas des entités.',
  ],
  sources: [
    { label: 'Oracle — File I/O (NIO.2) (tutoriel officiel)', url: 'https://docs.oracle.com/javase/tutorial/essential/io/fileio.html' },
    { label: 'Java SE 21 API — java.nio.file.Files', url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/file/Files.html' },
    { label: 'Oracle — JDBC Basics (tutoriel officiel)', url: 'https://docs.oracle.com/javase/tutorial/jdbc/basics/index.html' },
    { label: 'OWASP — SQL Injection Prevention Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html' },
    { label: 'JEP 261 — Module System', url: 'https://openjdk.org/jeps/261' },
    { label: 'JEP 400 — UTF-8 by Default', url: 'https://openjdk.org/jeps/400' },
  ],
};
