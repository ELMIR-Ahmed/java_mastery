import { p, code, output, analogy, pitfall, tip, note, list, table, h, java } from '../blocks.js';

/** Module 3 — String et API de base. */
export default {
  id: 'm03',
  number: 3,
  title: 'String et API de base',
  summary: 'Immuabilité, String Pool, == ou equals, StringBuilder, text blocks, formatage, Math, BigDecimal pour l’argent et java.time pour les dates.',
  duration: '1 h 30',
  sections: [
    {
      id: 's1',
      title: 'String est immuable',
      blocks: [
        p('Une fois créée, une `String` ne peut **jamais** être modifiée. Toutes les méthodes qui semblent la transformer (`toUpperCase()`, `replace()`, `trim()`, `concat()`…) **renvoient une nouvelle `String`** et laissent l’originale intacte.'),
        code(java`
String email = "  Salma.Idrissi@Example.com ";
email.trim();                 // le résultat est perdu : email n'a pas changé
email.toLowerCase();          // idem

String normalized = email.trim().toLowerCase();   // on récupère le nouveau résultat
System.out.println("[" + email + "]");        // [  Salma.Idrissi@Example.com ]
System.out.println("[" + normalized + "]");   // [salma.idrissi@example.com]`),
        analogy('Une `String` est comme un ticket de caisse imprimé : on ne peut pas modifier un ticket déjà imprimé. Pour corriger une ligne, la caisse imprime un **nouveau** ticket. L’ancien existe toujours tant que quelqu’un le garde.'),
        h('Pourquoi Java a fait ce choix'),
        list([
          '**Sécurité** : une URL de base de données, un nom de fichier ou un mot de passe passé à une méthode ne peut pas être modifié en douce après une vérification.',
          '**String Pool** : comme une chaîne ne change jamais, la JVM peut partager le même objet entre tous ceux qui utilisent le même littéral.',
          '**Performance des HashMap** : le `hashCode()` d’une `String` est calculé une seule fois puis mis en cache. C’est idéal pour une clé de `Map`.',
          '**Thread-safety** : un objet immuable peut être partagé entre plusieurs threads sans aucune synchronisation.',
        ]),
        pitfall('Oublier de récupérer le résultat (`name.trim();` seul) est un bug courant. Les IDE et les outils d’analyse comme SonarQube le signalent, parce que l’appel n’a aucun effet.'),
      ],
    },
    {
      id: 's2',
      title: 'String Pool, == et equals',
      blocks: [
        p('`==` compare les **références** : « est-ce le même objet en mémoire ? ». `equals()` compare le **contenu** : « ces deux chaînes ont-elles les mêmes caractères ? ». Pour comparer des chaînes, on utilise **toujours** `equals()`.'),
        p('Les littéraux (`"ADMIN"`) sont stockés dans le **String Pool**, une zone du heap où chaque valeur n’existe qu’une fois. `new String(...)` crée toujours un **nouvel** objet, hors du pool.'),
        code(java`
String s1 = "ADMIN";
String s2 = "ADMIN";
String s3 = new String("ADMIN");

System.out.println(s1 == s2);          // true  : même objet du pool
System.out.println(s1 == s3);          // false : s3 est un autre objet
System.out.println(s1.equals(s3));     // true  : même contenu
System.out.println(s1 == s3.intern()); // true  : intern() renvoie la version du pool`),
        h('Constantes calculées à la compilation'),
        code(java`
String full = "java";
String c1 = "ja" + "va";        // calculé par le compilateur : c'est le littéral "java"
System.out.println(full == c1); // true

String prefix = "ja";
String c2 = prefix + "va";      // calculé à l'exécution : nouvel objet
System.out.println(full == c2); // false

final String constant = "ja";
String c3 = constant + "va";    // variable final initialisée par une constante : calcul à la compilation
System.out.println(full == c3); // true`),
        analogy('Le String Pool ressemble à l’annuaire d’une entreprise : si deux services ont besoin du numéro du support, ils consultent la même fiche au lieu d’en créer chacun une copie. `new String("...")`, c’est imprimer sa propre fiche, même si le contenu est identique.'),
        h('Comparer sans risque'),
        code(java`
String role = request.getParameter("role");   // peut être null

if (role.equals("ADMIN")) { }            // NullPointerException si role est null
if ("ADMIN".equals(role)) { }            // sûr : renvoie false si role est null
if (Objects.equals(role, expected)) { }  // sûr des deux côtés
if ("admin".equalsIgnoreCase(role)) { }  // sans tenir compte de la casse`),
        pitfall('`s1 == s2` peut renvoyer `true` par hasard (deux littéraux) et faire croire que le code fonctionne. En production, les chaînes viennent d’une requête HTTP ou d’une base de données : ce ne sont pas les objets du pool, et `==` renvoie `false`.'),
        pitfall('Combien d’objets crée `new String("ADMIN")` ? Réponse attendue : **un ou deux**. Un objet dans le heap à chaque fois, plus le littéral `"ADMIN"` dans le pool s’il n’y était pas encore.'),
      ],
    },
    {
      id: 's3',
      title: 'Les méthodes essentielles de String',
      blocks: [
        p('Prenons une vraie ligne de log applicatif et analysons-la :'),
        code(java`
String line = "2026-11-29T10:15:02 ERROR [payment-service] Timeout after 3000 ms";

line.length();                       // 65
line.charAt(20);                     // 'E'
line.indexOf('[');                   // 26 (première occurrence), -1 si absent
line.substring(27, line.indexOf(']')); // "payment-service" : fin EXCLUE
line.substring(20, 25);              // "ERROR"
line.contains("Timeout");            // true
line.startsWith("2026-11");          // true
line.endsWith("ms");                 // true
line.replace("ERROR", "WARN");       // nouvelle chaîne
line.split(" ");                     // tableau de 7 éléments
line.toUpperCase();                  // nouvelle chaîne
String.join(" | ", "a", "b", "c");   // "a | b | c"`),
        table(['Méthode', 'Rôle', 'Version'], [
          ['`trim()`', 'retire les espaces ASCII (≤ U+0020) aux extrémités', 'Java 1'],
          ['`strip()`', 'retire tous les blancs Unicode aux extrémités', 'Java 11'],
          ['`isEmpty()`', 'longueur égale à 0', 'Java 6'],
          ['`isBlank()`', 'vide ou composée uniquement de blancs', 'Java 11'],
          ['`repeat(n)`', 'répète la chaîne n fois', 'Java 11'],
          ['`lines()`', 'flux des lignes', 'Java 11'],
          ['`formatted(...)`', 'équivalent de `String.format` en méthode d’instance', 'Java 15'],
          ['`chars()`', 'flux des codes des caractères', 'Java 8'],
        ]),
        pitfall('`split()` prend une **expression régulière**. `"192.168.1.10".split(".")` renvoie un tableau **vide**, car `.` signifie « n’importe quel caractère ». Il faut écrire `split("\\\\.")` ou `split(Pattern.quote("."))`.'),
        pitfall('`substring(begin, end)` exclut l’index `end`. Et la longueur du résultat vaut `end - begin`. Un index hors limites lève une `StringIndexOutOfBoundsException`.'),
      ],
    },
    {
      id: 's4',
      title: 'StringBuilder et StringBuffer',
      blocks: [
        p('`StringBuilder` est une chaîne **mutable** : `append()`, `insert()`, `delete()`, `reverse()` modifient **le même objet** au lieu d’en créer un nouveau. On l’utilise pour construire une chaîne en plusieurs étapes, en particulier dans une boucle.'),
        code(java`
// Export CSV de commandes
StringBuilder csv = new StringBuilder("id;client;montant\n");
for (Order order : orders) {
    csv.append(order.getId()).append(';')
       .append(order.getCustomerName()).append(';')
       .append(order.getAmount()).append('\n');   // append renvoie this : on peut chaîner
}
String content = csv.toString();`),
        analogy('Une `String`, c’est une lettre imprimée : chaque correction impose de réimprimer toute la page. Un `StringBuilder`, c’est un brouillon au crayon : on écrit, on efface, on ajoute sur la même feuille, et on imprime une seule fois à la fin avec `toString()`.'),
        h('Pourquoi pas + dans une boucle ?'),
        code(java`
String report = "";
for (int i = 0; i < 10_000; i++) {
    report += "ligne " + i + "\n";   // crée une nouvelle String à CHAQUE tour
}`),
        p('Chaque `+=` copie toute la chaîne existante dans un nouvel objet. Le coût total grandit comme le **carré** du nombre de lignes (O(n²)). Avec `StringBuilder`, il reste proportionnel (O(n)). En revanche, une concaténation simple sur une seule ligne (`"Bonjour " + name`) est optimisée par le compilateur : inutile de la remplacer.'),
        h('toString() crée une copie indépendante'),
        code(java`
StringBuilder sb = new StringBuilder("CMD-");
String first = sb.toString();   // "CMD-" : nouvelle String, copie du contenu
sb.append("42");
System.out.println(first);      // CMD-   : la String n'a pas bougé
System.out.println(sb);         // CMD-42`),
        h('Les autres pièges de StringBuilder'),
        code(java`
StringBuilder a = new StringBuilder("abc");
StringBuilder b = new StringBuilder("abc");
System.out.println(a.equals(b));                    // false : equals() n'est pas redéfini
System.out.println(a.toString().equals(b.toString())); // true
System.out.println(a.compareTo(b) == 0);            // true (Java 11+)
System.out.println("abc".contentEquals(a));         // true

StringBuilder sb = new StringBuilder("12345");
sb.reverse();          // "54321" : modifie sb lui-même
sb.setLength(2);       // "54" : tronque
sb.insert(0, '#');     // "#54"
sb.deleteCharAt(0);    // "54"`),
        table(['', '`String`', '`StringBuilder`', '`StringBuffer`'], [
          ['Mutable', 'non', 'oui', 'oui'],
          ['Thread-safe', 'oui (immuable)', 'non', 'oui (méthodes `synchronized`)'],
          ['Performance', 'copie à chaque modification', 'la plus rapide', 'plus lente (verrous)'],
          ['Usage', 'valeurs, clés de Map', 'construction de chaînes', 'code ancien, rarement utile'],
        ]),
        tip('Un `StringBuilder` grandit automatiquement (capacité initiale de 16 caractères). Si vous connaissez à peu près la taille finale, `new StringBuilder(4096)` évite des réallocations.'),
      ],
    },
    {
      id: 's5',
      title: 'Text blocks et formatage',
      blocks: [
        p('Les **text blocks** (Java 15) permettent d’écrire du texte sur plusieurs lignes sans `\\n` ni guillemets échappés. Idéal pour du JSON, du SQL ou du HTML dans les tests.'),
        code(java`
String query = """
        SELECT o.id, o.total
        FROM orders o
        WHERE o.status = 'PAID'
          AND o.created_at >= ?
        ORDER BY o.created_at DESC
        """;

String payload = """
        {
          "orderId": "%s",
          "amount": %d
        }
        """.formatted(orderId, amountCents);`),
        p('L’indentation commune à toutes les lignes est retirée automatiquement : seule l’indentation **relative** est conservée. Le guillemet de fermeture placé sur sa propre ligne ajoute un saut de ligne final.'),
        h('Formater des valeurs'),
        code(java`
String line = String.format("%-10s | %5d | %8.2f%n", "CMD-42", 3, 129.5);
// "CMD-42     |     3 |   129,50" ou "129.50" selon la Locale par défaut !

String.format(Locale.ROOT, "%.2f", 129.5);   // "129.50" quelle que soit la machine
"Bonjour %s".formatted(name);                // Java 15`),
        table(['Spécificateur', 'Signification'], [
          ['`%s`', 'chaîne (appelle `toString()`)'],
          ['`%d`', 'entier'],
          ['`%.2f`', 'décimal avec 2 chiffres après la virgule'],
          ['`%5d` / `%-10s`', 'largeur minimale, alignée à droite / à gauche'],
          ['`%n`', 'saut de ligne adapté au système'],
        ]),
        pitfall('`String.format` utilise la **Locale** de la machine : sur un serveur français, `%.2f` produit une virgule. Un fichier CSV ou un JSON généré ainsi peut devenir invalide. Précisez la Locale (`Locale.ROOT`) pour les formats techniques.'),
      ],
    },
    {
      id: 's6',
      title: 'Math et BigDecimal',
      blocks: [
        h('La classe Math'),
        code(java`
Math.max(3, 7);         // 7
Math.min(-1, 4);        // -1
Math.abs(-12);          // 12
Math.pow(2, 10);        // 1024.0 (toujours un double)
Math.sqrt(144);         // 12.0
Math.round(2.5);        // 3   (renvoie un long pour un double)
Math.round(-2.5);       // -2  : arrondi vers le haut, pas « vers l'extérieur »
Math.floor(-2.5);       // -3.0
Math.ceil(2.1);         // 3.0
Math.floorMod(-7, 3);   // 2
Math.clamp(150, 0, 100);// 100 (Java 21) : borne une valeur`),
        h('BigDecimal pour l’argent'),
        p('`BigDecimal` représente un nombre décimal **exact**, avec une précision arbitraire. C’est le type standard pour les montants dans les banques, les sites e-commerce et les logiciels de facturation.'),
        code(java`
BigDecimal unitPrice = new BigDecimal("19.99");
BigDecimal quantity = BigDecimal.valueOf(3);
BigDecimal vatRate = new BigDecimal("0.20");

BigDecimal subtotal = unitPrice.multiply(quantity);                  // 59.97
BigDecimal vat = subtotal.multiply(vatRate)
                         .setScale(2, RoundingMode.HALF_UP);         // 11.99 (11.994 arrondi)
BigDecimal total = subtotal.add(vat);                                // 71.96`),
        h('Les quatre pièges de BigDecimal'),
        code(java`
// 1. Le constructeur double hérite de l'imprécision du double
new BigDecimal(0.1);        // 0.1000000000000000055511151231257827021181583404541015625
new BigDecimal("0.1");      // 0.1 exact
BigDecimal.valueOf(0.1);    // 0.1 (passe par Double.toString)

// 2. BigDecimal est immuable : le résultat doit être récupéré
BigDecimal balance = new BigDecimal("100.00");
balance.add(new BigDecimal("50.00"));        // résultat perdu, balance vaut toujours 100.00
balance = balance.add(new BigDecimal("50.00"));

// 3. equals compare aussi l'échelle (le nombre de décimales)
new BigDecimal("2.0").equals(new BigDecimal("2.00"));        // false
new BigDecimal("2.0").compareTo(new BigDecimal("2.00")) == 0; // true

// 4. Une division infinie lève une exception
BigDecimal.ONE.divide(new BigDecimal("3"));                      // ArithmeticException
BigDecimal.ONE.divide(new BigDecimal("3"), 2, RoundingMode.HALF_EVEN); // 0.33`),
        analogy('`double` est une règle graduée en millimètres : parfaite pour mesurer, mais elle arrondit forcément. `BigDecimal` est un comptable qui écrit chaque centime à la main : plus lent, mais il ne perd jamais un centime.'),
        tip('`RoundingMode.HALF_EVEN` (arrondi « du banquier ») limite les biais d’arrondi sur de grands volumes ; `HALF_UP` correspond à l’arrondi appris à l’école et à de nombreuses règles de facturation. Le choix dépend de la règle métier.'),
      ],
    },
    {
      id: 's7',
      title: 'Les dates avec java.time',
      blocks: [
        p('Depuis Java 8, l’API `java.time` remplace `Date` et `Calendar`, connues pour leurs bugs. Ses classes sont **immuables** et thread-safe.'),
        table(['Classe', 'Représente', 'Exemple réel'], [
          ['`LocalDate`', 'une date sans heure', 'date de naissance, date d’échéance d’une facture'],
          ['`LocalTime`', 'une heure sans date', 'heure d’ouverture d’un service client'],
          ['`LocalDateTime`', 'date et heure, sans fuseau', 'créneau de rendez-vous affiché'],
          ['`ZonedDateTime`', 'date et heure avec fuseau', 'réunion entre Casablanca et Paris'],
          ['`Instant`', 'un point précis sur la ligne du temps (UTC)', 'horodatage d’un événement, colonne `created_at`'],
          ['`Duration`', 'une durée en secondes et nanosecondes', 'timeout d’un appel HTTP'],
          ['`Period`', 'une durée en années, mois et jours', 'durée d’un abonnement'],
        ]),
        code(java`
LocalDate start = LocalDate.of(2026, 1, 31);         // les mois commencent à 1 (janvier = 1)
LocalDate renewal = start.plusMonths(1);               // 2026-02-28 : ajusté au dernier jour valide
long days = ChronoUnit.DAYS.between(start, renewal);   // 28
boolean expired = LocalDate.now().isAfter(renewal);

Duration timeout = Duration.ofSeconds(30);
Instant createdAt = Instant.now();
ZonedDateTime meeting = ZonedDateTime.of(2026, 12, 1, 14, 0, 0, 0, ZoneId.of("Africa/Casablanca"));
ZonedDateTime inParis = meeting.withZoneSameInstant(ZoneId.of("Europe/Paris"));

DateTimeFormatter fr = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm");
String label = LocalDateTime.of(2026, 11, 29, 9, 5).format(fr);   // "29/11/2026 09:05"
LocalDate parsed = LocalDate.parse("2026-11-29");                  // format ISO par défaut`),
        pitfall('Comme `String`, les objets `java.time` sont immuables : `date.plusDays(1);` seul ne change rien. Écrivez `date = date.plusDays(1);`.'),
        pitfall('Dans un motif de format, `MM` signifie mois et `mm` minutes. Et `YYYY` est l’année « basée sur la semaine » : le 29 décembre 2025 s’affiche « 2026 » avec `YYYY`. Ce bug a déjà touché de vraies applications en production. Utilisez `yyyy` (ou `uuuu`).'),
        note('Stockez les instants en UTC (`Instant`) et convertissez dans le fuseau de l’utilisateur au moment de l’affichage. C’est la règle dans la plupart des systèmes distribués.'),
      ],
    },
  ],
  keyPoints: [
    '`String` est immuable : ses méthodes renvoient une nouvelle chaîne.',
    '`==` compare les références, `equals()` le contenu ; préférez `"CONST".equals(var)`.',
    'Les littéraux sont dans le String Pool ; `new String()` crée toujours un nouvel objet.',
    '`split()` prend une regex ; `substring(a, b)` exclut `b`.',
    '`StringBuilder` est mutable et rapide ; `toString()` en fait une copie indépendante ; `equals()` n’est pas redéfini.',
    '`StringBuffer` est synchronisé, donc thread-safe mais plus lent.',
    'Text blocks (Java 15) pour le JSON et le SQL ; précisez la Locale pour les formats techniques.',
    '`BigDecimal` pour l’argent : constructeur `String`, résultat à récupérer, `compareTo` plutôt qu’`equals`.',
    '`java.time` est immuable ; `MM` = mois, `mm` = minutes, `yyyy` et non `YYYY`.',
  ],
  sources: [
    { label: 'Java SE 21 API — java.lang.String', url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html' },
    { label: 'Java SE 21 API — java.lang.StringBuilder', url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/StringBuilder.html' },
    { label: 'Java SE 21 API — java.math.BigDecimal', url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/math/BigDecimal.html' },
    { label: 'Oracle — Date Time (tutoriel officiel)', url: 'https://docs.oracle.com/javase/tutorial/datetime/index.html' },
    { label: 'JEP 378 — Text Blocks', url: 'https://openjdk.org/jeps/378' },
    { label: 'JEP 280 — Indify String Concatenation', url: 'https://openjdk.org/jeps/280' },
    { label: 'Java Language Specification SE 21 — 15.29, Constant Expressions', url: 'https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.29' },
  ],
};
