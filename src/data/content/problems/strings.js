import { p, list, java } from '../blocks.js';
import { utilityClass } from './template.js';

const anagram = utilityClass({
  pkg: 'problems.strings',
  imports: ['java.util.Arrays', 'java.util.Locale'],
  doc: 'Détecte les anagrammes, par exemple pour repérer des noms de domaine suspects.',
  name: 'Anagram',
  methods: [{
    doc: java`
@param a première chaîne
@param b seconde chaîne
@return true si a et b contiennent les mêmes lettres, sans tenir compte de la casse ni des espaces
@throws IllegalArgumentException si a ou b vaut null`,
    signature: 'public static boolean isAnagram(String a, String b)',
    body: java`
if (a == null || b == null) {
    throw new IllegalArgumentException("Les chaînes ne peuvent pas être null");
}
char[] first = normalize(a).toCharArray();
char[] second = normalize(b).toCharArray();
if (first.length != second.length) {
    return false;
}
Arrays.sort(first);
Arrays.sort(second);
return Arrays.equals(first, second);`,
  }],
  helpers: java`
private static String normalize(String value) {
    return value.replaceAll("\\s+", "").toLowerCase(Locale.ROOT);
}`,
  main: java`
System.out.println(isAnagram("listen", "silent"));
System.out.println(isAnagram("Listen", "Silent"));
System.out.println(isAnagram("dormitory", "dirty room"));
System.out.println(isAnagram("hello", "world"));
System.out.println(isAnagram("abc", "abcd"));`,
});

const slug = utilityClass({
  pkg: 'problems.strings',
  imports: ['java.text.Normalizer', 'java.util.Locale'],
  doc: 'Transforme le titre d\'un article en « slug » utilisable dans une URL.',
  name: 'SlugGenerator',
  methods: [{
    doc: java`
@param title titre de l'article
@return le slug : minuscules, sans accents, mots séparés par un seul tiret
@throws IllegalArgumentException si title vaut null`,
    signature: 'public static String slugify(String title)',
    body: java`
if (title == null) {
    throw new IllegalArgumentException("Le titre ne peut pas être null");
}
String withoutAccents = Normalizer.normalize(title, Normalizer.Form.NFD)
        .replaceAll("\\p{M}", "");
return withoutAccents.toLowerCase(Locale.ROOT)
        .replaceAll("[^a-z0-9]+", "-")
        .replaceAll("^-+|-+$", "");`,
  }],
  main: java`
System.out.println(slugify("Java 21 : les nouveautés !"));
System.out.println(slugify("  Spring Boot & JPA  "));
System.out.println(slugify("L'été 2026"));
System.out.println(slugify("Café crème"));
System.out.println("[" + slugify("!!!") + "]");`,
});

const rle = utilityClass({
  pkg: 'problems.strings',
  doc: 'Compression RLE (Run-Length Encoding), utilisée dans certains formats d\'image et de fax.',
  name: 'RunLengthEncoder',
  methods: [
    {
      doc: java`
@param text texte à compresser, sans chiffres
@return le texte compressé, par exemple "3A2B1C" pour "AAABBC"
@throws IllegalArgumentException si text vaut null ou contient un chiffre`,
      signature: 'public static String encode(String text)',
      body: java`
if (text == null) {
    throw new IllegalArgumentException("Le texte ne peut pas être null");
}
StringBuilder encoded = new StringBuilder();
int i = 0;
while (i < text.length()) {
    char current = text.charAt(i);
    if (current >= '0' && current <= '9') {
        throw new IllegalArgumentException("Le texte ne doit pas contenir de chiffre : " + text);
    }
    int runLength = 1;
    while (i + runLength < text.length() && text.charAt(i + runLength) == current) {
        runLength++;
    }
    encoded.append(runLength).append(current);
    i += runLength;
}
return encoded.toString();`,
    },
    {
      doc: java`
@param encoded texte compressé, par exemple "12W1B"
@return le texte d'origine
@throws IllegalArgumentException si encoded vaut null ou n'est pas un encodage valide`,
      signature: 'public static String decode(String encoded)',
      body: java`
if (encoded == null) {
    throw new IllegalArgumentException("Le texte ne peut pas être null");
}
StringBuilder decoded = new StringBuilder();
int count = 0;
boolean hasCount = false;
for (char c : encoded.toCharArray()) {
    if (c >= '0' && c <= '9') {
        count = count * 10 + (c - '0');
        hasCount = true;
    } else {
        if (!hasCount || count == 0) {
            throw new IllegalArgumentException("Encodage invalide : " + encoded);
        }
        decoded.append(String.valueOf(c).repeat(count));
        count = 0;
        hasCount = false;
    }
}
if (hasCount) {
    throw new IllegalArgumentException("Encodage invalide : " + encoded);
}
return decoded.toString();`,
    },
  ],
  main: java`
System.out.println(encode("AAABBC"));
System.out.println(encode("WWWWWWWWWWWWB"));
System.out.println(encode("ABC"));
System.out.println("[" + encode("") + "]");
System.out.println(decode("3A2B1C"));
System.out.println(decode("12W1B"));`,
});

