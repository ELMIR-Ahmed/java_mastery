import { outputQuestion, conceptQuestion, trueFalse } from './factory.js';
import { java } from '../blocks.js';

/** Exercices du module 11 — Exceptions et localisation. */
export default [
  outputQuestion('m11-e01', java`
static int attempts() {
    int count = 1;
    try {
        return count;
    } finally {
        count = 99;
    }
}

System.out.println(attempts());`,
  ['1', '99', 'Erreur de compilation', '100'], 0,
  'La valeur renvoyée (1) est évaluée et mise de côté au moment du `return`. Le `finally` s’exécute ensuite, mais modifier la variable locale ne change plus la valeur déjà mise de côté.'),

  outputQuestion('m11-e02', java`
@SuppressWarnings("finally")
static String status() {
    try {
        throw new IllegalStateException("panne");
    } finally {
        return "OK";
    }
}

System.out.println(status());`,
  ['OK', 'Une IllegalStateException est levée', 'panne', 'Erreur de compilation'], 0,
  'Un `return` dans un `finally` remplace le résultat du `try`, y compris une exception en cours : elle disparaît sans laisser de trace. C’est pourquoi on n’écrit jamais de `return` dans un `finally`.'),

  outputQuestion('m11-e03', java`
class AuditFile implements AutoCloseable {
    private final String name;
    AuditFile(String name) { this.name = name; System.out.println("ouverture " + name); }
    @Override public void close() { System.out.println("fermeture " + name); }
}

try (AuditFile a = new AuditFile("A"); AuditFile b = new AuditFile("B")) {
    System.out.println("traitement");
}`,
  ['ouverture A\nouverture B\ntraitement\nfermeture A\nfermeture B', 'ouverture A\nouverture B\ntraitement\nfermeture B\nfermeture A', 'ouverture A\ntraitement\nfermeture A\nouverture B\nfermeture B', 'ouverture B\nouverture A\ntraitement\nfermeture A\nfermeture B'], 1,
  'Les ressources sont ouvertes dans l’ordre de déclaration et fermées dans l’**ordre inverse**, comme une pile : la dernière ouverte est la première fermée.'),

  conceptQuestion('m11-e04', 'Que se passe-t-il à la compilation ?',
    ['Tout compile', 'Erreur : le second catch est inatteignable', 'Erreur : il manque un bloc finally', 'Avertissement seulement'], 1,
    '`FileNotFoundException` hérite de `IOException`. Le premier `catch` attrape donc déjà tous les cas du second, qui devient inatteignable : c’est une erreur de compilation. Il faut placer l’exception la plus précise en premier.',
    java`
try {
    Files.readString(Path.of("config.yml"));
} catch (IOException e) {
    log.error("Lecture impossible", e);
} catch (FileNotFoundException e) {
    log.error("Fichier absent", e);
}`),

  outputQuestion('m11-e05', java`
static String process() {
    StringBuilder log = new StringBuilder();
    try {
        log.append("try ");
        throw new IllegalStateException();
    } catch (IllegalStateException e) {
        log.append("catch ");
        return log.append("return").toString();
    } finally {
        log.append(" finally");
    }
}

System.out.println(process());`,
  ['try catch return finally', 'try catch return', 'try finally', 'try catch finally return'], 1,
  'Le `return` calcule d’abord sa valeur : `toString()` crée une nouvelle `String`, « try catch return ». Le `finally` modifie ensuite le `StringBuilder`, mais la chaîne renvoyée est déjà une copie indépendante.'),

  trueFalse('m11-e06', '`NumberFormatException` est une exception checked : il faut l’attraper ou la déclarer.', false,
    '`NumberFormatException` hérite de `IllegalArgumentException`, donc de `RuntimeException` : elle est unchecked. Le compilateur n’oblige pas à la traiter, même si c’est souvent une bonne idée à la frontière d’une API.'),

  outputQuestion('m11-e07', java`
class FaultyResource implements AutoCloseable {
    @Override public void close() { throw new IllegalStateException("close"); }
}

try (FaultyResource r = new FaultyResource()) {
    throw new RuntimeException("métier");
} catch (RuntimeException e) {
    System.out.println(e.getMessage() + " " + e.getSuppressed().length);
}`,
  ['close 0', 'métier 1', 'métier 0', 'close 1'], 1,
  'L’exception du bloc `try` (« métier ») est celle qui est propagée. Celle levée par `close()` ne la remplace pas : elle lui est attachée comme exception **supprimée**, accessible avec `getSuppressed()`.'),

  conceptQuestion('m11-e08', 'Un client tente d’annuler une commande déjà expédiée. Quelle exception standard est la plus adaptée ?',
    ['`IllegalArgumentException`', '`IllegalStateException`', '`NullPointerException`', '`UnsupportedOperationException`'], 1,
    'L’argument (l’identifiant de la commande) est valide : c’est l’**état** de l’objet qui interdit l’opération. `IllegalStateException` exprime exactement cela. En pratique, on crée souvent une exception métier qui en hérite, comme `OrderAlreadyShippedException`.'),

  outputQuestion('m11-e09', java`
System.out.println(String.format(Locale.ROOT, "%.2f", 1234.5) + " " + String.format(Locale.FRANCE, "%.2f", 1234.5));`,
  ['1234.50 1234.50', '1234.50 1234,50', '1234,50 1234,50', '1,234.50 1 234,50'], 1,
  'Le séparateur décimal dépend de la `Locale` : un point pour `Locale.ROOT`, une virgule pour la France. `%.2f` n’ajoute pas de séparateur de milliers (il faudrait `%,.2f`).'),
];
