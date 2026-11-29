import { p, list, java } from '../blocks.js';
import { twoVersions, utilityClass } from './template.js';

/* ---------- p25 : tampon circulaire borné ---------- */

const recentEvents = twoVersions(java`
package problems.jvm;

import java.util.ArrayList;
import java.util.List;

/**
 * Garde en mémoire les N derniers événements reçus (pour un écran « activité récente »),
 * sans jamais grossir : un tampon circulaire, au lieu d'une liste qui fuit.
 *
 * Règles :
 * - la capacité est strictement positive ;
 * - quand le tampon est plein, un nouvel événement remplace le plus ancien ;
 * - snapshot() renvoie les événements du plus ancien au plus récent, dans une nouvelle liste ;
 * - totalReceived() compte tous les événements reçus depuis la création ;
 * - un événement null est refusé (IllegalArgumentException).
 *
 * @param <T> type des événements
 */
public class RecentEvents<T> {

    // TODO : déclarez les champs (un tableau de taille fixe suffit)

    /** @throws IllegalArgumentException si capacity n'est pas strictement positive */
    public RecentEvents(int capacity) {
{{constructor}}
    }

    public void add(T event) {
{{add}}
    }

    public int size() {
{{size}}
    }

    public int capacity() {
{{capacity}}
    }

    public long totalReceived() {
{{total}}
    }

    public List<T> snapshot() {
{{snapshot}}
    }

    /** Affiche les résultats des exemples : comparez-les avec la sortie attendue sur la plateforme. */
    public static void main(String[] args) {
        RecentEvents<String> activity = new RecentEvents<>(3);
        activity.add("connexion");
        activity.add("commande CMD-1");
        System.out.println(activity.snapshot());
        activity.add("paiement CMD-1");
        activity.add("expédition CMD-1");
        System.out.println(activity.snapshot());
        for (int i = 0; i < 1_000_000; i++) {
            activity.add("événement " + i);
        }
        System.out.println(activity.size() + " " + activity.totalReceived());
    }
}
`, {
  constructor: java`
if (capacity <= 0) {
    throw new IllegalArgumentException("La capacité doit être strictement positive : " + capacity);
}
this.buffer = new Object[capacity];`,
  add: java`
if (event == null) {
    throw new IllegalArgumentException("Événement manquant");
}
buffer[next] = event;
next = (next + 1) % buffer.length;
if (size < buffer.length) {
    size++;
}
total++;`,
  size: 'return size;',
  capacity: 'return buffer.length;',
  total: 'return total;',
  snapshot: java`
List<T> result = new ArrayList<>(size);
int start = (next - size + buffer.length) % buffer.length;
for (int i = 0; i < size; i++) {
    @SuppressWarnings("unchecked")
    T event = (T) buffer[(start + i) % buffer.length];
    result.add(event);
}
return result;`,
});
recentEvents.solution = recentEvents.solution.replace(
  '    // TODO : déclarez les champs (un tableau de taille fixe suffit)',
  '    private final Object[] buffer;\n    private int next;\n    private int size;\n    private long total;',
);

/* ---------- p26 : compteur de vues thread-safe ---------- */

