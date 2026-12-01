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
    {
      id: 's7',
      title: 'Le chargement d’une classe en détail',
      blocks: [
        p('Entre le fichier `.class` et le premier appel de méthode, une classe passe par trois grandes étapes.'),
        table(['Étape', 'Ce qui se passe'], [
          ['**1. Chargement** (loading)', 'le chargeur trouve le fichier `.class` (classpath, module, JAR) et crée l’objet `Class` correspondant'],
          ['**2a. Vérification** (linking)', 'la JVM vérifie que le bytecode est valide et sûr : types cohérents, pas d’accès mémoire interdit'],
          ['**2b. Préparation**', 'les champs `static` reçoivent leur valeur **par défaut** (0, `null`, `false`)'],
          ['**2c. Résolution**', 'les références symboliques vers d’autres classes et méthodes sont reliées (souvent à la demande)'],
          ['**3. Initialisation**', 'les initialiseurs `static` et les blocs `static { }` s’exécutent, **dans l’ordre du fichier**'],
        ]),
        p('L’initialisation a lieu une seule fois, au **premier usage actif** de la classe : création d’une instance, appel d’une méthode `static`, accès à un champ `static` non constant, ou initialisation d’une sous-classe. Une constante `static final` d’un type primitif ou `String`, connue à la compilation, ne déclenche **pas** l’initialisation : sa valeur est recopiée dans le code appelant.'),
        code(java`
public class AppConfig {
    static { System.out.println("initialisation de AppConfig"); }
    public static final String VERSION = "2.4.0";             // constante : copiée à la compilation
    public static final Instant STARTED_AT = Instant.now();   // pas une constante de compilation
}

System.out.println(AppConfig.VERSION);      // n'initialise PAS la classe : rien d'autre ne s'affiche
System.out.println(AppConfig.STARTED_AT);   // "initialisation de AppConfig", puis la date`),
        h('ClassNotFoundException ou NoClassDefFoundError ?'),
        table(['', '`ClassNotFoundException`', '`NoClassDefFoundError`'], [
          ['Type', 'exception checked', '`Error`'],
          ['Quand', 'chargement **dynamique** par son nom : `Class.forName("org.postgresql.Driver")`', 'une classe présente **à la compilation** est introuvable **à l’exécution**'],
          ['Cause typique', 'pilote ou plugin absent du classpath', 'JAR oublié au déploiement, ou initialisation `static` qui a échoué une première fois'],
        ]),
        tip('Un `NoClassDefFoundError: Could not initialize class X` signifie que le bloc `static` de X a levé une exception lors d’une tentative précédente : cherchez plus haut dans les logs un `ExceptionInInitializerError`, c’est lui qui donne la vraie cause.'),
      ],
    },
    {
      id: 's8',
      title: 'Les zones mémoire et leurs erreurs',
      blocks: [
        table(['Zone', 'Contenu', 'Réglage', 'Erreur quand elle est pleine'], [
          ['Tas (heap)', 'objets et tableaux ; depuis Java 7, aussi le String Pool', '`-Xms`, `-Xmx`', '`OutOfMemoryError: Java heap space`'],
          ['Metaspace', 'métadonnées des classes chargées (hors du tas, en mémoire native)', '`-XX:MaxMetaspaceSize`', '`OutOfMemoryError: Metaspace`'],
          ['Pile de chaque thread', 'cadres d’appel', '`-Xss`', '`StackOverflowError`'],
          ['Mémoire directe', 'tampons `ByteBuffer.allocateDirect` (réseau, Netty)', '`-XX:MaxDirectMemorySize`', '`OutOfMemoryError: Direct buffer memory`'],
          ['Cache de code', 'code machine produit par le JIT', '`-XX:ReservedCodeCacheSize`', 'avertissement, puis le JIT s’arrête'],
          ['Threads du système', 'un thread natif par platform thread', 'limites du système et du conteneur', '`OutOfMemoryError: unable to create native thread`'],
        ]),
        list([
          '`Java heap space` : trop d’objets vivants. Fuite mémoire, ou tas trop petit pour la charge réelle.',
          '`GC overhead limit exceeded` : la JVM passe plus de 98 % de son temps à faire du GC pour récupérer moins de 2 % de mémoire. Presque toujours une fuite.',
          '`Metaspace` : trop de classes chargées, souvent à cause de classes générées dynamiquement (proxys) ou de redéploiements à chaud qui ne libèrent pas leurs chargeurs.',
          '`unable to create native thread` : trop de threads (un pool non borné, ou des threads jamais arrêtés). Les virtual threads (module 13) évitent ce problème pour les tâches d’entrées-sorties.',
        ]),
        h('Où vivent les String et les variables static ?'),
        p('Depuis Java 7, le String Pool est dans le **tas** : les chaînes internées peuvent être libérées par le GC. Depuis Java 8, la PermGen a été remplacée par la **Metaspace** : les métadonnées de classes vivent en mémoire native, mais les **valeurs** des champs `static` (les objets qu’ils référencent) sont dans le tas. Un champ `static` est une **racine** du GC : tout ce qu’il référence reste vivant tant que la classe est chargée.'),
      ],
    },
    {
      id: 's9',
      title: 'Comment travaille un ramasse-miettes',
      blocks: [
        table(['Phase', 'Rôle'], [
          ['**Marquage** (mark)', 'partir des racines et marquer tous les objets atteignables'],
          ['**Balayage** (sweep)', 'libérer la mémoire des objets non marqués'],
          ['**Compactage** (compact)', 'rapprocher les objets survivants pour éviter la fragmentation'],
          ['**Copie** (copy)', 'variante : copier les survivants dans une zone vide, et libérer toute l’ancienne zone d’un coup (jeune génération)'],
        ]),
        p('Les références **circulaires** ne posent aucun problème : deux objets qui se référencent l’un l’autre, mais qu’aucune racine n’atteint, sont libérés tous les deux. Java n’utilise pas de comptage de références.'),
        h('Le fonctionnement de G1'),
        list([
          'Le tas est découpé en **régions** de taille égale (1 à 32 Mo), chacune jouant le rôle d’Eden, de Survivor ou d’ancienne génération selon les besoins.',
          'G1 collecte en priorité les régions qui contiennent le plus de déchets : d’où son nom, « Garbage First ».',
          'On lui donne un objectif de pause (`-XX:MaxGCPauseMillis=200` par défaut), qu’il essaie de respecter en choisissant combien de régions traiter.',
          'Un objet de plus de la moitié d’une région est un objet **humongous**, alloué directement dans des régions contiguës : les très gros tableaux sont coûteux.',
        ]),
        h('Les optimisations de la JVM qui réduisent le travail du GC'),
        list([
          '**TLAB** (Thread-Local Allocation Buffer) : chaque thread alloue dans sa propre zone de l’Eden, sans verrou. Créer un objet coûte à peine plus qu’incrémenter un pointeur.',
          '**Escape analysis** : si le JIT prouve qu’un objet ne sort jamais d’une méthode, il peut éviter de l’allouer dans le tas (ses champs deviennent de simples variables).',
          '**Déduplication des String** (`-XX:+UseStringDeduplication` avec G1) : les chaînes de même contenu partagent le même tableau de caractères.',
        ]),
        output(`
[2.345s][info][gc] GC(12) Pause Young (Normal) (G1 Evacuation Pause) 512M->128M(1024M) 8.215ms`, 'Une ligne de journal GC (-Xlog:gc)'),
        p('Elle se lit ainsi : 12e passage du GC, collecte de la jeune génération, le tas utilisé est passé de 512 Mo à 128 Mo sur 1 Go alloué, et la pause a duré 8 ms. Si le niveau **après** collecte augmente à chaque passage, suspectez une fuite.'),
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
    'Chargement, vérification, préparation, résolution, initialisation ; une constante de compilation n’initialise pas la classe.',
    '`ClassNotFoundException` (chargement par nom) vs `NoClassDefFoundError` (classe absente à l’exécution).',
    'Erreurs mémoire : heap space, GC overhead, Metaspace, direct buffer, native thread ; GC : marquage, balayage, compactage.',
  ],
  sources: [
    { label: 'Java Virtual Machine Specification SE 21 — Chapitre 2, Structure of the JVM', url: 'https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-2.html' },
    { label: 'Oracle — HotSpot Virtual Machine Garbage Collection Tuning Guide (Java 21)', url: 'https://docs.oracle.com/en/java/javase/21/gctuning/' },
    { label: 'Oracle — The java Command (options de la JVM, Java 21)', url: 'https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html' },
    { label: 'Java SE 21 API — package java.lang.ref', url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/ref/package-summary.html' },
    { label: 'JEP 248 — Make G1 the Default Garbage Collector', url: 'https://openjdk.org/jeps/248' },
  ],
};
