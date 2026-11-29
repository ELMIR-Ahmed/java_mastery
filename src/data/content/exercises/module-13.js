import { outputQuestion, conceptQuestion, trueFalse } from './factory.js';
import { java } from '../blocks.js';

/** Exercices du module 13 — Concurrence. */
export default [
  conceptQuestion('m13-e01', 'Que fait `worker.run()` dans ce code ?',
    ['Il démarre un nouveau thread nommé « mailer »', 'Il exécute la tâche dans le thread courant, sans créer de thread', 'Il lève une `IllegalThreadStateException`', 'Il ne fait rien tant que `start()` n’est pas appelé'], 1,
    '`run()` est une méthode ordinaire : l’appeler directement exécute la tâche dans le thread courant. Seul `start()` demande à la JVM de créer un nouveau thread qui appellera `run()`.',
    java`
Thread worker = new Thread(() -> sendEmails(), "mailer");
worker.run();`),

  outputQuestion('m13-e02', java`
Thread worker = new Thread(() -> { });
worker.start();
worker.start();`,
  ['Rien', 'Deux threads sont créés', 'Une IllegalThreadStateException est levée', 'Erreur de compilation'], 2,
  'Un objet `Thread` ne peut être démarré qu’une seule fois, même après la fin de son exécution. Pour relancer une tâche, on crée un nouveau `Thread` ou, mieux, on la soumet à un `ExecutorService`.'),

  trueFalse('m13-e03', 'Avec `private volatile int counter;`, l’instruction `counter++` exécutée par plusieurs threads est thread-safe.', false,
    '`volatile` garantit que chaque thread voit la dernière valeur écrite, mais `counter++` reste trois opérations (lire, ajouter, écrire) : deux threads peuvent lire la même valeur. Utilisez `AtomicInteger` ou `synchronized`.'),

  outputQuestion('m13-e04', java`
AtomicInteger views = new AtomicInteger();
Thread[] workers = new Thread[4];
for (int i = 0; i < 4; i++) {
    workers[i] = new Thread(() -> { for (int j = 0; j < 10_000; j++) views.incrementAndGet(); });
    workers[i].start();
}
for (Thread worker : workers) worker.join();
System.out.println(views.get());`,
  ['40000', 'un nombre variable, souvent inférieur à 40000', '10000', 'Une ConcurrentModificationException est levée'], 0,
  '`incrementAndGet()` est atomique : aucune incrémentation n’est perdue, et `join()` attend la fin des quatre threads avant l’affichage. Avec un simple `int` et `++`, le résultat serait aléatoire.'),

  outputQuestion('m13-e05', java`
ConcurrentHashMap<String, Long> hits = new ConcurrentHashMap<>();
try (ExecutorService pool = Executors.newFixedThreadPool(4)) {
    for (int i = 0; i < 1000; i++) {
        pool.submit(() -> hits.merge("/home", 1L, Long::sum));
    }
}
System.out.println(hits.get("/home"));`,
  ['1000', 'un nombre variable, souvent inférieur à 1000', 'null', '4'], 0,
  '`merge` est atomique pour une clé dans une `ConcurrentHashMap`. La fermeture de l’`ExecutorService` (try-with-resources, Java 19+) attend la fin de toutes les tâches avant de passer à l’affichage.'),

  outputQuestion('m13-e06', java`
try (ExecutorService pool = Executors.newSingleThreadExecutor()) {
    Future<Integer> quantity = pool.submit(() -> Integer.parseInt("abc"));
    try {
        quantity.get();
    } catch (ExecutionException e) {
        System.out.println(e.getCause().getClass().getSimpleName());
    }
}`,
  ['ExecutionException', 'NumberFormatException', 'InterruptedException', 'Rien'], 1,
  'Une exception levée dans la tâche n’est pas perdue : `Future.get()` la relance enveloppée dans une `ExecutionException`. La vraie cause s’obtient avec `getCause()`.'),

  conceptQuestion('m13-e07', 'Deux threads exécutent `transfer(a, b)` et `transfer(b, a)`, chacun verrouillant d’abord le compte source puis le compte cible. Comment éviter l’interblocage ?',
    ['Rendre les champs `volatile`', 'Ajouter un `Thread.sleep()` entre les deux verrous', 'Toujours verrouiller les comptes dans le même ordre global, par exemple par identifiant', 'Utiliser `Collections.synchronizedMap`'], 2,
    'Un interblocage naît quand deux threads prennent les mêmes verrous dans un ordre différent. Imposer un ordre global unique (ici l’identifiant du compte) rend le cycle d’attente impossible.'),

  conceptQuestion('m13-e08', 'Pour quel type de traitement les virtual threads apportent-ils le plus ?',
    ['Un calcul intensif sur le processeur, comme le chiffrement de gros fichiers', 'Des milliers de tâches qui attendent surtout des entrées-sorties (appels HTTP, requêtes SQL)', 'Un traitement qui doit tourner sur un seul cœur', 'Un pool de 4 threads réutilisés indéfiniment'], 1,
    'Un virtual thread qui attend une entrée-sortie libère son thread porteur. On peut donc en lancer des milliers ou des millions pour des tâches qui attendent. Pour du calcul pur, le nombre de cœurs reste la limite.'),

  outputQuestion('m13-e09', java`
String result = CompletableFuture.supplyAsync(() -> 21)
        .thenApply(x -> x * 2)
        .thenApply(x -> "total=" + x)
        .join();
System.out.println(result);`,
  ['total=21', 'total=42', '42', 'total=2121'], 1,
  '`thenApply` transforme le résultat de l’étape précédente : 21, puis 42, puis la chaîne « total=42 ». `join()` attend le résultat final.'),
];