const pageViews = twoVersions(java`
package problems.concurrency;

import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.LongAdder;

/**
 * Compte les pages vues d'un site. recordView est appelée en même temps par
 * des dizaines de threads (un par requête HTTP) : aucune vue ne doit être perdue.
 */
public class PageViewCounter {

    // TODO : déclarez les champs (pensez aux collections concurrentes)

    /**
     * Enregistre une vue.
     * @throws IllegalArgumentException si page est null ou vide
     */
    public void recordView(String page) {
{{record}}
    }

    /** @return le nombre de vues de la page (0 si jamais vue) */
    public long views(String page) {
{{views}}
    }

    /** @return le nombre total de vues, toutes pages confondues */
    public long totalViews() {
{{total}}
    }

    /** @return les n pages les plus vues, de la plus vue à la moins vue ; à égalité, par ordre alphabétique */
    public List<String> topPages(int n) {
{{top}}
    }

    /** Affiche les résultats des exemples : comparez-les avec la sortie attendue sur la plateforme. */
    public static void main(String[] args) {
        PageViewCounter counter = new PageViewCounter();
        try (ExecutorService pool = Executors.newFixedThreadPool(8)) {
            for (int i = 0; i < 30_000; i++) {
                String page = i % 3 == 0 ? "/produits" : "/accueil";
                pool.submit(() -> counter.recordView(page));
            }
        }
        System.out.println(counter.views("/accueil"));
        System.out.println(counter.views("/produits"));
        System.out.println(counter.totalViews());
        System.out.println(counter.topPages(1));
    }
}
`, {
  record: java`
if (page == null || page.isBlank()) {
    throw new IllegalArgumentException("Page manquante");
}
viewsByPage.computeIfAbsent(page, p -> new LongAdder()).increment();`,
  views: java`
LongAdder adder = viewsByPage.get(page);
return adder == null ? 0 : adder.sum();`,
  total: java`
long total = 0;
for (LongAdder adder : viewsByPage.values()) {
    total += adder.sum();
}
return total;`,
  top: java`
return viewsByPage.entrySet().stream()
        .map(e -> Map.entry(e.getKey(), e.getValue().sum()))
        .sorted(Map.Entry.<String, Long>comparingByValue(Comparator.reverseOrder())
                .thenComparing(Map.Entry.comparingByKey()))
        .limit(n)
        .map(Map.Entry::getKey)
        .toList();`,
});
pageViews.solution = pageViews.solution.replace(
  '    // TODO : déclarez les champs (pensez aux collections concurrentes)',
  '    private final ConcurrentHashMap<String, LongAdder> viewsByPage = new ConcurrentHashMap<>();',
);

/* ---------- p27 : devis de transporteurs en parallèle ---------- */

const quotes = utilityClass({
  pkg: 'problems.concurrency',
  imports: [
    'java.time.Duration',
    'java.util.List',
    'java.util.OptionalLong',
    'java.util.concurrent.Callable',
    'java.util.concurrent.CancellationException',
    'java.util.concurrent.ExecutionException',
    'java.util.concurrent.ExecutorService',
    'java.util.concurrent.Executors',
    'java.util.concurrent.Future',
    'java.util.concurrent.TimeUnit',
  ],
  doc: 'Interroge plusieurs transporteurs EN PARALLÈLE et garde le devis le moins cher.',
  name: 'ShippingQuotes',
  methods: [{
    doc: java`
Lance tous les appels en parallèle sur un pool de « threads » threads.
- Un transporteur qui échoue (exception) est ignoré.
- Un transporteur qui ne répond pas avant le délai « timeout » est ignoré (et sa tâche annulée).
- Le pool est toujours arrêté avant de rendre la main.

@param carriers appels aux transporteurs ; chacun renvoie un prix en centimes
@return le prix le plus bas parmi les réponses obtenues, ou vide si aucune
@throws IllegalArgumentException si threads est inférieur à 1
@throws InterruptedException si le thread appelant est interrompu pendant l'attente`,
    signature: 'public static OptionalLong cheapest(List<Callable<Long>> carriers, int threads, Duration timeout) throws InterruptedException',
    body: java`
if (threads < 1) {
    throw new IllegalArgumentException("Au moins un thread est nécessaire");
}
if (carriers.isEmpty()) {
    return OptionalLong.empty();
}
ExecutorService pool = Executors.newFixedThreadPool(threads);
try {
    List<Future<Long>> futures = pool.invokeAll(carriers, timeout.toMillis(), TimeUnit.MILLISECONDS);
    long best = Long.MAX_VALUE;
    boolean found = false;
    for (Future<Long> future : futures) {
        try {
            long price = future.get();
            if (price < best) {
                best = price;
            }
            found = true;
        } catch (ExecutionException | CancellationException e) {
            // transporteur en erreur ou trop lent : on l'ignore
        }
    }
    return found ? OptionalLong.of(best) : OptionalLong.empty();
} finally {
    pool.shutdownNow();
}`,
  }],
  main: java`
List<Callable<Long>> carriers = List.of(
        () -> { Thread.sleep(100); return 4_900L; },
        () -> { Thread.sleep(150); return 3_900L; },
        () -> { throw new IllegalStateException("API indisponible"); },
        () -> { Thread.sleep(5_000); return 100L; });
long start = System.nanoTime();
OptionalLong best = cheapest(carriers, 4, Duration.ofMillis(800));
long elapsedMs = (System.nanoTime() - start) / 1_000_000;
System.out.println(best.getAsLong());
System.out.println(elapsedMs < 2_000 ? "rapide" : "trop lent");
System.out.println(cheapest(List.of(), 2, Duration.ofSeconds(1)).isPresent());`,
  mainThrows: 'InterruptedException',
});

