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