const cardMasker = utilityClass({
  pkg: 'problems.strings',
  doc: 'Masque un numéro de carte bancaire avant de l\'afficher ou de l\'écrire dans un log (exigence PCI DSS).',
  name: 'CardMasker',
  methods: [{
    doc: java`
@param cardNumber numéro de carte, avec ou sans séparateurs
@return le numéro où chaque chiffre est remplacé par '*', sauf les 4 derniers ; les séparateurs sont conservés
@throws IllegalArgumentException si cardNumber vaut null ou contient moins de 4 chiffres`,
    signature: 'public static String mask(String cardNumber)',
    body: java`
if (cardNumber == null) {
    throw new IllegalArgumentException("Le numéro ne peut pas être null");
}
int digitCount = 0;
for (int i = 0; i < cardNumber.length(); i++) {
    if (isDigit(cardNumber.charAt(i))) {
        digitCount++;
    }
}
if (digitCount < 4) {
    throw new IllegalArgumentException("Le numéro doit contenir au moins 4 chiffres");
}
StringBuilder masked = new StringBuilder(cardNumber.length());
int seen = 0;
for (int i = 0; i < cardNumber.length(); i++) {
    char c = cardNumber.charAt(i);
    if (isDigit(c)) {
        seen++;
        masked.append(seen <= digitCount - 4 ? '*' : c);
    } else {
        masked.append(c);
    }
}
return masked.toString();`,
  }],
  helpers: java`
private static boolean isDigit(char c) {
    return c >= '0' && c <= '9';
}`,
  main: java`
System.out.println(mask("4970 1012 3456 7890"));
System.out.println(mask("4970101234567890"));
System.out.println(mask("5500-0000-0000-0004"));
System.out.println(mask("1234"));`,
});

const logParser = {
  entry: java`
package problems.strings;

import java.time.LocalDateTime;

/**
 * Une ligne de log analysée. Fichier fourni : ne le modifiez pas.
 * (Les records sont détaillés dans le module 7 : retenez simplement qu'un record
 * est une classe immuable avec un constructeur, des accesseurs et un toString().)
 *
 * @param timestamp date et heure de l'événement
 * @param level niveau : TRACE, DEBUG, INFO, WARN ou ERROR
 * @param service nom du service entre crochets
 * @param message texte libre
 */
public record LogEntry(LocalDateTime timestamp, String level, String service, String message) {
}
`,
  ...utilityClass({
    pkg: 'problems.strings',
    imports: ['java.time.LocalDateTime', 'java.time.format.DateTimeParseException', 'java.util.List'],
    doc: 'Analyse les lignes de log d\'une application au format :\n<date ISO> <NIVEAU> [<service>] <message>',
    name: 'LogLineParser',
    fields: 'private static final List<String> LEVELS = List.of("TRACE", "DEBUG", "INFO", "WARN", "ERROR");',
    methods: [{
      doc: java`
@param line ligne de log
@return l'entrée analysée
@throws IllegalArgumentException si la ligne est null, vide ou mal formée`,
      signature: 'public static LogEntry parse(String line)',
      body: java`
if (line == null || line.isBlank()) {
    throw new IllegalArgumentException("Ligne vide");
}
int firstSpace = line.indexOf(' ');
int secondSpace = firstSpace < 0 ? -1 : line.indexOf(' ', firstSpace + 1);
if (secondSpace < 0 || secondSpace + 1 >= line.length() || line.charAt(secondSpace + 1) != '[') {
    throw new IllegalArgumentException("Format invalide : " + line);
}
int close = line.indexOf(']', secondSpace);
if (close < 0) {
    throw new IllegalArgumentException("Crochet fermant manquant : " + line);
}

LocalDateTime timestamp;
try {
    timestamp = LocalDateTime.parse(line.substring(0, firstSpace));
} catch (DateTimeParseException e) {
    throw new IllegalArgumentException("Date invalide : " + line, e);
}
String level = line.substring(firstSpace + 1, secondSpace);
if (!LEVELS.contains(level)) {
    throw new IllegalArgumentException("Niveau inconnu : " + level);
}
String service = line.substring(secondSpace + 2, close);
if (service.isBlank()) {
    throw new IllegalArgumentException("Service manquant : " + line);
}
String message = line.substring(close + 1).strip();
return new LogEntry(timestamp, level, service, message);`,
    }],
    main: java`
LogEntry entry = parse("2026-11-29T10:15:02 ERROR [payment-service] Timeout after 3000 ms");
System.out.println(entry.timestamp());
System.out.println(entry.level());
System.out.println(entry.service());
System.out.println(entry.message());
System.out.println(parse("2026-11-29T10:15:03 INFO [auth-service] User 42 logged in"));`,
  }),
};