/* ---------- p28 : export CSV ---------- */

const saleRow = java`
package problems.io;

/**
 * Une ligne à exporter. Fichier fourni : ne le modifiez pas.
 *
 * @param orderId identifiant de la commande
 * @param customer nom du client
 * @param amountCents montant en centimes
 */
public record SaleRow(String orderId, String customer, long amountCents) {
}
`;

const csvExporter = utilityClass({
  pkg: 'problems.io',
  imports: [
    'java.io.IOException',
    'java.math.BigDecimal',
    'java.nio.charset.StandardCharsets',
    'java.nio.file.Files',
    'java.nio.file.Path',
    'java.util.ArrayList',
    'java.util.List',
    'java.util.Locale',
  ],
  doc: 'Exporte des ventes dans un fichier CSV pour le service comptable, puis relit le total.',
  name: 'CsvSalesExporter',
  fields: 'public static final String HEADER = "orderId;customer;amount";',
  methods: [
    {
      doc: java`
Écrit le fichier, en UTF-8 :
- les dossiers parents manquants sont créés ;
- la première ligne est HEADER ;
- chaque vente donne une ligne "orderId;customer;amount", où amount est en unités avec
  exactement deux décimales et un point ("1999" centimes donne "19.99") ;
- dans le nom du client, chaque ";" est remplacé par "," pour ne pas casser le format ;
- un fichier existant est remplacé.`,
      signature: 'public static void write(Path file, List<SaleRow> rows) throws IOException',
      body: java`
if (file.getParent() != null) {
    Files.createDirectories(file.getParent());
}
List<String> lines = new ArrayList<>();
lines.add(HEADER);
for (SaleRow row : rows) {
    String customer = row.customer().replace(';', ',');
    String amount = String.format(Locale.ROOT, "%d.%02d", row.amountCents() / 100, Math.abs(row.amountCents() % 100));
    if (row.amountCents() < 0 && row.amountCents() > -100) {
        amount = "-" + amount;
    }
    lines.add(row.orderId() + ";" + customer + ";" + amount);
}
Files.write(file, lines, StandardCharsets.UTF_8);`,
    },
    {
      doc: java`
Relit un fichier produit par write et renvoie la somme des montants, en centimes.
@throws java.nio.file.NoSuchFileException si le fichier n'existe pas`,
      signature: 'public static long readTotalCents(Path file) throws IOException',
      body: java`
List<String> lines = Files.readAllLines(file, StandardCharsets.UTF_8);
long total = 0;
for (String line : lines.subList(1, lines.size())) {
    String amount = line.substring(line.lastIndexOf(';') + 1);
    total += new BigDecimal(amount).movePointRight(2).longValueExact();
}
return total;`,
    },
  ],
  main: java`
Path file = Files.createTempDirectory("exports").resolve("2026/11/ventes.csv");
write(file, List.of(
        new SaleRow("CMD-1", "Salma El Idrissi", 125_000),
        new SaleRow("CMD-2", "Omar; Tazi", 1_999),
        new SaleRow("CMD-3", "Nadia Berrada", 5)));
Files.readAllLines(file).forEach(System.out::println);
System.out.println(readTotalCents(file));`,
  mainThrows: 'IOException',
});

/* ---------- p29 : service de notification ---------- */

const channel = java`
package problems.design;

/**
 * Un canal de notification (e-mail, SMS, push…). Fichier fourni : ne le modifiez pas.
 */
public interface NotificationChannel {

    /** @return le nom du canal : "email", "sms", "push"… */
    String name();

    /** Envoie le message ; peut lever une RuntimeException si le prestataire échoue. */
    void send(String recipient, String message);
}
`;

const userRecord = java`
package problems.design;

/**
 * Un destinataire. Fichier fourni : ne le modifiez pas.
 *
 * @param preferredChannel nom du canal préféré, par exemple "sms" ; peut être null
 */
public record User(String id, String email, String phone, String preferredChannel) {
}
`;

const failed = java`
package problems.design;

/** Levée quand aucun canal n'a pu envoyer le message. Fichier fourni : ne le modifiez pas. */
public class NotificationFailedException extends RuntimeException {

    public NotificationFailedException(String message, Throwable cause) {
        super(message, cause);
    }
}
`;

