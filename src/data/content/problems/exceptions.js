import { p, list, java } from '../blocks.js';
import { twoVersions, utilityClass } from './template.js';

/* ---------- p23 : import de clients ---------- */

const customer = java`
package problems.exceptions;

/** Un client importé. Fichier fourni : ne le modifiez pas. */
public record Customer(String email, String fullName, int creditLimit) {
}
`;

const importReport = java`
package problems.exceptions;

import java.util.List;

/**
 * Résultat d'un import. Fichier fourni : ne le modifiez pas.
 *
 * @param imported clients valides, dans l'ordre du fichier
 * @param errors messages d'erreur, dans l'ordre du fichier
 */
public record ImportReport(List<Customer> imported, List<String> errors) {
}
`;

const invalidLine = twoVersions(java`
package problems.exceptions;

/**
 * Exception métier CHECKED : une ligne du fichier d'import est invalide.
 * Le message a toujours la forme "Ligne <numéro> : <raison>", par exemple "Ligne 3 : e-mail invalide".
 */
public class InvalidLineException extends Exception {

    // TODO : déclarez les champs nécessaires

    public InvalidLineException(int lineNumber, String reason) {
{{constructor}}
    }

    /** Variante qui conserve l'exception d'origine comme cause. */
    public InvalidLineException(int lineNumber, String reason, Throwable cause) {
{{constructorWithCause}}
    }

    public int getLineNumber() {
{{lineNumber}}
    }

    public String getReason() {
{{reason}}
    }
}
`, {
  constructor: java`
super("Ligne " + lineNumber + " : " + reason);
this.lineNumber = lineNumber;
this.reason = reason;`,
  constructorWithCause: java`
super("Ligne " + lineNumber + " : " + reason, cause);
this.lineNumber = lineNumber;
this.reason = reason;`,
  lineNumber: 'return lineNumber;',
  reason: 'return reason;',
});
invalidLine.solution = invalidLine.solution.replace(
  '    // TODO : déclarez les champs nécessaires',
  '    private final int lineNumber;\n    private final String reason;',
);

const importer = utilityClass({
  pkg: 'problems.exceptions',
  imports: ['java.util.ArrayList', 'java.util.List', 'java.util.Locale'],
  doc: 'Importe des clients depuis les lignes d\'un fichier CSV au format "email;nom complet;plafond de crédit".\nUne ligne invalide ne doit jamais arrêter l\'import des autres lignes.',
  name: 'CustomerImporter',
  methods: [
    {
      doc: java`
Analyse une ligne. Raisons d'erreur possibles, à respecter exactement :
"nombre de champs invalide", "e-mail invalide", "nom manquant", "plafond invalide".

@param lineNumber numéro de la ligne dans le fichier (à partir de 1)
@param line contenu de la ligne
@return le client
@throws InvalidLineException si la ligne est invalide ; pour un plafond non numérique,
        la NumberFormatException d'origine est conservée comme cause`,
      signature: 'public static Customer parseLine(int lineNumber, String line) throws InvalidLineException',
      body: java`
String[] fields = line.split(";", -1);
if (fields.length != 3) {
    throw new InvalidLineException(lineNumber, "nombre de champs invalide");
}
String email = fields[0].strip();
String fullName = fields[1].strip();
if (email.indexOf('@') <= 0 || email.endsWith("@")) {
    throw new InvalidLineException(lineNumber, "e-mail invalide");
}
if (fullName.isEmpty()) {
    throw new InvalidLineException(lineNumber, "nom manquant");
}
int creditLimit;
try {
    creditLimit = Integer.parseInt(fields[2].strip());
} catch (NumberFormatException e) {
    throw new InvalidLineException(lineNumber, "plafond invalide", e);
}
if (creditLimit < 0) {
    throw new InvalidLineException(lineNumber, "plafond invalide");
}
return new Customer(email.toLowerCase(Locale.ROOT), fullName, creditLimit);`,
    },
    {
      doc: java`
Importe toutes les lignes : les lignes vides (ou ne contenant que des espaces) sont ignorées,
les lignes valides donnent un client, les lignes invalides donnent un message d'erreur.
Les numéros de ligne commencent à 1 et comptent aussi les lignes vides.`,
      signature: 'public static ImportReport importAll(List<String> lines)',
      body: java`
List<Customer> imported = new ArrayList<>();
List<String> errors = new ArrayList<>();
for (int i = 0; i < lines.size(); i++) {
    String line = lines.get(i);
    if (line.isBlank()) {
        continue;
    }
    try {
        imported.add(parseLine(i + 1, line));
    } catch (InvalidLineException e) {
        errors.add(e.getMessage());
    }
}
return new ImportReport(List.copyOf(imported), List.copyOf(errors));`,
    },
  ],
  main: java`
List<String> lines = List.of(
        "salma@shop.ma;Salma El Idrissi;5000",
        "omar-shop.ma;Omar Tazi;1000",
        "",
        "yassine@shop.ma;;200",
        "nadia@shop.ma;Nadia Berrada;beaucoup",
        "karim@shop.ma;Karim Alami");
ImportReport report = importAll(lines);
System.out.println(report.imported().size());
report.errors().forEach(System.out::println);
try {
    parseLine(7, "x@y.ma;X;-1");
} catch (InvalidLineException e) {
    System.out.println(e.getLineNumber() + " " + e.getReason());
}`,
});