export default [
  {
    id: 'p04',
    number: 4,
    slug: 'anagram',
    title: 'Détecter des anagrammes',
    moduleId: 'm03',
    level: 'facile',
    packageName: 'problems.strings',
    summary: 'Vérifier si deux chaînes sont des anagrammes, en ignorant la casse et les espaces.',
    statement: [
      p('Une équipe sécurité veut repérer des noms trompeurs fabriqués en mélangeant les lettres d’un nom connu. Première brique : savoir si deux chaînes sont des **anagrammes**, c’est-à-dire si elles contiennent exactement les mêmes lettres, chacune le même nombre de fois.'),
      list([
        'La casse est ignorée : `"Listen"` et `"Silent"` sont des anagrammes.',
        'Les espaces sont ignorés : `"dormitory"` et `"dirty room"` sont des anagrammes.',
        'Deux chaînes vides sont des anagrammes.',
        'Si l’une des chaînes vaut `null`, la méthode lève une `IllegalArgumentException`.',
      ]),
    ],
    examples: [
      { input: 'isAnagram("listen", "silent")', output: 'true' },
      { input: 'isAnagram("dormitory", "dirty room")', output: 'true' },
      { input: 'isAnagram("hello", "world")', output: 'false' },
    ],
    constraints: ['Longueur de chaque chaîne ≤ 10⁵ caractères'],
    hints: [
      'Commencez par normaliser : retirer les espaces (`replaceAll("\\\\s+", "")`) et passer en minuscules.',
      'Si les longueurs diffèrent après normalisation, inutile d’aller plus loin.',
      'Deux anagrammes triés lettre par lettre donnent le même tableau : `Arrays.sort` puis `Arrays.equals`.',
    ],
    files: [{ name: 'Anagram.java', editable: true, ...anagram }],
    runClass: 'problems.strings.Anagram',
    expectedOutput: ['true', 'true', 'true', 'false', 'false'],
    testClass: 'problems.strings.AnagramTest',
    complexity: 'Temps O(n log n) à cause du tri, mémoire O(n). Variante en O(n) : compter les occurrences de chaque caractère dans une `Map` ou un tableau.',
    explanation: 'Après normalisation, deux anagrammes triés sont identiques. Le tri est simple et lisible ; en entretien, mentionnez la variante par comptage, plus rapide sur de très longues chaînes.',
  },
  {
    id: 'p05',
    number: 5,
    slug: 'slug-generator',
    title: 'Générer un slug d’URL',
    moduleId: 'm03',
    level: 'moyen',
    packageName: 'problems.strings',
    summary: 'Transformer « Java 21 : les nouveautés ! » en « java-21-les-nouveautes » pour l’URL d’un blog.',
    statement: [
      p('Un CMS (comme WordPress) génère l’adresse de chaque article à partir de son titre. Écrivez `slugify(String title)` qui respecte ces règles :'),
      list([
        'les lettres accentuées perdent leur accent : `é` devient `e`, `ç` devient `c` ;',
        'tout est en minuscules ;',
        'chaque suite de caractères qui ne sont ni des lettres `a-z` ni des chiffres devient **un seul** tiret ;',
        'aucun tiret au début ni à la fin ;',
        'un titre `null` lève une `IllegalArgumentException`.',
      ]),
    ],
    examples: [
      { input: 'slugify("Java 21 : les nouveautés !")', output: '"java-21-les-nouveautes"' },
      { input: 'slugify("  Spring Boot & JPA  ")', output: '"spring-boot-jpa"' },
      { input: 'slugify("!!!")', output: '""' },
    ],
    constraints: ['Longueur du titre ≤ 500 caractères'],
    hints: [
      '`Normalizer.normalize(text, Normalizer.Form.NFD)` sépare chaque lettre de son accent ; les accents sont alors des caractères de la catégorie Unicode `\\p{M}`.',
      'Une expression régulière comme `[^a-z0-9]+` reconnaît une suite de caractères à remplacer.',
      'Retirez les tirets aux extrémités en dernier, avec `^-+|-+$`.',
    ],
    files: [{ name: 'SlugGenerator.java', editable: true, ...slug }],
    runClass: 'problems.strings.SlugGenerator',
    expectedOutput: ['java-21-les-nouveautes', 'spring-boot-jpa', 'l-ete-2026', 'cafe-creme', '[]'],
    testClass: 'problems.strings.SlugGeneratorTest',
    complexity: 'Temps O(n), mémoire O(n).',
    explanation: 'La décomposition NFD transforme « é » en « e » suivi d’un accent combinant, qu’on supprime avec `\\p{M}`. Le remplacement de `[^a-z0-9]+` par un tiret fusionne automatiquement les séparateurs consécutifs. Chaque étape renvoie une nouvelle `String` : on les enchaîne.',
  },
  {
    id: 'p06',
    number: 6,
    slug: 'run-length-encoder',
    title: 'Compression RLE',
    moduleId: 'm03',
    level: 'moyen',
    packageName: 'problems.strings',
    summary: 'Compresser « AAABBC » en « 3A2B1C » et faire l’opération inverse avec StringBuilder.',
    statement: [
      p('Le **Run-Length Encoding** remplace chaque suite de caractères identiques par sa longueur suivie du caractère. Il est utilisé dans des formats d’image simples et dans les fax.'),
      list([
        '`encode("AAABBC")` renvoie `"3A2B1C"`. Une chaîne vide donne une chaîne vide. Un texte contenant un chiffre est refusé (`IllegalArgumentException`), car le décodage deviendrait ambigu.',
        '`decode("12W1B")` renvoie douze `W` suivis d’un `B`. Les nombres peuvent avoir plusieurs chiffres. Un encodage invalide (`"A"`, `"3"`, `"0A"`) lève une `IllegalArgumentException`.',
        '`null` lève une `IllegalArgumentException` dans les deux méthodes.',
      ]),
    ],
    examples: [
      { input: 'encode("AAABBC")', output: '"3A2B1C"' },
      { input: 'encode("ABC")', output: '"1A1B1C"' },
      { input: 'decode("12W1B")', output: '"WWWWWWWWWWWWB"' },
    ],
    constraints: ['Longueur du texte ≤ 10⁵ caractères'],
    hints: [
      'Pour encoder, parcourez la chaîne en comptant combien de fois le caractère courant se répète.',
      'Utilisez un `StringBuilder` : une concaténation avec `+` dans une boucle coûte O(n²).',
      'Pour décoder, accumulez les chiffres avec `count = count * 10 + (c - \'0\')`.',
    ],
    files: [{ name: 'RunLengthEncoder.java', editable: true, ...rle }],
    runClass: 'problems.strings.RunLengthEncoder',
    expectedOutput: ['3A2B1C', '12W1B', '1A1B1C', '[]', 'AAABBC', 'WWWWWWWWWWWWB'],
    testClass: 'problems.strings.RunLengthEncoderTest',
    complexity: 'Temps O(n) pour encoder, O(n + m) pour décoder (m = longueur du résultat). Mémoire O(m).',
    explanation: 'Le point clé est d’utiliser un `StringBuilder` et de bien gérer les nombres à plusieurs chiffres. `c - \'0\'` convertit un caractère chiffre en sa valeur, car un `char` est un nombre.',
  },
  {
    id: 'p07',
    number: 7,
    slug: 'card-masker',
    title: 'Masquer un numéro de carte',
    moduleId: 'm03',
    level: 'facile',
    packageName: 'problems.strings',
    summary: 'Afficher « **** **** **** 7890 » au lieu du numéro complet, comme l’exige la norme PCI DSS.',
    statement: [
      p('La norme de sécurité des cartes de paiement (PCI DSS) interdit d’afficher ou d’enregistrer un numéro de carte complet. Écrivez `mask(String cardNumber)` :'),
      list([
        'chaque chiffre est remplacé par `*`, **sauf les 4 derniers** ;',
        'les séparateurs (espaces, tirets) restent à leur place ;',
        'un numéro `null` ou contenant moins de 4 chiffres lève une `IllegalArgumentException`.',
      ]),
    ],
    examples: [
      { input: 'mask("4970 1012 3456 7890")', output: '"**** **** **** 7890"' },
      { input: 'mask("5500-0000-0000-0004")', output: '"****-****-****-0004"' },
      { input: 'mask("1234")', output: '"1234"' },
    ],
    constraints: ['Longueur ≤ 30 caractères'],
    hints: [
      'Comptez d’abord le nombre total de chiffres.',
      'Parcourez ensuite la chaîne : tant que vous n’avez pas atteint les 4 derniers chiffres, écrivez `*`.',
      '`StringBuilder` évite de créer une nouvelle chaîne à chaque caractère.',
    ],
    files: [{ name: 'CardMasker.java', editable: true, ...cardMasker }],
    runClass: 'problems.strings.CardMasker',
    expectedOutput: ['**** **** **** 7890', '************7890', '****-****-****-0004', '1234'],
    testClass: 'problems.strings.CardMaskerTest',
    complexity: 'Temps O(n) avec deux parcours, mémoire O(n).',
    explanation: 'Deux parcours suffisent : le premier compte les chiffres, le second construit le résultat. Les séparateurs sont recopiés tels quels, ce qui conserve le format d’origine.',
  },
  {
    id: 'p08',
    number: 8,
    slug: 'log-line-parser',
    title: 'Analyser une ligne de log',
    moduleId: 'm03',
    level: 'moyen',
    packageName: 'problems.strings',
    summary: 'Découper « 2026-11-29T10:15:02 ERROR [payment-service] Timeout » en date, niveau, service et message.',
    statement: [
      p('Vous écrivez un petit outil d’analyse de logs, avant de passer à un outil comme la suite ELK. Chaque ligne a ce format :'),
      p('`<date ISO-8601> <NIVEAU> [<service>] <message>`'),
      p('Écrivez `parse(String line)` qui renvoie un `LogEntry` (fichier fourni). La méthode lève une `IllegalArgumentException` si :'),
      list([
        'la ligne est `null` ou vide ;',
        'la structure ne respecte pas le format (crochets manquants, espaces manquants) ;',
        'la date n’est pas une date ISO valide (`LocalDateTime.parse`) ;',
        'le niveau n’est pas `TRACE`, `DEBUG`, `INFO`, `WARN` ou `ERROR` ;',
        'le nom du service est vide.',
      ]),
      p('Le message est tout ce qui suit le crochet fermant, sans les espaces aux extrémités. Il peut être vide.'),
    ],
    examples: [
      { input: 'parse("2026-11-29T10:15:02 ERROR [payment-service] Timeout after 3000 ms").service()', output: '"payment-service"' },
      { input: 'parse("2026-11-29T10:15:02 FATAL [api] Boom")', output: 'IllegalArgumentException' },
    ],
    constraints: ['Une ligne ne dépasse pas 2 000 caractères'],
    hints: [
      '`indexOf(\' \')` et `indexOf(\' \', from)` donnent les positions des deux premiers espaces.',
      'Le caractère juste après le deuxième espace doit être `[`.',
      'Encapsulez `DateTimeParseException` dans une `IllegalArgumentException` pour garder une seule exception métier.',
    ],
    files: [
      { name: 'LogLineParser.java', editable: true, skeleton: logParser.skeleton, solution: logParser.solution },
      { name: 'LogEntry.java', editable: false, skeleton: logParser.entry, solution: logParser.entry },
    ],
    runClass: 'problems.strings.LogLineParser',
    expectedOutput: [
      '2026-11-29T10:15:02',
      'ERROR',
      'payment-service',
      'Timeout after 3000 ms',
      'LogEntry[timestamp=2026-11-29T10:15:03, level=INFO, service=auth-service, message=User 42 logged in]',
    ],
    testClass: 'problems.strings.LogLineParserTest',
    complexity: 'Temps O(n), mémoire O(n).',
    explanation: 'On repère les positions clés avec `indexOf`, puis on découpe avec `substring`. Chaque validation est une clause de garde avec un message précis : en production, c’est ce message qui vous fera gagner du temps lors d’un incident.',
  },
];
