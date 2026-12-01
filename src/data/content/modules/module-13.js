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
    {
      id: 's8',
      title: 'Les pools de threads en détail',
      blocks: [
        table(['Fabrique', 'Comportement', 'Usage', 'Risque'], [
          ['`newFixedThreadPool(n)`', 'n threads, file d’attente **non bornée**', 'charge régulière, calcul', 'la file peut grossir jusqu’à l’`OutOfMemoryError`'],
          ['`newCachedThreadPool()`', 'crée des threads à la demande, réutilise les threads libres', 'nombreuses petites tâches courtes', 'nombre de threads **non borné** sous forte charge'],
          ['`newSingleThreadExecutor()`', 'un seul thread, tâches exécutées dans l’ordre', 'traitement séquentiel garanti (écriture d’un fichier)', ''],
          ['`newScheduledThreadPool(n)`', 'exécution différée ou périodique', 'purges, relances, rappels', ''],
          ['`newWorkStealingPool()`', '`ForkJoinPool` : les threads libres « volent » des tâches aux autres', 'calcul récursif découpé en sous-tâches', ''],
          ['`newVirtualThreadPerTaskExecutor()`', 'un virtual thread par tâche (Java 21)', 'tâches d’entrées-sorties nombreuses', 'aucun bornage : limiter l’accès aux ressources (sémaphore)'],
        ]),
        h('Configurer un pool soi-même'),
        code(java`
ThreadPoolExecutor pool = new ThreadPoolExecutor(
        4,                                       // corePoolSize : threads gardés en permanence
        16,                                      // maximumPoolSize : plafond
        60, TimeUnit.SECONDS,                    // durée de vie d'un thread supplémentaire inactif
        new ArrayBlockingQueue<>(500),           // file BORNÉE : contre-pression
        Thread.ofPlatform().name("export-", 0).factory(),
        new ThreadPoolExecutor.CallerRunsPolicy());   // si tout est plein : l'appelant exécute la tâche lui-même`),
        p('Ordre de décision : tant qu’il y a moins de `corePoolSize` threads, un nouveau thread est créé ; sinon la tâche va dans la **file** ; si la file est pleine, un thread supplémentaire est créé jusqu’à `maximumPoolSize` ; au-delà, la **politique de rejet** s’applique.'),
        table(['Politique de rejet', 'Effet'], [
          ['`AbortPolicy` (par défaut)', 'lève une `RejectedExecutionException`'],
          ['`CallerRunsPolicy`', 'le thread qui soumet exécute la tâche : il ralentit naturellement le producteur'],
          ['`DiscardPolicy`', 'ignore la tâche, silencieusement'],
          ['`DiscardOldestPolicy`', 'retire la plus ancienne tâche en attente et réessaie'],
        ]),
        h('Combien de threads ?'),
        list([
          '**Calcul pur (CPU)** : environ le nombre de cœurs (`Runtime.getRuntime().availableProcessors()`). Plus de threads ne fait qu’ajouter des changements de contexte.',
          '**Entrées-sorties (I/O)** : plus de threads que de cœurs, car ils passent leur temps à attendre. Une estimation courante : cœurs × (1 + temps d’attente / temps de calcul). Les virtual threads évitent ce calcul.',
        ]),
        h('Les tâches planifiées'),
        code(java`
ScheduledExecutorService scheduler = Executors.newScheduledThreadPool(1);
scheduler.schedule(() -> sendReminder(cartId), 30, TimeUnit.MINUTES);             // une fois, dans 30 min
scheduler.scheduleAtFixedRate(this::purgeExpiredSessions, 0, 5, TimeUnit.MINUTES);   // toutes les 5 min`),
        pitfall('Si une tâche lancée par `scheduleAtFixedRate` lève une exception, **toutes ses exécutions suivantes sont annulées**, sans message. Entourez toujours le corps d’une tâche périodique d’un `try/catch` qui journalise l’erreur.'),
      ],
    },
    {
      id: 's9',
      title: 'Les outils de synchronisation',
      blocks: [
        table(['Outil', 'Rôle', 'Exemple réel'], [
          ['`CountDownLatch`', 'attendre que N événements aient eu lieu (utilisable une fois)', 'démarrer l’application après le chargement de 3 caches'],
          ['`CyclicBarrier`', 'N threads s’attendent mutuellement à un point de rendez-vous (réutilisable)', 'calcul par étapes où chaque étape exige la fin de la précédente'],
          ['`Semaphore`', 'limiter le nombre d’accès simultanés à une ressource', 'au plus 10 appels simultanés à une API partenaire'],
          ['`Phaser`', 'barrière réutilisable avec un nombre de participants variable', 'traitements par lots dynamiques'],
          ['`Exchanger`', 'deux threads échangent un objet', 'rare'],
        ]),
        code(java`
// Limiter la concurrence vers une API qui n'accepte que 10 connexions simultanées
private final Semaphore partnerSlots = new Semaphore(10);

public Quote fetchQuote(String sku) throws InterruptedException {
    partnerSlots.acquire();                 // attend qu'une place se libère
    try {
        return partnerApi.quote(sku);
    } finally {
        partnerSlots.release();             // TOUJOURS libérer, même en cas d'exception
    }
}

// Attendre le chargement de trois caches avant de déclarer l'application prête
CountDownLatch ready = new CountDownLatch(3);
pool.submit(() -> { loadProducts(); ready.countDown(); });
pool.submit(() -> { loadPrices(); ready.countDown(); });
pool.submit(() -> { loadStock(); ready.countDown(); });
boolean ok = ready.await(30, TimeUnit.SECONDS);   // false si le délai est dépassé`),
        h('wait et notify : le mécanisme historique'),
        code(java`
public class BoundedQueue<T> {
    private final Deque<T> items = new ArrayDeque<>();
    private final int capacity;

    public BoundedQueue(int capacity) { this.capacity = capacity; }

    public synchronized void put(T item) throws InterruptedException {
        while (items.size() == capacity) {   // while et non if : réveils intempestifs possibles
            wait();                          // libère le verrou et attend un notify
        }
        items.addLast(item);
        notifyAll();                         // réveille les consommateurs en attente
    }

    public synchronized T take() throws InterruptedException {
        while (items.isEmpty()) {
            wait();
        }
        T item = items.removeFirst();
        notifyAll();
        return item;
    }
}`),
        p('`wait()` et `notify()` doivent être appelés en détenant le verrou de l’objet (dans un bloc `synchronized`), sinon une `IllegalMonitorStateException` est levée. Dans du code moderne, on utilise directement une `BlockingQueue` (module 13, section 4), qui fait exactement cela.'),
      ],
    },
    {
      id: 's10',
      title: 'Le modèle mémoire de Java',
      blocks: [
        p('Le **Java Memory Model** (JMM) définit quand une écriture faite par un thread devient visible pour un autre. Sa notion centrale est la relation **happens-before** (« se produit avant ») : si une action A se produit avant B, alors B voit tous les effets de A.'),
        table(['Règle happens-before', 'Conséquence'], [
          ['Libérer un verrou → acquérir le **même** verrou', 'tout ce qui a été écrit avant la sortie d’un `synchronized` est visible à l’entrée suivante'],
          ['Écrire un champ `volatile` → le lire', 'la lecture voit l’écriture et tout ce qui la précédait'],
          ['`thread.start()` → première action du thread', 'le nouveau thread voit l’état préparé avant `start()`'],
          ['dernière action d’un thread → `join()` qui se termine', 'après `join()`, on voit tout ce que le thread a fait'],
          ['soumission à un `ExecutorService` → exécution de la tâche', 'la tâche voit l’état préparé avant `submit()`'],
          ['fin d’un constructeur → lecture des champs `final`', 'un objet immuable bien construit est vu complet par tous les threads'],
        ]),
        h('La publication sûre d’un objet'),
        code(java`
// DANGEREUX : un autre thread peut voir config != null mais avec des champs pas encore initialisés
private Config config;
public void reload() { config = loadConfig(); }

// SÛR : volatile garantit la visibilité de l'objet complet
private volatile Config config;

// SÛR ET SIMPLE : un objet immuable dans une AtomicReference
private final AtomicReference<Config> current = new AtomicReference<>(Config.defaults());
public void reload() { current.set(loadConfig()); }`),
        h('ThreadLocal : une valeur par thread'),
        code(java`
private static final ThreadLocal<String> CORRELATION_ID = new ThreadLocal<>();

public void handle(Request request) {
    CORRELATION_ID.set(request.header("X-Correlation-Id"));
    try {
        process(request);                       // n'importe quelle méthode appelée peut lire CORRELATION_ID.get()
    } finally {
        CORRELATION_ID.remove();                // OBLIGATOIRE dans un pool : le thread sera réutilisé
    }
}`),
        p('`ThreadLocal` donne à chaque thread sa propre copie d’une variable : c’est ainsi que fonctionnent le contexte de sécurité de Spring et le MDC des logs. Oublier `remove()` dans un pool de threads fait fuir la valeur vers la requête suivante (fuite de données et de mémoire). Java 25 propose `ScopedValue`, plus sûr, pour remplacer la plupart de ces usages.'),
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
    'Pools : fixed (file non bornée), cached (threads non bornés), single, scheduled, work-stealing, virtual ; `ThreadPoolExecutor` avec file bornée et politique de rejet.',
    '`CountDownLatch`, `CyclicBarrier`, `Semaphore` ; `wait`/`notify` dans `synchronized` avec une boucle `while`.',
    'Happens-before : verrous, `volatile`, `start`/`join`, champs `final` ; `ThreadLocal.remove()` dans un `finally`.',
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
