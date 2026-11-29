import { p, list, java } from '../blocks.js';
import { utilityClass } from './template.js';

const httpStatus = utilityClass({
  pkg: 'problems.basics',
  doc: 'Classe un code de statut HTTP dans sa catégorie.',
  name: 'HttpStatusClassifier',
  methods: [{
    doc: java`
@param status code de statut HTTP
@return INFORMATIONAL, SUCCESS, REDIRECTION, CLIENT_ERROR ou SERVER_ERROR
@throws IllegalArgumentException si le code n'est pas compris entre 100 et 599`,
    signature: 'public static String classify(int status)',
    body: java`
if (status < 100 || status > 599) {
    throw new IllegalArgumentException("Code HTTP invalide : " + status);
}
return switch (status / 100) {
    case 1 -> "INFORMATIONAL";
    case 2 -> "SUCCESS";
    case 3 -> "REDIRECTION";
    case 4 -> "CLIENT_ERROR";
    default -> "SERVER_ERROR";
};`,
  }],
  main: java`
System.out.println(classify(200));
System.out.println(classify(301));
System.out.println(classify(404));
System.out.println(classify(503));
System.out.println(classify(100));`,
});

const byteFormatter = utilityClass({
  pkg: 'problems.basics',
  imports: ['java.util.Locale'],
  doc: 'Affiche une taille de fichier dans une unité lisible, comme le font les explorateurs de fichiers.',
  name: 'ByteFormatter',
  methods: [{
    doc: java`
@param bytes taille en octets
@return la taille formatée, par exemple "512 B" ou "1.5 KB"
@throws IllegalArgumentException si la taille est négative`,
    signature: 'public static String format(long bytes)',
    body: java`
if (bytes < 0) {
    throw new IllegalArgumentException("La taille ne peut pas être négative : " + bytes);
}
if (bytes < 1024) {
    return bytes + " B";
}
String[] units = {"KB", "MB", "GB", "TB", "PB"};
double value = bytes;
int unit = -1;
while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit++;
}
return String.format(Locale.ROOT, "%.1f %s", value, units[unit]);`,
  }],
  main: java`
System.out.println(format(0));
System.out.println(format(512));
System.out.println(format(1024));
System.out.println(format(1536));
System.out.println(format(5_242_880));
System.out.println(format(1_610_612_736L));`,
});

const sessionExpiry = utilityClass({
  pkg: 'problems.basics',
  doc: 'Calcule la date d\'expiration d\'un jeton de session, en millisecondes depuis l\'epoch Unix.',
  name: 'SessionExpiry',
  fields: 'public static final long MILLIS_PER_DAY = 24L * 60 * 60 * 1000;',
  methods: [
    {
      doc: java`
@param issuedAtMillis instant de création du jeton, en millisecondes
@param validityDays durée de validité en jours, strictement positive
@return l'instant d'expiration, en millisecondes
@throws IllegalArgumentException si validityDays n'est pas strictement positif
@throws ArithmeticException si le résultat dépasse la capacité d'un long`,
      signature: 'public static long expiresAt(long issuedAtMillis, int validityDays)',
      body: java`
if (validityDays <= 0) {
    throw new IllegalArgumentException("La durée doit être strictement positive : " + validityDays);
}
long validityMillis = Math.multiplyExact(validityDays, MILLIS_PER_DAY);
return Math.addExact(issuedAtMillis, validityMillis);`,
    },
    {
      doc: java`
@param expiresAtMillis instant d'expiration
@param nowMillis instant courant
@return true si le jeton est expiré (l'instant d'expiration est atteint ou dépassé)`,
      signature: 'public static boolean isExpired(long expiresAtMillis, long nowMillis)',
      body: 'return nowMillis >= expiresAtMillis;',
    },
  ],
  main: java`
System.out.println(expiresAt(0, 30));
System.out.println(expiresAt(1_764_000_000_000L, 1));
System.out.println(expiresAt(1_764_000_000_000L, 365));
System.out.println(isExpired(1_000L, 999L));
System.out.println(isExpired(1_000L, 1_000L));`,
});