/* ---------- p24 : nouvelles tentatives ---------- */

const retryExhausted = java`
package problems.exceptions;

/**
 * Levée quand toutes les tentatives ont échoué. Fichier fourni : ne le modifiez pas.
 */
public class RetryExhaustedException extends RuntimeException {

    public RetryExhaustedException(String message, Throwable cause) {
        super(message, cause);
    }
}
`;

const retry = utilityClass({
  pkg: 'problems.exceptions',
  imports: ['java.io.IOException', 'java.util.ArrayList', 'java.util.List', 'java.util.concurrent.Callable', 'java.util.concurrent.atomic.AtomicInteger'],
  doc: 'Réessaie une opération instable, comme un appel à l\'API d\'un prestataire qui expire de temps en temps.',
  name: 'RetryPolicy',
  methods: [{
    doc: java`
Exécute action jusqu'à ce qu'elle réussisse, au plus maxAttempts fois.
Toute Exception provoque une nouvelle tentative (les Error ne sont jamais attrapées).
Si toutes les tentatives échouent, lève une RetryExhaustedException :
- message : "Échec après N tentatives" ;
- cause : l'exception de la DERNIÈRE tentative ;
- exceptions supprimées : celles des tentatives précédentes, dans l'ordre.

@return le résultat de la première tentative réussie
@throws IllegalArgumentException si maxAttempts est inférieur à 1 ou action est null`,
    signature: 'public static <T> T retry(Callable<T> action, int maxAttempts)',
    body: java`
if (action == null || maxAttempts < 1) {
    throw new IllegalArgumentException("Paramètres invalides");
}
List<Exception> failures = new ArrayList<>();
for (int attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
        return action.call();
    } catch (Exception e) {
        failures.add(e);
    }
}
Exception last = failures.get(failures.size() - 1);
RetryExhaustedException exhausted = new RetryExhaustedException("Échec après " + maxAttempts + " tentatives", last);
for (Exception previous : failures.subList(0, failures.size() - 1)) {
    exhausted.addSuppressed(previous);
}
throw exhausted;`,
  }],
  main: java`
AtomicInteger calls = new AtomicInteger();
String status = retry(() -> {
    if (calls.incrementAndGet() < 3) {
        throw new IOException("délai dépassé " + calls.get());
    }
    return "OK";
}, 5);
System.out.println(status + " après " + calls.get() + " appels");

try {
    retry(() -> { throw new IOException("réseau coupé"); }, 3);
} catch (RetryExhaustedException e) {
    System.out.println(e.getMessage());
    System.out.println(e.getCause().getMessage() + " " + e.getSuppressed().length);
}`,
});

