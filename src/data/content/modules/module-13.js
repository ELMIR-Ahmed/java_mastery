import { p, code, output, analogy, pitfall, tip, note, list, table, h, java } from '../blocks.js';

/** Module 13 — Concurrence. */
export default {
  id: 'm13',
  number: 13,
  title: 'Concurrence',
  summary: 'Threads, conditions de course, visibilité, synchronized et verrous, classes atomiques, collections concurrentes, ExecutorService, CompletableFuture et virtual threads.',
  duration: '2 h',
  sections: [
    {
      id: 's1',
      title: 'Threads : les bases',
      blocks: [
        p('Un **thread** est un fil d’exécution indépendant au sein d’un processus. Tous les threads d’une application partagent le même **tas**, mais chacun a sa propre **pile** (module 12). Un serveur web traite chaque requête HTTP dans un thread différent : c’est pour cela que la concurrence concerne tous les développeurs backend.'),
        code(java`
Runnable task = () -> System.out.println("Envoi des e-mails dans " + Thread.currentThread().getName());

Thread worker = new Thread(task, "mailer-1");
worker.start();          // crée un NOUVEAU thread qui exécute task.run()
worker.join();           // attend la fin du thread

// worker.run();         // PIÈGE : exécute run() dans le thread courant, aucun nouveau thread`),
        table(['État', 'Signification'], [
          ['`NEW`', 'créé, pas encore démarré'],
          ['`RUNNABLE`', 'en cours d’exécution ou prêt à l’être'],
          ['`BLOCKED`', 'attend un verrou `synchronized`'],
          ['`WAITING` / `TIMED_WAITING`', 'attend un signal (`join`, `wait`) ou une durée (`sleep`)'],
          ['`TERMINATED`', 'terminé'],
        ]),
        list([
          '`start()` ne peut être appelé qu’**une fois** : un second appel lève une `IllegalThreadStateException`.',
          '`Thread.sleep(ms)` met le thread courant en pause sans libérer les verrous qu’il détient.',
          '`interrupt()` demande poliment l’arrêt : le thread reçoit une `InterruptedException` s’il dort ou attend, et doit la gérer.',
        ]),
        pitfall('Attraper `InterruptedException` sans rien faire efface la demande d’arrêt. La bonne pratique : propager l’exception, ou restaurer le statut avec `Thread.currentThread().interrupt();`.'),
      ],
    },
    {
      id: 's2',
      title: 'Les deux problèmes : course et visibilité',
      blocks: [
        h('La condition de course (race condition)'),
        code(java`
public class PageViewCounter {
    private int views = 0;

    public void increment() {
        views++;        // PAS atomique : lire views, ajouter 1, écrire views
    }
}
// 2 threads × 10 000 appels à increment() : résultat souvent inférieur à 20 000`),
        output(`
Thread A : lit views = 41
Thread B : lit views = 41
Thread A : écrit 42
Thread B : écrit 42        ← une visite perdue`, 'Ce qui se passe'),
        analogy('Deux caissiers mettent à jour le même registre de stock sur papier. Les deux lisent « 41 », ajoutent chacun une vente, et écrivent « 42 ». Une vente a disparu. Il faut qu’un seul caissier à la fois puisse tenir le stylo : c’est le rôle d’un verrou.'),
        h('La visibilité'),
        p('Chaque cœur de processeur peut garder une copie d’une variable dans son cache. Sans synchronisation, rien ne garantit qu’un thread **voie** la modification faite par un autre.'),
        code(java`
public class ImportJob implements Runnable {
    private volatile boolean stopRequested = false;   // sans volatile, la boucle peut ne jamais s'arrêter

    public void stop() { stopRequested = true; }

    @Override
    public void run() {
        while (!stopRequested) {
            importNextBatch();
        }
    }
}`),
        table(['', '`volatile`', '`synchronized`'], [
          ['Visibilité des écritures', 'oui', 'oui'],
          ['Atomicité d’une séquence (lire-modifier-écrire)', 'non', 'oui'],
          ['Usage typique', 'drapeau d’arrêt, configuration publiée', 'compteur, invariant entre plusieurs champs'],
        ]),
        pitfall('`volatile int counter; counter++;` n’est **pas** thread-safe : `volatile` garantit la visibilité, pas l’atomicité de l’incrémentation. Utilisez `AtomicInteger` ou `synchronized`.'),
      ],
    },
    {
      id: 's3',
      title: 'synchronized, verrous et interblocages',
      blocks: [
        code(java`
public class Inventory {
    private final Map<String, Integer> stock = new HashMap<>();

    public synchronized void add(String sku, int quantity) {       // verrou : l'objet this
        stock.merge(sku, quantity, Integer::sum);
    }

    public boolean reserve(String sku, int quantity) {
        synchronized (this) {                                       // bloc synchronisé : même verrou
            int available = stock.getOrDefault(sku, 0);
            if (available < quantity) return false;
            stock.put(sku, available - quantity);                   // vérifier PUIS agir, sans interruption
            return true;
        }
    }
}`),
        list([
          'Chaque objet possède un **verrou intrinsèque**. Une méthode `synchronized` utilise celui de `this` ; une méthode `static synchronized`, celui de la classe.',
          'Les verrous sont **réentrants** : un thread qui détient déjà le verrou peut rappeler une autre méthode `synchronized` du même objet.',
          'Tous les accès (lectures comprises) à un état partagé doivent passer par le **même** verrou.',
        ]),
        h('ReentrantLock'),
        code(java`
private final ReentrantLock lock = new ReentrantLock();

public boolean tryTransfer(Account from, Account to, BigDecimal amount) throws InterruptedException {
    if (lock.tryLock(200, TimeUnit.MILLISECONDS)) {    // abandonne au lieu d'attendre indéfiniment
        try {
            from.debit(amount);
            to.credit(amount);
            return true;
        } finally {
            lock.unlock();                             // TOUJOURS dans un finally
        }
    }
    return false;
}`),
        h('L’interblocage (deadlock)'),
        code(java`
// Thread 1 : transfer(compteA, compteB)   Thread 2 : transfer(compteB, compteA)
void transfer(Account from, Account to, long amount) {
    synchronized (from) {
        synchronized (to) {          // T1 tient A et attend B ; T2 tient B et attend A : blocage éternel
            from.debit(amount);
            to.credit(amount);
        }
    }
}

// Correction : toujours prendre les verrous dans le même ordre global
void safeTransfer(Account from, Account to, long amount) {
    Account first = from.id().compareTo(to.id()) < 0 ? from : to;
    Account second = first == from ? to : from;
    synchronized (first) {
        synchronized (second) {
            from.debit(amount);
            to.credit(amount);
        }
    }
}`),
        analogy('Deux voitures à un carrefour étroit, chacune engagée à moitié et attendant que l’autre recule : personne ne bouge plus. La règle « on passe toujours par ordre alphabétique de plaque » évite la situation.'),
      ],
    },
    {
      id: 's4',
      title: 'Atomiques et collections concurrentes',
      blocks: [
        code(java`
AtomicInteger orderNumber = new AtomicInteger();
int next = orderNumber.incrementAndGet();                     // atomique, sans verrou (CAS matériel)

LongAdder requestCount = new LongAdder();                     // encore plus rapide sous forte contention
requestCount.increment();

ConcurrentHashMap<String, Long> viewsByPage = new ConcurrentHashMap<>();
viewsByPage.merge("/products/42", 1L, Long::sum);             // merge est atomique pour une clé

// PIÈGE : deux appels séparés ne forment pas une opération atomique
if (!viewsByPage.containsKey(page)) {                         // un autre thread peut insérer ici
    viewsByPage.put(page, 1L);
}`),
        table(['Classe', 'Usage'], [
          ['`AtomicInteger`, `AtomicLong`, `AtomicReference`', 'compteur ou référence partagée, opérations atomiques'],
          ['`LongAdder`', 'compteur très sollicité (métriques)'],
          ['`ConcurrentHashMap`', 'map partagée ; `merge`, `compute`, `computeIfAbsent` atomiques'],
          ['`CopyOnWriteArrayList`', 'beaucoup de lectures, rares écritures (liste de listeners)'],
          ['`BlockingQueue` (`ArrayBlockingQueue`, `LinkedBlockingQueue`)', 'producteur-consommateur'],
        ]),
        code(java`
BlockingQueue<Order> queue = new ArrayBlockingQueue<>(100);

// Producteur : le thread HTTP qui reçoit les commandes
queue.put(order);              // bloque si la file est pleine (contre-pression)

// Consommateur : le thread qui les envoie à l'entrepôt
Order next = queue.take();     // bloque si la file est vide`),
        pitfall('`Collections.synchronizedMap(map)` protège chaque appel, mais pas les séquences : itérer dessus sans bloc `synchronized` reste dangereux. Préférez `ConcurrentHashMap`, conçue pour la concurrence.'),
      ],
    },
    {
      id: 's5',
      title: 'ExecutorService et Future',
      blocks: [
        p('Créer un thread à la main pour chaque tâche coûte cher et ne se contrôle pas. On confie les tâches à un **pool de threads** via un `ExecutorService`.'),
        code(java`
try (ExecutorService pool = Executors.newFixedThreadPool(4)) {     // AutoCloseable depuis Java 19
    Future<BigDecimal> shipping = pool.submit(() -> shippingApi.quote(cart));   // Callable : renvoie une valeur
    Future<BigDecimal> taxes = pool.submit(() -> taxApi.compute(cart));

    BigDecimal total = cart.subtotal()
            .add(shipping.get(2, TimeUnit.SECONDS))     // bloque jusqu'au résultat, avec un délai maximal
            .add(taxes.get(2, TimeUnit.SECONDS));
}   // close() : refuse les nouvelles tâches et attend la fin des tâches en cours`),
        table(['Méthode', 'Rôle'], [
          ['`submit(Runnable | Callable)`', 'soumettre une tâche, obtenir un `Future`'],
          ['`invokeAll(tâches)`', 'soumettre une liste et attendre toutes les réponses'],
          ['`future.get(délai, unité)`', 'attendre le résultat ; `ExecutionException` si la tâche a échoué'],
          ['`shutdown()`', 'refuser les nouvelles tâches, finir les tâches en cours'],
          ['`awaitTermination(délai, unité)`', 'attendre la fin, avec un délai maximal'],
        ]),
        list([
          '`Runnable` ne renvoie rien et ne peut pas lever d’exception checked ; `Callable<V>` renvoie une valeur et peut en lever.',
          'Une exception levée dans la tâche est enveloppée dans une `ExecutionException` : la vraie cause est `e.getCause()`.',
          'Un pool qui n’est jamais arrêté garde ses threads vivants et empêche la JVM de s’arrêter.',
        ]),
        analogy('Un `ExecutorService` est une **équipe de livreurs** salariés : on dépose les colis au guichet (submit) et chacun prend le suivant dès qu’il est libre. Embaucher un livreur par colis (new Thread) serait lent et coûteux.'),
      ],
    },
    {
      id: 's6',
      title: 'CompletableFuture',
      blocks: [
        p('`CompletableFuture` (Java 8) permet d’enchaîner des traitements asynchrones **sans bloquer**, à la manière d’une promesse en JavaScript.'),
        code(java`
CompletableFuture<Customer> customer = CompletableFuture.supplyAsync(() -> customerApi.find(id), pool);
CompletableFuture<List<Order>> orders = CompletableFuture.supplyAsync(() -> orderApi.findByCustomer(id), pool);

CompletableFuture<Dashboard> dashboard = customer
        .thenCombine(orders, Dashboard::new)                    // combine deux résultats indépendants
        .thenApply(d -> d.withRecommendations(recoApi.top(5)))  // transforme le résultat
        .orTimeout(3, TimeUnit.SECONDS)                         // Java 9 : échoue si trop long
        .exceptionally(error -> Dashboard.degraded(id));        // valeur de repli en cas d'erreur

Dashboard result = dashboard.join();`),
        table(['Méthode', 'Rôle'], [
          ['`supplyAsync(supplier, executor)`', 'lancer un calcul asynchrone'],
          ['`thenApply(fonction)`', 'transformer le résultat (équivalent de `map`)'],
          ['`thenCompose(fonction)`', 'enchaîner un autre appel asynchrone (équivalent de `flatMap`)'],
          ['`thenCombine(autre, fonction)`', 'combiner deux résultats'],
          ['`allOf(...)` / `anyOf(...)`', 'attendre tous les résultats / le premier'],
          ['`exceptionally`, `handle`', 'gérer une erreur'],
        ]),
        tip('Passez toujours votre propre `Executor` à `supplyAsync` pour les appels réseau. Sans lui, les tâches s’exécutent dans le `ForkJoinPool.commonPool()`, partagé par toute l’application et dimensionné pour du calcul, pas pour attendre des réponses HTTP.'),
      ],
    },
    {
      id: 's7',
      title: 'Les virtual threads (Java 21)',
      blocks: [
        p('Un thread classique (**platform thread**) correspond à un thread du système d’exploitation : il coûte environ 1 Mo de pile, et on ne peut en créer que quelques milliers. Un **virtual thread** (JEP 444) est géré par la JVM : il coûte quelques kilo-octets, et on peut en créer des **millions**.'),
        code(java`
try (ExecutorService executor = Executors.newVirtualThreadPerTaskExecutor()) {
    for (String orderId : orderIds) {                       // 100 000 commandes ? aucun problème
        executor.submit(() -> invoiceApi.send(orderId));    // un virtual thread par tâche
    }
}

Thread.ofVirtual().name("audit-", 0).start(() -> audit.flush());`),
        p('Quand un virtual thread attend une entrée-sortie (réponse HTTP, requête SQL), la JVM le **détache** de son thread porteur, qui peut exécuter un autre virtual thread pendant ce temps. Le code reste écrit de façon simple et bloquante, mais il passe à l’échelle comme du code asynchrone.'),
        analogy('Les platform threads sont des **serveurs** dans un restaurant : chacun reste planté à côté de sa table pendant que le client lit la carte. Les virtual threads sont des **commandes** prises sur une tablette : un serveur passe de table en table et ne reste jamais immobile à attendre.'),
        list([
          '**Idéal** pour les tâches qui attendent des entrées-sorties : microservices, appels d’API, accès base de données.',
          '**Aucun gain** pour le calcul pur (CPU) : le nombre de cœurs ne change pas.',
          '**Ne les mettez pas dans un pool** : ils sont faits pour être créés à la demande, un par tâche.',
          'Spring Boot 3.2+ les active avec `spring.threads.virtual.enabled=true`.',
        ]),
        note('En Java 21, un virtual thread qui exécute un bloc `synchronized` pendant une entrée-sortie restait « épinglé » à son thread porteur. Java 24 (JEP 491) a levé cette limite.', 'Java moderne'),
      ],
    },
  ],
  keyPoints: [
    '`start()` crée un nouveau thread ; `run()` l’exécute dans le thread courant.',
    'Condition de course : `count++` n’est pas atomique ; visibilité : `volatile` ou synchronisation.',
    '`volatile` = visibilité ; `synchronized` = visibilité + atomicité.',
    'Interblocage : prendre les verrous toujours dans le même ordre ; `tryLock` avec délai.',
    '`AtomicInteger`, `LongAdder`, `ConcurrentHashMap.merge/compute` ; `BlockingQueue` pour producteur-consommateur.',
    '`ExecutorService` : pool de threads, `submit`, `Future.get` avec délai, toujours l’arrêter.',
    '`CompletableFuture` : `supplyAsync`, `thenApply`, `thenCompose`, `thenCombine`, `exceptionally`, avec son propre `Executor`.',
    'Virtual threads (Java 21) : des millions de threads légers pour les tâches d’entrées-sorties ; pas de pool.',
  ],
  sources: [
    { label: 'Oracle — Concurrency (tutoriel officiel)', url: 'https://docs.oracle.com/javase/tutorial/essential/concurrency/index.html' },
    { label: 'Java SE 21 API — package java.util.concurrent', url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/package-summary.html' },
    { label: 'Java SE 21 API — CompletableFuture', url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/CompletableFuture.html' },
    { label: 'JEP 444 — Virtual Threads', url: 'https://openjdk.org/jeps/444' },
    { label: 'JEP 491 — Synchronize Virtual Threads without Pinning', url: 'https://openjdk.org/jeps/491' },
    { label: 'Brian Goetz et al. — Java Concurrency in Practice (Addison-Wesley)', url: 'https://jcip.net/' },
  ],
};