export default [
  {
    id: 'p01',
    number: 1,
    slug: 'http-status-classifier',
    title: 'Classer les codes HTTP',
    moduleId: 'm02',
    level: 'facile',
    packageName: 'problems.basics',
    summary: 'Associer un code de statut HTTP à sa catégorie, comme le fait un middleware de monitoring.',
    statement: [
      p('Un outil de monitoring reçoit les codes de statut des réponses HTTP de vos microservices et doit les regrouper par catégorie pour les tableaux de bord.'),
      p('Écrivez la méthode `classify(int status)` qui renvoie :'),
      list([
        '`"INFORMATIONAL"` pour 100 à 199',
        '`"SUCCESS"` pour 200 à 299',
        '`"REDIRECTION"` pour 300 à 399',
        '`"CLIENT_ERROR"` pour 400 à 499',
        '`"SERVER_ERROR"` pour 500 à 599',
      ]),
      p('Tout autre code est invalide : la méthode lève alors une `IllegalArgumentException`.'),
    ],
    examples: [
      { input: 'classify(404)', output: '"CLIENT_ERROR"' },
      { input: 'classify(200)', output: '"SUCCESS"' },
      { input: 'classify(42)', output: 'IllegalArgumentException' },
    ],
    constraints: ['Pas de longue chaîne de `if`/`else if` : une seule expression suffit.'],
    hints: [
      'Que vaut `status / 100` pour un code entre 400 et 499 ?',
      'Un switch expression permet d’associer directement chaque centaine à sa catégorie.',
      'Vérifiez les bornes avant le switch : 600 / 100 vaut 6, et 99 / 100 vaut 0.',
    ],
    files: [{ name: 'HttpStatusClassifier.java', editable: true, ...httpStatus }],
    runClass: 'problems.basics.HttpStatusClassifier',
    expectedOutput: ['SUCCESS', 'REDIRECTION', 'CLIENT_ERROR', 'SERVER_ERROR', 'INFORMATIONAL'],
    testClass: 'problems.basics.HttpStatusClassifierTest',
    complexity: 'Temps O(1), mémoire O(1).',
    explanation: 'La division entière par 100 donne la centaine du code. Un switch expression associe chaque centaine à sa catégorie, sans fall-through possible. La validation des bornes se fait d’abord, avec une clause de garde.',
  },
  {
    id: 'p02',
    number: 2,
    slug: 'byte-formatter',
    title: 'Afficher une taille de fichier',
    moduleId: 'm01',
    level: 'facile',
    packageName: 'problems.basics',
    summary: 'Convertir un nombre d’octets en « 1.5 KB » ou « 5.0 MB », comme un service de stockage en ligne.',
    statement: [
      p('Un service de stockage de documents affiche la taille de chaque fichier dans une unité lisible.'),
      p('Écrivez `format(long bytes)` :'),
      list([
        'en dessous de 1024 octets, on affiche le nombre exact suivi de `" B"` : `"512 B"` ;',
        'sinon, on divise par 1024 autant de fois que nécessaire et on affiche la valeur avec **un chiffre après le point**, suivie de l’unité `KB`, `MB`, `GB`, `TB` ou `PB` : `"1.5 KB"` ;',
        'le séparateur décimal est toujours un **point**, quelle que soit la langue de la machine ;',
        'une taille négative lève une `IllegalArgumentException`.',
      ]),
    ],
    examples: [
      { input: 'format(512)', output: '"512 B"' },
      { input: 'format(1536)', output: '"1.5 KB"' },
      { input: 'format(5_242_880)', output: '"5.0 MB"' },
    ],
    constraints: ['`0 ≤ bytes ≤ Long.MAX_VALUE`'],
    hints: [
      'Stockez la valeur dans un `double` pour garder les décimales lors des divisions.',
      'Un tableau `{"KB", "MB", "GB", "TB", "PB"}` et un index évitent une cascade de `if`.',
      '`String.format(Locale.ROOT, "%.1f %s", value, unit)` garantit le point décimal.',
    ],
    files: [{ name: 'ByteFormatter.java', editable: true, ...byteFormatter }],
    runClass: 'problems.basics.ByteFormatter',
    expectedOutput: ['0 B', '512 B', '1.0 KB', '1.5 KB', '5.0 MB', '1.5 GB'],
    testClass: 'problems.basics.ByteFormatterTest',
    complexity: 'Temps O(1) : au plus 5 divisions. Mémoire O(1).',
    explanation: 'On traite d’abord le cas des petites tailles, affichées en entier. Ensuite, on divise par 1024 tant que la valeur dépasse 1024 et qu’il reste une unité plus grande. `Locale.ROOT` évite la virgule décimale sur une machine configurée en français.',
  },
  {
    id: 'p03',
    number: 3,
    slug: 'session-expiry',
    title: 'Expiration d’un jeton de session',
    moduleId: 'm01',
    level: 'facile',
    packageName: 'problems.basics',
    summary: 'Calculer l’instant d’expiration d’un jeton sans tomber dans le piège du débordement d’entier.',
    statement: [
      p('Un service d’authentification crée des jetons de session valables un certain nombre de jours. Les instants sont exprimés en **millisecondes depuis le 1er janvier 1970** (epoch Unix), dans un `long`.'),
      list([
        '`expiresAt(long issuedAtMillis, int validityDays)` renvoie l’instant d’expiration. Une durée nulle ou négative lève une `IllegalArgumentException`. Si le résultat dépasse la capacité d’un `long`, la méthode lève une `ArithmeticException` au lieu de renvoyer une valeur fausse.',
        '`isExpired(long expiresAtMillis, long nowMillis)` renvoie `true` si l’instant d’expiration est atteint ou dépassé.',
      ]),
      p('Attention : la version naïve `validityDays * 24 * 60 * 60 * 1000` est fausse dès 25 jours. C’est un bug réel, vu en production.'),
    ],
    examples: [
      { input: 'expiresAt(0, 30)', output: '2592000000' },
      { input: 'isExpired(1000, 1000)', output: 'true' },
    ],
    constraints: ['`1 ≤ validityDays ≤ Integer.MAX_VALUE`'],
    hints: [
      'Pourquoi `30 * 24 * 60 * 60 * 1000` donne-t-il un nombre négatif ?',
      'La constante `MILLIS_PER_DAY` est un `long` : multiplier un `int` par un `long` se fait en `long`.',
      '`Math.multiplyExact` et `Math.addExact` lèvent une `ArithmeticException` en cas de débordement.',
    ],
    files: [{ name: 'SessionExpiry.java', editable: true, ...sessionExpiry }],
    runClass: 'problems.basics.SessionExpiry',
    expectedOutput: ['2592000000', '1764086400000', '1795536000000', 'false', 'true'],
    testClass: 'problems.basics.SessionExpiryTest',
    complexity: 'Temps O(1), mémoire O(1).',
    explanation: 'Le calcul doit être fait en `long` dès le premier opérande : la constante `MILLIS_PER_DAY` est déclarée avec `24L`. `Math.multiplyExact` et `Math.addExact` transforment un débordement silencieux en exception explicite. En production, on écrirait `Instant.ofEpochMilli(issuedAt).plus(Duration.ofDays(days))`.',
  },
];