const notificationDemo = java`
package problems.design;

import java.util.List;

/**
 * Démonstration avec de faux canaux qui affichent les envois. Fichier fourni : ne le modifiez pas.
 */
public class NotificationDemo {

    record ConsoleChannel(String name, boolean broken) implements NotificationChannel {
        @Override
        public void send(String recipient, String message) {
            if (broken) {
                throw new IllegalStateException(name + " indisponible");
            }
            System.out.println("[" + name + "] " + recipient + " : " + message);
        }
    }

    public static void main(String[] args) {
        NotificationService service = new NotificationService(List.of(
                new ConsoleChannel("email", false),
                new ConsoleChannel("sms", false),
                new ConsoleChannel("push", true)));

        User salma = new User("U-1", "salma@shop.ma", "+212600000001", "sms");
        User omar = new User("U-2", "omar@shop.ma", "+212600000002", "push");
        User nadia = new User("U-3", "nadia@shop.ma", null, "fax");

        System.out.println(service.send(salma, "Votre colis arrive demain"));
        System.out.println(service.send(omar, "Votre facture est disponible"));
        System.out.println(service.send(nadia, "Bienvenue"));
    }
}
`;

const notificationService = twoVersions(java`
package problems.design;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Envoie un message à un utilisateur par son canal préféré.
 * Le service ne connaît aucun prestataire concret : il reçoit des NotificationChannel
 * (inversion des dépendances), ce qui permet de le tester avec de faux canaux.
 *
 * Règles :
 * - le constructeur refuse une liste null ou vide, et deux canaux de même nom (IllegalArgumentException) ;
 * - le destinataire est le téléphone pour le canal "sms", l'e-mail pour tous les autres ;
 * - si le canal préféré n'existe pas (ou est null), on utilise "email" ;
 * - si le canal choisi lève une RuntimeException, on réessaie une fois avec "email" (s'il n'était pas déjà le canal choisi) ;
 * - si l'envoi est impossible (pas de canal "email" disponible, ou "email" échoue aussi),
 *   on lève une NotificationFailedException qui conserve la dernière erreur comme cause (ou null s'il n'y en a pas).
 */
public class NotificationService {

    // TODO : déclarez les champs

    public NotificationService(List<NotificationChannel> channels) {
{{constructor}}
    }

    /** @return le nom du canal qui a réellement envoyé le message */
    public String send(User user, String message) {
{{send}}
    }
}
`, {
  constructor: java`
if (channels == null || channels.isEmpty()) {
    throw new IllegalArgumentException("Au moins un canal est requis");
}
for (NotificationChannel channel : channels) {
    if (this.channels.putIfAbsent(channel.name(), channel) != null) {
        throw new IllegalArgumentException("Canal en double : " + channel.name());
    }
}`,
  send: java`
String preferred = user.preferredChannel() != null && channels.containsKey(user.preferredChannel())
        ? user.preferredChannel()
        : EMAIL;
RuntimeException lastError = null;
try {
    return deliver(preferred, user, message);
} catch (RuntimeException e) {
    lastError = e;
}
if (!preferred.equals(EMAIL) && channels.containsKey(EMAIL)) {
    try {
        return deliver(EMAIL, user, message);
    } catch (RuntimeException e) {
        lastError = e;
    }
}
throw new NotificationFailedException("Impossible de notifier " + user.id(), lastError);`,
});
notificationService.solution = notificationService.solution
  .replace('    // TODO : déclarez les champs', '    private static final String EMAIL = "email";\n\n    private final Map<String, NotificationChannel> channels = new HashMap<>();')
  .replace(/\n}\n$/, `

    private String deliver(String channelName, User user, String message) {
        NotificationChannel channel = channels.get(channelName);
        if (channel == null) {
            throw new IllegalStateException("Canal absent : " + channelName);
        }
        String recipient = "sms".equals(channelName) ? user.phone() : user.email();
        channel.send(recipient, message);
        return channelName;
    }
}
`);

