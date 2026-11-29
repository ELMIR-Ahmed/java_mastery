import { p, code, output, analogy, pitfall, tip, note, list, table, h, java } from '../blocks.js';

/** Module 12 — JVM et mémoire. */
export default {
  id: 'm12',
  number: 12,
  title: 'JVM et mémoire',
  summary: 'L’architecture de la JVM, la pile et le tas, le ramasse-miettes, les types de références, les fuites mémoire et les options de la JVM.',
  duration: '1 h 15',
  sections: [
    {
      id: 's1',
      title: 'L’architecture de la JVM',
      blocks: [
        output(`
            fichiers .class (bytecode)
                     │
          ┌──────────▼──────────┐
          │  Chargeur de classes │  bootstrap → platform → application
          └──────────┬──────────┘
   ┌─────────────────▼─────────────────────────────────────┐
   │ Zones mémoire                                          │
   │  Tas (heap) : les objets, partagé par tous les threads │
   │  Metaspace  : les métadonnées des classes              │
   │  Pile (stack) : une par thread, cadres d'appel         │
   │  Registre PC et pile native : un par thread            │
   └─────────────────┬─────────────────────────────────────┘
          ┌──────────▼──────────┐
          │ Moteur d'exécution   │  interpréteur + JIT (C1, C2) + ramasse-miettes
          └─────────────────────┘`, 'Vue d’ensemble'),
        h('Le chargement des classes'),
        p('Une classe est chargée **à la demande**, la première fois qu’elle est utilisée. Trois chargeurs coopèrent selon le principe de **délégation au parent** : avant de charger une classe, un chargeur demande d’abord à son parent.'),
        table(['Chargeur', 'Charge'], [
          ['Bootstrap', 'le cœur du JDK (`java.lang`, `java.util`…)'],
          ['Platform', 'les autres modules du JDK (`java.sql`…)'],
          ['Application (system)', 'les classes de votre application et de ses dépendances (classpath ou module path)'],
        ]),
        p('Cette délégation empêche, par exemple, qu’une classe `java.lang.String` malveillante ajoutée au classpath remplace celle du JDK.'),
        h('Interprétation et compilation JIT'),
        p('La JVM commence par **interpréter** le bytecode. Elle mesure quelles méthodes sont appelées souvent (le code « chaud ») et les compile en code machine avec le compilateur **JIT** : d’abord C1 (rapide à compiler), puis C2 (code très optimisé). C’est pourquoi une application Java est plus lente juste après son démarrage : elle doit « chauffer ».'),
      ],
    },
    {
      id: 's2',
      title: 'La pile et le tas',
      blocks: [
        table(['', 'Pile (stack)', 'Tas (heap)'], [
          ['Contenu', 'cadres d’appel : variables locales, paramètres, références', 'tous les objets et tableaux'],
          ['Portée', 'une pile **par thread**', '**partagé** entre tous les threads'],
          ['Durée de vie', 'le cadre disparaît à la fin de la méthode', 'jusqu’à ce que le ramasse-miettes libère l’objet'],
          ['Taille', 'petite (environ 512 Ko à 1 Mo par défaut, réglable avec `-Xss`)', 'grande (réglable avec `-Xms` et `-Xmx`)'],
          ['Erreur', '`StackOverflowError`', '`OutOfMemoryError: Java heap space`'],
        ]),
        code(java`
public BigDecimal checkout(Cart cart) {          // cadre de checkout sur la pile du thread
    int itemCount = cart.size();                  // primitif : directement dans le cadre
    Order order = new Order(cart);                // référence dans le cadre, objet Order dans le tas
    return pricing.total(order);                  // nouveau cadre pour total(), empilé au-dessus
}                                                 // fin : le cadre est dépilé ; l'objet Order reste
                                                  // dans le tas jusqu'à ce que plus rien ne le référence`),
        analogy('La pile est le **plan de travail** de chaque cuisinier : il y pose ses ustensiles pour la recette en cours et le débarrasse dès qu’elle est finie. Le tas est la **chambre froide** commune à toute la cuisine : les plats y restent tant que quelqu’un en a besoin, et le plongeur (le ramasse-miettes) jette ce que plus personne ne réclame.'),
        h('StackOverflowError'),
        code(java`
// Récursion sans condition d'arrêt : chaque appel empile un cadre, jusqu'à saturation
int depth(Category category) {
    return 1 + depth(category.parent());          // si parent() boucle sur lui-même : StackOverflowError
}`),
        tip('Une récursion sur une structure de profondeur inconnue (arbre de catégories, graphe de dépendances) peut dépasser la pile. Une version itérative avec une `ArrayDeque` explicite supprime ce risque.'),
      ],
    },
    {
      id: 's3',
      title: 'Le ramasse-miettes (garbage collector)',
      blocks: [
        p('Le **garbage collector** (GC) libère automatiquement la mémoire des objets qui ne sont plus **atteignables**. Un objet est atteignable s’il existe un chemin de références depuis une **racine** : variables locales des piles, champs `static`, threads actifs, références JNI.'),
        h('L’hypothèse générationnelle'),
        p('La plupart des objets meurent jeunes (objets temporaires d’une requête HTTP, `StringBuilder`, DTO). Les GC classiques divisent donc le tas en générations :'),
        list([
          '**Jeune génération** : les nouveaux objets naissent dans l’**Eden**. Un GC « mineur », rapide et fréquent, copie les survivants dans un espace **Survivor**.',
          '**Ancienne génération** : un objet qui survit à plusieurs GC mineurs y est promu. Elle est nettoyée moins souvent, par un GC plus coûteux.',
        ]),
        table(['Collecteur', 'Caractéristique', 'Usage'], [
          ['G1 (par défaut depuis Java 9)', 'découpe le tas en régions, vise des pauses courtes et prévisibles', 'la plupart des applications serveur'],
          ['ZGC', 'pauses de l’ordre de la milliseconde, même sur des tas énormes', 'faible latence, gros tas'],
          ['Parallel', 'débit maximal, pauses plus longues', 'traitements par lots'],
          ['Serial', 'un seul thread', 'petites applications, conteneurs avec un seul CPU'],
        ]),
        p('Pendant certaines phases, le GC doit arrêter tous les threads de l’application : ce sont les pauses **stop-the-world**. Les collecteurs modernes réduisent leur durée en faisant l’essentiel du travail en parallèle de l’application.'),
        pitfall('`System.gc()` n’est qu’une **suggestion** : la JVM peut l’ignorer. L’appeler dans du code applicatif est presque toujours une erreur. Et `finalize()` est déprécié pour suppression : pour libérer une ressource, utilisez try-with-resources ou `java.lang.ref.Cleaner`.'),
      ],
    },
    {
      id: 's4',
      title: 'Les types de références',
      blocks: [
        table(['Type', 'L’objet est libéré…', 'Usage'], [
          ['Forte (normale)', 'jamais, tant que la référence existe', 'tout le code courant'],
          ['`SoftReference`', 'seulement si la mémoire vient à manquer', 'caches sensibles à la mémoire'],
          ['`WeakReference`', 'au prochain GC, si plus aucune référence forte n’existe', '`WeakHashMap`, métadonnées attachées à un objet'],
          ['`PhantomReference`', 'après sa finalisation ; `get()` renvoie toujours `null`', 'nettoyage de ressources natives (utilisé par `Cleaner`)'],
        ]),
        code(java`
Map<Session, Metadata> metadata = new WeakHashMap<>();
Session session = new Session("S-1");
metadata.put(session, new Metadata());
session = null;     // plus de référence forte : l'entrée pourra disparaître au prochain GC`),
        analogy('Une référence forte est un **bail** signé : le logement vous appartient tant que le bail court. Une référence faible est une **réservation sans engagement** : le propriétaire peut relouer dès qu’il le souhaite. Une référence douce est une réservation qu’on n’annule qu’en cas de forte affluence.'),
      ],
    },
    {
      id: 's5',
      title: 'Les fuites mémoire en Java',
      blocks: [
        p('Le GC ne libère que les objets **inatteignables**. Une fuite mémoire en Java, c’est donc un objet devenu inutile mais **encore référencé**.'),
        table(['Cause fréquente', 'Exemple', 'Correction'], [
          ['Collection `static` qui grandit sans fin', '`static Map<String, Session> SESSIONS` jamais vidée', 'cache borné (LRU, Caffeine) ou expiration'],
          ['Listener jamais désinscrit', '`eventBus.register(this)` sans `unregister`', 'désinscrire à la fermeture'],
          ['`ThreadLocal` dans un pool de threads', 'le thread est réutilisé, la valeur reste', '`threadLocal.remove()` dans un `finally`'],
          ['Ressource non fermée', 'flux ou connexion oubliés', 'try-with-resources'],
          ['Classe interne non statique', 'une tâche planifiée garde son objet englobant', 'classe imbriquée `static` (module 5)'],
          ['Clé mutable dans une `HashMap`', 'entrée devenue introuvable, jamais supprimée', 'clés immuables (module 9)'],
        ]),
        code(java`
public final class AuditTrail {
    private static final List<String> EVENTS = new ArrayList<>();   // FUITE : grandit à chaque requête

    public static void record(String event) {
        EVENTS.add(event);
    }
}`),
        h('Diagnostiquer'),
        list([
          '`-XX:+HeapDumpOnOutOfMemoryError` : la JVM écrit un fichier `.hprof` au moment de l’erreur.',
          '`jcmd <pid> GC.heap_dump fichier.hprof` : vidage du tas à la demande.',
          'Eclipse MAT ou VisualVM : ouvrir le vidage et chercher les plus gros « dominateurs ».',
          'Java Flight Recorder (`jcmd <pid> JFR.start`) : profilage en production avec un faible surcoût.',
        ]),
        pitfall('Une mémoire qui monte en dents de scie (montée, puis chute à chaque GC) est **normale**. Une fuite se repère quand le niveau **après** chaque GC complet augmente continuellement.'),
      ],
    },
    {
      id: 's6',
      title: 'Les options de la JVM',
      blocks: [
        table(['Option', 'Rôle'], [
          ['`-Xms512m`', 'taille initiale du tas'],
          ['`-Xmx2g`', 'taille maximale du tas'],
          ['`-Xss1m`', 'taille de la pile de chaque thread'],
          ['`-XX:MaxRAMPercentage=75`', 'taille maximale du tas en pourcentage de la mémoire du conteneur'],
          ['`-XX:+UseG1GC` / `-XX:+UseZGC`', 'choix du collecteur'],
          ['`-XX:+HeapDumpOnOutOfMemoryError`', 'vidage du tas automatique en cas d’`OutOfMemoryError`'],
          ['`-Xlog:gc`', 'journal des passages du GC'],
        ]),
        output(`
java -Xms512m -Xmx2g -XX:+UseG1GC -XX:+HeapDumpOnOutOfMemoryError -jar order-service.jar`, 'Lancement d’un service'),
        note('Depuis Java 10, la JVM détecte les limites de mémoire et de CPU d’un conteneur Docker. Dans Kubernetes, on préfère souvent `-XX:MaxRAMPercentage` à une valeur fixe de `-Xmx`, pour suivre la limite du conteneur.'),
        h('Questions d’entretien typiques'),
        list([
          '« Différence entre JDK, JRE et JVM ? » : outils de développement + environnement d’exécution + machine virtuelle (module 1).',
          '« Où vivent les objets ? Et les variables locales ? » : dans le tas ; dans la pile du thread.',
          '« Une fuite mémoire est-elle possible en Java ? » : oui, quand un objet inutile reste référencé.',
          '« Qu’est-ce qui déclenche un StackOverflowError ? » : une récursion trop profonde.',
          '« Quel GC par défaut ? » : G1 depuis Java 9.',
        ]),
      ],
    },
  ],
  keyPoints: [
    'Chargeurs bootstrap, platform, application, avec délégation au parent.',
    'Interpréteur puis JIT (C1, C2) : le code chaud est compilé en natif.',
    'Pile : une par thread, variables locales et cadres ; tas : objets partagés.',
    '`StackOverflowError` = pile saturée ; `OutOfMemoryError` = tas ou metaspace saturé.',
    'Le GC libère les objets inatteignables depuis les racines ; G1 par défaut depuis Java 9.',
    'Générations jeune (Eden, Survivor) et ancienne ; pauses stop-the-world.',
    'Références forte, douce, faible, fantôme ; `WeakHashMap`.',
    'Fuite = objet inutile encore référencé : collections `static`, listeners, `ThreadLocal`, ressources non fermées.',
    '`-Xms`, `-Xmx`, `-Xss`, `-XX:+HeapDumpOnOutOfMemoryError`.',
  ],
  sources: [
    { label: 'Java Virtual Machine Specification SE 21 — Chapitre 2, Structure of the JVM', url: 'https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-2.html' },
    { label: 'Oracle — HotSpot Virtual Machine Garbage Collection Tuning Guide (Java 21)', url: 'https://docs.oracle.com/en/java/javase/21/gctuning/' },
    { label: 'Oracle — The java Command (options de la JVM, Java 21)', url: 'https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html' },
    { label: 'Java SE 21 API — package java.lang.ref', url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/ref/package-summary.html' },
    { label: 'JEP 248 — Make G1 the Default Garbage Collector', url: 'https://openjdk.org/jeps/248' },
  ],
};