export default [
  {
    id: 'p23',
    number: 23,
    slug: 'customer-importer',
    title: 'Import de clients avec exceptions métier',
    moduleId: 'm11',
    level: 'moyen',
    packageName: 'problems.exceptions',
    summary: 'Écrire une exception checked avec numéro de ligne et cause, et importer un fichier sans qu’une ligne invalide arrête tout.',
    statement: [
      p('Le service commercial envoie chaque semaine un fichier CSV de nouveaux clients : `email;nom complet;plafond de crédit`. Certaines lignes sont mal remplies. L’import doit traiter toutes les lignes valides et produire un rapport d’erreurs précis.'),
      list([
        '`InvalidLineException` : une exception **checked** qui porte le numéro de ligne et la raison ; son message est `Ligne <n> : <raison>` ; une variante du constructeur conserve la **cause** ;',
        '`parseLine(n, line)` : exactement 3 champs, un e-mail avec un `@` qui n’est ni au début ni à la fin, un nom non vide, un plafond entier positif ou nul ; l’e-mail est stocké en minuscules ;',
        'raisons exactes : `nombre de champs invalide`, `e-mail invalide`, `nom manquant`, `plafond invalide` ; pour un plafond non numérique, la `NumberFormatException` est conservée comme cause ;',
        '`importAll(lines)` : ignore les lignes vides, importe les lignes valides et collecte les messages d’erreur, sans jamais lever d’exception pour une ligne invalide.',
      ]),
    ],
    examples: [
      { input: 'parseLine(2, "omar-shop.ma;Omar Tazi;1000")', output: 'InvalidLineException « Ligne 2 : e-mail invalide »' },
      { input: 'importAll(6 lignes dont 1 vide et 4 invalides)', output: '1 client importé, 4 erreurs' },
    ],
    constraints: ['Les numéros de ligne commencent à 1 et comptent les lignes vides'],
    hints: [
      'Une exception checked hérite de `Exception` (et non de `RuntimeException`). Appelez `super(message)` ou `super(message, cause)` en première ligne du constructeur.',
      '`line.split(";", -1)` garde les champs vides en fin de ligne : sans le `-1`, « a;b; » donnerait 2 champs.',
      'Dans `importAll`, le `try/catch` entoure l’appel à `parseLine` **à l’intérieur** de la boucle : une erreur ne doit arrêter que la ligne concernée.',
    ],
    files: [
      { name: 'CustomerImporter.java', editable: true, ...importer },
      { name: 'InvalidLineException.java', editable: true, ...invalidLine },
      { name: 'Customer.java', editable: false, skeleton: customer, solution: customer },
      { name: 'ImportReport.java', editable: false, skeleton: importReport, solution: importReport },
    ],
    runClass: 'problems.exceptions.CustomerImporter',
    expectedOutput: [
      '1',
      'Ligne 2 : e-mail invalide',
      'Ligne 4 : nom manquant',
      'Ligne 5 : plafond invalide',
      'Ligne 6 : nombre de champs invalide',
      '7 plafond invalide',
    ],
    testClass: 'problems.exceptions.CustomerImporterTest',
    complexity: 'Temps O(n) pour n lignes, mémoire O(n).',
    explanation: 'L’exception checked oblige l’appelant de `parseLine` à traiter le cas d’erreur : le compilateur rappelle que le fichier vient de l’extérieur. Conserver la cause garde la trace de la `NumberFormatException` d’origine pour le diagnostic, et le `try/catch` placé dans la boucle isole chaque ligne.',
  },
  {
    id: 'p24',
    number: 24,
    slug: 'retry-policy',
    title: 'Nouvelles tentatives et exceptions supprimées',
    moduleId: 'm11',
    level: 'moyen',
    packageName: 'problems.exceptions',
    summary: 'Réessayer un appel instable, puis lever une exception qui garde la dernière cause et les échecs précédents.',
    statement: [
      p('L’API d’un transporteur expire de temps en temps. Plutôt que d’échouer immédiatement, le service réessaie quelques fois. Quand tout échoue, l’équipe d’astreinte doit pouvoir voir **toutes** les erreurs dans le log.'),
      list([
        '`retry(action, maxAttempts)` appelle `action.call()` jusqu’à ce qu’il réussisse, au plus `maxAttempts` fois, et renvoie le premier résultat obtenu ;',
        'toute `Exception` (checked ou non) provoque une nouvelle tentative ; les `Error` ne sont jamais attrapées ;',
        'après le dernier échec, la méthode lève une `RetryExhaustedException` (fournie) : message `Échec après N tentatives`, **cause** = l’exception de la dernière tentative, **exceptions supprimées** = celles des tentatives précédentes, dans l’ordre ;',
        '`maxAttempts < 1` ou `action` null lèvent une `IllegalArgumentException`.',
      ]),
    ],
    examples: [
      { input: 'action qui échoue 2 fois puis renvoie "OK", maxAttempts = 5', output: '"OK" (3 appels)' },
      { input: 'action qui échoue toujours, maxAttempts = 3', output: 'RetryExhaustedException : cause = 3e échec, 2 supprimées' },
    ],
    constraints: ['Pas d’attente entre les tentatives (on reste simple)'],
    hints: [
      '`Callable<T>` peut lever des exceptions checked : `call()` déclare `throws Exception`.',
      'Gardez les exceptions dans une liste pour construire le rapport final.',
      '`Throwable.addSuppressed(e)` attache une exception secondaire, comme le fait try-with-resources.',
    ],
    files: [
      { name: 'RetryPolicy.java', editable: true, ...retry },
      { name: 'RetryExhaustedException.java', editable: false, skeleton: retryExhausted, solution: retryExhausted },
    ],
    runClass: 'problems.exceptions.RetryPolicy',
    expectedOutput: ['OK après 3 appels', 'Échec après 3 tentatives', 'réseau coupé 2'],
    testClass: 'problems.exceptions.RetryPolicyTest',
    complexity: 'Temps O(k) appels pour k tentatives ; mémoire O(k) pour garder les échecs.',
    explanation: 'Attraper `Exception` (et non `Throwable`) laisse passer les `Error` comme `OutOfMemoryError`, qu’il ne faut jamais masquer. La cause et les exceptions supprimées gardent l’historique complet, au lieu de ne conserver que le dernier message.',
  },
];