export default [
  {
    id: 'p25',
    number: 25,
    slug: 'recent-events',
    title: 'Tampon circulaire sans fuite mémoire',
    moduleId: 'm12',
    level: 'facile',
    packageName: 'problems.jvm',
    summary: 'Garder les N derniers événements dans un tableau de taille fixe au lieu d’une liste qui grossit sans fin.',
    statement: [
      p('L’écran « activité récente » d’un back-office affichait les événements stockés dans une `List` statique… qui grossissait à chaque requête jusqu’à l’`OutOfMemoryError`. Vous la remplacez par un **tampon circulaire** générique de taille fixe.'),
      list([
        'capacité strictement positive (`IllegalArgumentException` sinon) ;',
        '`add(event)` : quand le tampon est plein, le nouvel événement remplace le plus ancien ; `null` est refusé ;',
        '`snapshot()` : une nouvelle liste, du plus ancien au plus récent ;',
        '`size()`, `capacity()`, et `totalReceived()` qui compte tous les événements reçus.',
      ]),
    ],
    examples: [
      { input: 'capacité 3 : add a, b, c, d', output: 'snapshot() = [b, c, d]' },
      { input: '1 000 000 d’ajouts dans une capacité 3', output: 'size() = 3, mémoire constante' },
    ],
    constraints: ['`add` en O(1)', 'Mémoire O(capacité), quel que soit le nombre d’événements'],
    hints: [
      'Un tableau `Object[]` de taille fixe et un index `next` qui « boucle » grâce à `% capacity` suffisent.',
      'Gardez aussi le nombre d’éléments présents (`size`) : il augmente jusqu’à la capacité, puis reste constant.',
      'Le plus ancien élément se trouve à l’index `(next - size + capacity) % capacity`.',
    ],
    files: [{ name: 'RecentEvents.java', editable: true, ...recentEvents }],
    runClass: 'problems.jvm.RecentEvents',
    expectedOutput: [
      '[connexion, commande CMD-1]',
      '[commande CMD-1, paiement CMD-1, expédition CMD-1]',
      '3 1000004',
    ],
    testClass: 'problems.jvm.RecentEventsTest',
    complexity: '`add` : O(1). `snapshot` : O(capacité). Mémoire : O(capacité).',
    explanation: 'Un tableau de taille fixe garantit que la mémoire ne dépend pas du nombre d’événements reçus : les anciens éléments sont écrasés, donc plus référencés, et le ramasse-miettes peut les libérer. C’est la différence entre une structure bornée et une fuite mémoire.',
  },
  {
    id: 'p26',
    number: 26,
    slug: 'page-view-counter',
    title: 'Compteur de vues thread-safe',
    moduleId: 'm13',
    level: 'moyen',
    packageName: 'problems.concurrency',
    summary: 'Compter les vues de pages appelées par des dizaines de threads sans en perdre aucune.',
    statement: [
      p('Chaque requête HTTP d’un site e-commerce s’exécute dans son propre thread et appelle `recordView(page)`. La première version, avec une `HashMap<String, Integer>`, perdait des vues sous forte charge. Écrivez une version **thread-safe**.'),
      list([
        '`recordView(page)` : enregistre une vue ; `null` ou vide lève une `IllegalArgumentException` ;',
        '`views(page)` : le nombre de vues (0 si la page n’a jamais été vue) ;',
        '`totalViews()` : le total, toutes pages confondues ;',
        '`topPages(n)` : les `n` pages les plus vues, par ordre alphabétique en cas d’égalité.',
      ]),
    ],
    examples: [
      { input: '30 000 appels répartis sur 8 threads', output: 'views("/accueil") = 20000, aucune perte' },
      { input: 'views("/jamais-vue")', output: '0' },
    ],
    constraints: ['Aucun `synchronized` sur toute la méthode : la solution doit rester rapide sous forte charge'],
    hints: [
      'Une `HashMap` n’est pas faite pour les accès concurrents : utilisez une `ConcurrentHashMap`.',
      '`map.computeIfAbsent(page, p -> new LongAdder()).increment()` est sûr et très rapide sous contention.',
      'Pour `topPages`, transformez les entrées en paires (page, total) avant de trier.',
    ],
    files: [{ name: 'PageViewCounter.java', editable: true, ...pageViews }],
    runClass: 'problems.concurrency.PageViewCounter',
    expectedOutput: ['20000', '10000', '30000', '[/accueil]'],
    testClass: 'problems.concurrency.PageViewCounterTest',
    complexity: '`recordView` et `views` : O(1). `topPages` : O(k log k) pour k pages.',
    explanation: '`computeIfAbsent` sur une `ConcurrentHashMap` crée le compteur de façon atomique, même si deux threads découvrent la page en même temps. `LongAdder` répartit les incrémentations entre plusieurs cellules pour éviter la contention, puis les additionne à la lecture.',
  },
  {
    id: 'p27',
    number: 27,
    slug: 'shipping-quotes',
    title: 'Devis de transporteurs en parallèle',
    moduleId: 'm13',
    level: 'moyen',
    packageName: 'problems.concurrency',
    summary: 'Interroger plusieurs API en parallèle avec un ExecutorService, ignorer les échecs et les réponses trop lentes.',
    statement: [
      p('Au moment du paiement, le site affiche le transporteur le moins cher. Interroger les transporteurs l’un après l’autre prend trop de temps : vous les interrogez **en parallèle**.'),
      list([
        '`cheapest(carriers, threads, timeout)` lance tous les appels sur un pool de `threads` threads et renvoie le prix le plus bas ;',
        'un transporteur qui lève une exception est ignoré ; un transporteur qui ne répond pas avant `timeout` est ignoré et sa tâche est annulée ;',
        'si aucun ne répond, le résultat est un `OptionalLong` vide ; une liste vide donne aussi un résultat vide ;',
        '`threads < 1` lève une `IllegalArgumentException` ; le pool est **toujours** arrêté avant de rendre la main.',
      ]),
    ],
    examples: [
      { input: '4 transporteurs : 4900 (100 ms), 3900 (150 ms), erreur, 100 (5 s) ; délai 800 ms', output: '3900, en moins d’une seconde' },
    ],
    constraints: ['Les appels doivent réellement s’exécuter en parallèle'],
    hints: [
      '`pool.invokeAll(tâches, délai, unité)` attend toutes les réponses, ou annule celles qui dépassent le délai.',
      '`future.get()` lève une `ExecutionException` si la tâche a échoué et une `CancellationException` si elle a été annulée.',
      'Arrêtez le pool dans un `finally` avec `shutdownNow()` pour interrompre les tâches encore en cours.',
    ],
    files: [{ name: 'ShippingQuotes.java', editable: true, ...quotes }],
    runClass: 'problems.concurrency.ShippingQuotes',
    expectedOutput: ['3900', 'rapide', 'false'],
    testClass: 'problems.concurrency.ShippingQuotesTest',
    complexity: 'Durée totale : celle de l’appel le plus lent, bornée par le délai, au lieu de la somme des appels.',
    explanation: '`invokeAll` avec un délai combine parallélisme et protection contre les appels trop lents. Chaque `Future` est ensuite inspecté : les échecs et les annulations sont ignorés au lieu de faire échouer toute la recherche. Le `finally` garantit qu’aucun thread du pool ne reste vivant.',
  },
  {
    id: 'p28',
    number: 28,
    slug: 'csv-sales-exporter',
    title: 'Export CSV pour la comptabilité',
    moduleId: 'm14',
    level: 'moyen',
    packageName: 'problems.io',
    summary: 'Écrire et relire un fichier CSV avec java.nio.file : dossiers, encodage, format des montants indépendant de la langue.',
    statement: [
      p('Chaque mois, le service comptable reçoit un fichier CSV des ventes. Le fichier doit être lisible quel que soit le poste qui l’a produit : même encodage, même séparateur décimal.'),
      list([
        '`write(file, rows)` : crée les dossiers manquants, écrit en UTF-8 l’en-tête `orderId;customer;amount`, puis une ligne par vente ; un fichier existant est remplacé ;',
        'le montant est écrit en unités avec exactement deux décimales et un **point** (1999 centimes donne `19.99`, 5 centimes donne `0.05`) ;',
        'dans le nom du client, chaque `;` est remplacé par `,` pour ne pas casser le format ;',
        '`readTotalCents(file)` relit le fichier et renvoie la somme des montants en centimes ; un fichier absent lève une `NoSuchFileException`.',
      ]),
    ],
    examples: [
      { input: 'new SaleRow("CMD-2", "Omar; Tazi", 1999)', output: 'CMD-2;Omar, Tazi;19.99' },
      { input: 'readTotalCents(fichier de 3 ventes)', output: '127004' },
    ],
    constraints: ['Aucune dépendance à la Locale de la machine', 'Pas de `double` pour les montants'],
    hints: [
      '`Files.createDirectories(file.getParent())` crée toute l’arborescence, sans erreur si elle existe déjà.',
      'Formatez les centimes sans `double` : partie entière `cents / 100`, partie décimale `cents % 100` sur deux chiffres.',
      'Pour relire, `new BigDecimal("19.99").movePointRight(2).longValueExact()` redonne 1999.',
    ],
    files: [
      { name: 'CsvSalesExporter.java', editable: true, ...csvExporter },
      { name: 'SaleRow.java', editable: false, skeleton: saleRow, solution: saleRow },
    ],
    runClass: 'problems.io.CsvSalesExporter',
    expectedOutput: [
      'orderId;customer;amount',
      'CMD-1;Salma El Idrissi;1250.00',
      'CMD-2;Omar, Tazi;19.99',
      'CMD-3;Nadia Berrada;0.05',
      '127004',
    ],
    testClass: 'problems.io.CsvSalesExporterTest',
    complexity: 'Temps et mémoire O(n) pour n ventes.',
    explanation: 'L’API `java.nio.file` gère les dossiers et l’encodage en une ligne chacun. Formater les montants à partir des centimes, sans `double` ni Locale, garantit un fichier identique sur toutes les machines. `BigDecimal` relit les montants sans erreur d’arrondi.',
  },
  {
    id: 'p29',
    number: 29,
    slug: 'notification-service',
    title: 'Service de notification découplé',
    moduleId: 'm15',
    level: 'moyen',
    packageName: 'problems.design',
    summary: 'Appliquer l’inversion des dépendances : un service qui choisit un canal, gère les pannes et se teste avec de faux canaux.',
    statement: [
      p('Une application doit prévenir ses utilisateurs par e-mail, SMS ou notification push, selon leur préférence. Le `NotificationService` ne doit dépendre d’aucun prestataire concret : il reçoit une liste de `NotificationChannel` (interface fournie).'),
      list([
        'le constructeur refuse une liste `null` ou vide, et deux canaux de même nom ;',
        'le destinataire est le téléphone pour `sms`, l’e-mail pour tous les autres canaux ;',
        'si le canal préféré n’existe pas, on utilise `email` ;',
        'si le canal choisi lève une `RuntimeException`, on réessaie une fois avec `email` ;',
        'si rien ne fonctionne, on lève une `NotificationFailedException` (fournie) qui conserve la dernière erreur comme cause ;',
        '`send` renvoie le nom du canal qui a réellement envoyé le message.',
      ]),
    ],
    examples: [
      { input: 'préférence "sms", canal sms disponible', output: '"sms", envoyé au téléphone' },
      { input: 'préférence "push", canal push en panne', output: '"email" (repli)' },
      { input: 'préférence "fax" (inconnu)', output: '"email"' },
    ],
    constraints: ['Aucune classe concrète de canal dans `NotificationService`'],
    hints: [
      'Indexez les canaux par nom dans une `Map<String, NotificationChannel>` ; `putIfAbsent` détecte les doublons.',
      'Une méthode privée `deliver(channelName, user, message)` évite de dupliquer le choix du destinataire.',
      'Dans les tests, un faux canal est une petite classe (ou un record) qui enregistre les messages reçus ou lève une exception.',
    ],
    files: [
      { name: 'NotificationService.java', editable: true, ...notificationService },
      { name: 'NotificationChannel.java', editable: false, skeleton: channel, solution: channel },
      { name: 'User.java', editable: false, skeleton: userRecord, solution: userRecord },
      { name: 'NotificationFailedException.java', editable: false, skeleton: failed, solution: failed },
      { name: 'NotificationDemo.java', editable: false, skeleton: notificationDemo, solution: notificationDemo },
    ],
    runClass: 'problems.design.NotificationDemo',
    expectedOutput: [
      '[sms] +212600000001 : Votre colis arrive demain',
      'sms',
      '[email] omar@shop.ma : Votre facture est disponible',
      'email',
      '[email] nadia@shop.ma : Bienvenue',
      'email',
    ],
    testClass: 'problems.design.NotificationServiceTest',
    complexity: 'Choix du canal : O(1).',
    explanation: 'Le service ne dépend que de l’interface `NotificationChannel` : on peut ajouter un canal WhatsApp sans le modifier (ouvert/fermé), et le tester avec de faux canaux sans envoyer un seul vrai SMS. C’est exactement ce que fait Spring en injectant toutes les implémentations d’une interface dans une `List`.',
  },
];
