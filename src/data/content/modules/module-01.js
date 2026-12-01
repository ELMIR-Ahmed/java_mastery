import { p, code, output, analogy, pitfall, tip, note, list, table, h, java } from '../blocks.js';

/** Module 1 — Fondamentaux du langage. */
export default {
  id: 'm01',
  number: 1,
  title: 'Fondamentaux du langage',
  summary: 'Comment un programme Java est compilé et exécuté, les types primitifs, les conversions, les opérateurs et les pièges de calcul qui reviennent sans cesse en entretien.',
  duration: '1 h 15',
  sections: [
    {
      id: 's1',
      title: 'Du code source à la JVM',
      blocks: [
        p('Un programme Java ne s’exécute pas directement sur le processeur. Il passe par deux étapes : la **compilation**, puis l’**exécution** par la machine virtuelle Java (JVM).'),
        list([
          '**Le compilateur `javac`** lit vos fichiers `.java` et produit des fichiers `.class` qui contiennent du **bytecode** : un langage intermédiaire, indépendant du système d’exploitation.',
          '**La JVM** charge ce bytecode, le vérifie, puis l’exécute. Elle commence par l’interpréter, puis le **compilateur JIT** (Just-In-Time) traduit en code machine natif les méthodes les plus utilisées, pour aller plus vite.',
          '**Le JDK** (Java Development Kit) contient tout ce qu’il faut pour développer : `javac`, la JVM, la bibliothèque standard et des outils (`jar`, `javadoc`, `jshell`…).',
          '**Le JRE** (Java Runtime Environment) désignait l’environnement d’exécution seul (JVM et bibliothèques). Depuis Java 11, il n’est plus distribué séparément : on installe le JDK, ou on produit un environnement sur mesure avec `jlink`.',
        ]),
        analogy('Le bytecode est comme une recette de cuisine rédigée dans une langue universelle. Chaque pays (Windows, Linux, macOS) a son propre chef, la JVM, qui sait lire cette recette et la préparer avec les ustensiles locaux. Vous écrivez la recette une seule fois : c’est la promesse « Write once, run anywhere ».'),
        h('Un premier programme réaliste'),
        code(java`
package com.shop.orders;

public class OrderApplication {

    public static void main(String[] args) {
        String orderId = "CMD-2026-0042";
        int itemCount = 3;
        System.out.println("Commande " + orderId + " : " + itemCount + " articles");
    }
}`, 'OrderApplication.java'),
        output(`
$ javac -d out src/com/shop/orders/OrderApplication.java
$ java -cp out com.shop.orders.OrderApplication
Commande CMD-2026-0042 : 3 articles

# Depuis Java 11, un fichier unique peut être lancé sans compilation explicite :
$ java OrderApplication.java`, 'Terminal'),
        p('La méthode `main` est le point d’entrée. Sa signature classique est `public static void main(String[] args)` : `public` pour que la JVM puisse l’appeler, `static` pour l’appeler sans créer d’objet, `void` car elle ne renvoie rien, et `args` contient les arguments passés en ligne de commande.'),
        pitfall('Une classe `public` doit être déclarée dans un fichier qui porte **exactement** son nom : `public class OrderApplication` doit se trouver dans `OrderApplication.java`. Un fichier peut contenir plusieurs classes, mais une seule peut être `public`.'),
        note('Java 25 a finalisé les « fichiers source compacts » (JEP 512) : pour un petit programme, on peut écrire directement `void main() { IO.println("Bonjour"); }` sans déclarer de classe. C’est pratique pour apprendre et pour les scripts, mais les projets professionnels gardent la forme classique.', 'Java moderne'),
      ],
    },
    {
      id: 's2',
      title: 'Les 8 types primitifs',
      blocks: [
        p('Java est un langage **fortement et statiquement typé** : chaque variable a un type connu à la compilation, et le compilateur refuse les opérations incohérentes. Il existe deux familles de types : les **types primitifs**, qui contiennent directement une valeur, et les **types référence**, qui désignent un objet.'),
        table(
          ['Type', 'Taille', 'Plage de valeurs', 'Valeur par défaut d’un champ', 'Exemple réel'],
          [
            ['`byte`', '8 bits', '-128 à 127', '`0`', 'octet lu dans un flux réseau'],
            ['`short`', '16 bits', '-32 768 à 32 767', '`0`', 'rarement utilisé'],
            ['`int`', '32 bits', 'environ ±2,1 milliards', '`0`', 'quantité commandée, code HTTP'],
            ['`long`', '64 bits', 'environ ±9,2 × 10^18', '`0L`', 'identifiant en base, horodatage en millisecondes'],
            ['`float`', '32 bits', 'environ 7 chiffres significatifs', '`0.0f`', 'coordonnées graphiques'],
            ['`double`', '64 bits', 'environ 15 chiffres significatifs', '`0.0`', 'mesure de latence moyenne'],
            ['`char`', '16 bits', '0 à 65 535 (caractère Unicode)', '`\'\\u0000\'`', 'séparateur dans un fichier CSV'],
            ['`boolean`', 'non spécifiée', '`true` ou `false`', '`false`', 'compte actif ou non'],
          ],
        ),
        h('Écrire des littéraux'),
        code(java`
long orderId = 9_876_543_210L;   // suffixe L obligatoire au-delà de la plage d'un int
int maxUploadSize = 10_000_000;  // les _ améliorent la lisibilité (Java 7+)
float ratio = 0.75f;             // sans le f, 0.75 est un double : erreur de compilation
double latencyMs = 12.5;
int permissions = 0b0110;        // binaire
int color = 0xFF6DB33F;          // hexadécimal
char separator = ';';
boolean isActive = true;`),
        analogy('Une variable primitive est comme une case de formulaire dans laquelle on écrit directement la valeur : « 42 ». Une variable référence est une case dans laquelle on écrit seulement une adresse : « l’objet se trouve à tel endroit ». Le module 4 détaille cette différence, essentielle en entretien.'),
        pitfall('Un `char` est un **nombre** (son code Unicode). `char c = 65;` compile et vaut `\'A\'`. Et `\'a\' + 1` vaut `98`, pas `"b"` : l’addition se fait sur des entiers. Pour obtenir la lettre suivante, il faut un cast : `(char) (\'a\' + 1)` vaut `\'b\'`.'),
        tip('Choisissez `int` par défaut pour les entiers et `long` dès que la valeur peut dépasser 2 milliards (identifiants, durées en millisecondes, tailles de fichiers). Pour les montants d’argent, n’utilisez **jamais** `double` : utilisez `BigDecimal` (module 3).'),
      ],
    },
    {
      id: 's3',
      title: 'Conversions et casts',
      blocks: [
        p('Convertir une valeur d’un type numérique à un autre peut être **implicite** (automatique et sans risque) ou **explicite** (un cast, avec un risque de perte).'),
        h('Élargissement : automatique'),
        p('Passer d’un type « petit » à un type « grand » est automatique : `byte → short → int → long → float → double`, et `char → int`.'),
        code(java`
int quantity = 3;
long total = quantity;        // OK : int vers long, aucune perte
double average = total;       // OK : long vers double
int code = 'A';               // OK : char vers int, vaut 65`),
        h('Rétrécissement : cast obligatoire'),
        code(java`
double price = 19.99;
int truncated = (int) price;      // 19 : la partie décimale est coupée, pas arrondie
int negative = (int) -3.99;       // -3 : troncature vers zéro
byte overflowed = (byte) 200;     // -56 : seuls les 8 bits de poids faible sont gardés
long big = 123_456_789L;
float approx = big;               // 1.23456792E8 : élargissement… mais perte de précision !`),
        analogy('Un cast, c’est verser le contenu d’une grande bouteille dans un petit verre : le compilateur vous oblige à écrire le cast pour confirmer que vous acceptez que ça déborde.'),
        h('La promotion dans les expressions'),
        p('Dans une opération arithmétique, les `byte`, `short` et `char` sont d’abord **promus en `int`**. Le résultat est donc un `int`, même si les deux opérandes sont des `byte`.'),
        code(java`
short retries = 2;
// retries = retries + 1;   // ERREUR : retries + 1 est un int
retries += 1;               // OK : l'affectation composée contient un cast implicite
retries++;                  // OK aussi

byte a = 10, b = 20;
// byte sum = a + b;        // ERREUR : a + b est un int
int sum = a + b;            // OK`),
        pitfall('`x += y` n’est pas strictement identique à `x = x + y` : il équivaut à `x = (type de x) (x + y)`. Il contient donc un cast caché, qui peut faire perdre des données sans aucun avertissement.'),
      ],
    },
    {
      id: 's4',
      title: 'Opérateurs et ordre d’évaluation',
      blocks: [
        h('Arithmétique'),
        code(java`
System.out.println(7 / 2);     // 3   : division entière entre deux int
System.out.println(7 / 2.0);   // 3.5 : un opérande double suffit
System.out.println(7 % 3);     // 1
System.out.println(-7 % 3);    // -1  : le reste prend le signe du dividende
System.out.println(Math.floorMod(-7, 3)); // 2 : modulo « mathématique »

System.out.println(1.0 / 0);   // Infinity
System.out.println(0.0 / 0);   // NaN (Not a Number)
System.out.println(1 / 0);     // lève ArithmeticException : / by zero`),
        pitfall('Calculer un pourcentage avec des `int` donne souvent zéro : `int rate = successCount / totalCount * 100;` vaut `0` dès que `successCount < totalCount`. Écrivez `successCount * 100.0 / totalCount`.'),
        h('Incrémentation : avant ou après'),
        p('`i++` (post-incrémentation) renvoie l’ancienne valeur **puis** incrémente. `++i` (pré-incrémentation) incrémente **puis** renvoie la nouvelle valeur.'),
        code(java`
int i = 5;
int j = i++ + ++i;   // 5 (puis i = 6) + 7 (i passe à 7) = 12
System.out.println(i + " " + j);  // 7 12`),
        h('Logique et court-circuit'),
        p('`&&` et `||` sont **court-circuités** : l’opérande de droite n’est évalué que si c’est nécessaire. C’est ce qui rend le contrôle de `null` sûr.'),
        code(java`
// Sûr : si user est null, user.isActive() n'est jamais appelé
if (user != null && user.isActive()) {
    grantAccess(user);
}

// Dangereux : & évalue toujours les deux côtés -> NullPointerException si user est null
if (user != null & user.isActive()) { /* ... */ }`),
        h('Opérateur ternaire'),
        code(java`
String label = stock > 0 ? "En stock" : "Rupture de stock";`),
        h('Priorité des opérateurs (du plus prioritaire au moins prioritaire)'),
        table(['Catégorie', 'Opérateurs'], [
          ['Postfixe', '`expr++` `expr--`'],
          ['Unaire', '`++expr` `--expr` `+` `-` `!` `~` `(cast)`'],
          ['Multiplicatif', '`*` `/` `%`'],
          ['Additif', '`+` `-`'],
          ['Décalage', '`<<` `>>` `>>>`'],
          ['Relationnel', '`<` `>` `<=` `>=` `instanceof`'],
          ['Égalité', '`==` `!=`'],
          ['Logique bit à bit', '`&` puis `^` puis `|`'],
          ['Logique conditionnelle', '`&&` puis `||`'],
          ['Ternaire', '`? :`'],
          ['Affectation', '`=` `+=` `-=` `*=` …'],
        ]),
        pitfall('L’opérateur `+` est évalué de gauche à droite, et il devient une concaténation dès qu’une `String` apparaît : `1 + 2 + "€"` vaut `"3€"`, mais `"€" + 1 + 2` vaut `"€12"`.'),
      ],
    },
    {
      id: 's5',
      title: 'Débordements et précision',
      blocks: [
        p('Les types numériques ont des limites. Quand un calcul entier les dépasse, Java **ne lève pas d’erreur** : la valeur « fait le tour » et devient négative. C’est un **débordement** (overflow).'),
        analogy('Un compteur kilométrique à 6 chiffres qui affiche 999 999 repasse à 000 000 au kilomètre suivant. Un `int` fait pareil : après 2 147 483 647, il repasse à -2 147 483 648.'),
        h('Un vrai bug de production'),
        p('Un service calcule la durée de validité d’un jeton de session, 30 jours, en millisecondes :'),
        code(java`
int thirtyDaysMs = 30 * 24 * 60 * 60 * 1000;
System.out.println(thirtyDaysMs);   // -1702967296 : débordement !

long fixed = 30L * 24 * 60 * 60 * 1000;   // le L force un calcul en long
System.out.println(fixed);          // 2592000000

// Mieux : laisser l'API java.time faire le calcul
long best = java.time.Duration.ofDays(30).toMillis();`),
        pitfall('Écrire `long ms = 30 * 24 * 60 * 60 * 1000;` ne corrige **pas** le bug : le calcul est fait en `int` (et déborde) **avant** d’être affecté au `long`. C’est le premier opérande qui doit être un `long`.'),
        h('Détecter le débordement'),
        code(java`
int balance = Integer.MAX_VALUE;
int next = Math.addExact(balance, 1);   // lève ArithmeticException au lieu de mentir
System.out.println(Math.abs(Integer.MIN_VALUE)); // -2147483648 : piège classique`),
        h('La précision des nombres à virgule'),
        p('`float` et `double` sont stockés en binaire (norme IEEE 754). Beaucoup de décimaux simples, comme 0,1, n’ont pas de représentation binaire exacte.'),
        code(java`
System.out.println(0.1 + 0.2);          // 0.30000000000000004
System.out.println(0.1 + 0.2 == 0.3);   // false
System.out.println(Double.NaN == Double.NaN); // false : NaN n'est égal à rien

// Comparer des doubles avec une tolérance
boolean close = Math.abs((0.1 + 0.2) - 0.3) < 1e-9;   // true`),
        tip('Pour l’argent, utilisez `BigDecimal` ou des entiers en centimes (`long amountInCents`). Pour comparer des `double`, utilisez une tolérance (epsilon) plutôt que `==`.'),
      ],
    },
    {
      id: 's6',
      title: 'Variables, portée et var',
      blocks: [
        h('Trois sortes de variables'),
        table(['Sorte', 'Déclarée', 'Durée de vie', 'Initialisation'], [
          ['Locale', 'dans une méthode ou un bloc', 'jusqu’à la fin du bloc', '**obligatoire** avant lecture'],
          ['D’instance (champ)', 'dans la classe, sans `static`', 'aussi longtemps que l’objet', 'valeur par défaut automatique'],
          ['De classe', 'dans la classe, avec `static`', 'aussi longtemps que la classe est chargée', 'valeur par défaut automatique'],
        ]),
        code(java`
public class CartService {
    private static int createdCarts;      // de classe : partagée par tous les objets
    private int itemCount;                 // d'instance : 0 par défaut

    public int computeShipping(int weightGrams) {
        int fee;                           // locale : pas de valeur par défaut
        // System.out.println(fee);        // ERREUR : variable might not have been initialized
        if (weightGrams > 2_000) {
            fee = 990;
        } else {
            fee = 490;
        }
        return fee;                        // OK : fee est affectée dans tous les chemins
    }
}`),
        h('La portée'),
        p('Une variable n’existe que dans le bloc `{ }` où elle est déclarée. Une variable déclarée dans une boucle `for` n’existe plus après la boucle.'),
        code(java`
for (int attempt = 1; attempt <= 3; attempt++) {
    String message = "Tentative " + attempt;
}
// System.out.println(attempt);   // ERREUR : attempt n'existe plus ici`),
        h('L’inférence de type avec var (Java 10)'),
        p('`var` laisse le compilateur déduire le type d’une variable **locale** à partir de sa valeur initiale. Le typage reste **statique** : le type est fixé à la compilation et ne change jamais.'),
        code(java`
var orders = new ArrayList<Order>();   // type déduit : ArrayList<Order>
var count = 10;                        // int
// count = "dix";                      // ERREUR : count est un int pour toujours

// var total;                          // ERREUR : il faut une valeur initiale
// var nothing = null;                 // ERREUR : impossible de déduire un type
// private var name;                   // ERREUR : interdit pour les champs
// public void pay(var amount) {}      // ERREUR : interdit pour les paramètres`),
        pitfall('`var` n’est pas un mot-clé réservé mais un « nom de type réservé » : `int var = 3;` compile encore, pour ne pas casser l’ancien code. En revanche, on ne peut plus nommer une classe `var`.'),
        tip('Utilisez `var` quand le type est évident à droite (`var client = new HttpClient();`). Évitez-le quand il cache une information utile (`var result = service.process();` : quel type ?).'),
        h('Constantes et conventions de nommage'),
        code(java`
public static final int MAX_LOGIN_ATTEMPTS = 5;   // constante : MAJUSCULES_AVEC_UNDERSCORES
private String customerEmail;                      // variable et méthode : camelCase
public class PaymentGateway { }                    // classe : PascalCase
package com.bank.payments;                         // package : minuscules`),
      ],
    },
    {
      id: 's7',
      title: 'Les types numériques en détail',
      blocks: [
        h('Comment un entier est stocké : le complément à deux'),
        p('Les types entiers de Java sont **signés** et stockés en **complément à deux** : le bit de poids fort indique le signe. C’est ce qui explique la dissymétrie des plages : un `byte` va de -128 à 127, car il y a 128 valeurs négatives, zéro, et 127 valeurs positives.'),
        table(['Valeur', 'Représentation sur 8 bits (byte)'], [
          ['`0`', '`0000 0000`'],
          ['`1`', '`0000 0001`'],
          ['`127` (maximum)', '`0111 1111`'],
          ['`-1`', '`1111 1111`'],
          ['`-128` (minimum)', '`1000 0000`'],
        ]),
        p('Ajouter 1 à 127 donne `1000 0000`, c’est-à-dire -128 : c’est exactement le débordement vu plus haut. Pour obtenir l’opposé d’un nombre, on inverse tous ses bits puis on ajoute 1. Conséquence : `-Integer.MIN_VALUE` vaut encore `Integer.MIN_VALUE`, car son opposé n’est pas représentable.'),
        h('Les constantes utiles'),
        code(java`
Integer.MAX_VALUE;     //  2147483647
Integer.MIN_VALUE;     // -2147483648
Long.MAX_VALUE;        //  9223372036854775807
Double.MAX_VALUE;      //  1.7976931348623157E308
Double.MIN_VALUE;      //  4.9E-324 : le plus petit POSITIF, pas le plus négatif !
Character.MAX_VALUE;   // '￿' (65535)`),
        pitfall('`Double.MIN_VALUE` n’est pas la plus petite valeur négative d’un `double`, mais la plus petite valeur **strictement positive**. Pour initialiser la recherche d’un maximum, utilisez `-Double.MAX_VALUE` ou `Double.NEGATIVE_INFINITY`.'),
        h('Les valeurs spéciales des nombres à virgule'),
        table(['Expression', 'Résultat', 'Remarque'], [
          ['`1.0 / 0`', '`Infinity`', 'pas d’exception'],
          ['`-1.0 / 0`', '`-Infinity`', ''],
          ['`0.0 / 0`', '`NaN`', '« Not a Number »'],
          ['`Double.NaN == Double.NaN`', '`false`', 'tester avec `Double.isNaN(x)`'],
          ['`0.0 == -0.0`', '`true`', 'mais `Double.compare(0.0, -0.0)` vaut 1'],
          ['`(int) Double.NaN`', '`0`', 'cast d’un NaN'],
          ['`(int) 1e20`', '`2147483647`', 'un cast de double vers int est **borné**, il ne déborde pas'],
        ]),
        h('Les caractères et Unicode'),
        p('Un `char` occupe 16 bits et contient une **unité de code UTF-16**. La plupart des caractères (lettres latines, arabes, accents) tiennent dans un seul `char`. Mais certains, comme beaucoup d’émojis, ont besoin de **deux** `char` (une « paire de substitution »).'),
        code(java`
String review = "Super 👍";
review.length();                             // 8 : l'émoji compte pour 2 char
review.codePointCount(0, review.length());   // 7 : nombre réel de caractères
Character.isLetter('é');                     // true
Character.getNumericValue('٣');              // 3 : chiffre arabe-indien, reconnu par Java`),
        tip('Pour limiter la longueur d’un pseudo ou d’un message saisi par un utilisateur, comptez les **code points** plutôt que `length()`, sinon un émoji coupé en deux produira un caractère invalide.'),
        h('Quel type choisir ?'),
        table(['Donnée', 'Type conseillé', 'Pourquoi'], [
          ['quantité, âge, code HTTP', '`int`', 'plage suffisante, type par défaut'],
          ['identifiant de base de données', '`long` (ou `Long` dans une entité)', 'les séquences dépassent vite 2 milliards'],
          ['horodatage, durée en millisecondes', '`long`, ou mieux `Instant` / `Duration`', 'débordement d’un `int` en 25 jours'],
          ['montant d’argent', '`BigDecimal` ou `long` en centimes', 'précision exacte'],
          ['mesure physique, statistique', '`double`', 'précision suffisante, calculs rapides'],
          ['oui ou non', '`boolean`', 'jamais un `int` 0/1'],
          ['octets bruts (fichier, réseau)', '`byte[]`', 'données binaires'],
        ]),
      ],
    },
    {
      id: 's8',
      title: 'Les opérateurs bit à bit',
      blocks: [
        p('Les opérateurs bit à bit travaillent directement sur les bits des entiers. On les rencontre dans les **drapeaux de permissions**, les **calculs de hachage** (comme dans `HashMap`), les protocoles réseau et les questions d’entretien.'),
        table(['Opérateur', 'Nom', 'Exemple', 'Résultat'], [
          ['`&`', 'ET : 1 si les deux bits valent 1', '`0b1100 & 0b1010`', '`0b1000` (8)'],
          ['`|`', 'OU : 1 si au moins un bit vaut 1', '`0b1100 | 0b1010`', '`0b1110` (14)'],
          ['`^`', 'OU exclusif : 1 si les bits sont différents', '`0b1100 ^ 0b1010`', '`0b0110` (6)'],
          ['`~`', 'NON : inverse tous les bits', '`~0`', '`-1`'],
          ['`<<`', 'décalage à gauche (multiplie par 2ⁿ)', '`3 << 4`', '`48`'],
          ['`>>`', 'décalage à droite **signé** (garde le signe)', '`-16 >> 2`', '`-4`'],
          ['`>>>`', 'décalage à droite **non signé** (remplit avec des 0)', '`-16 >>> 28`', '`15`'],
        ]),
        h('Un cas réel : des permissions stockées dans un entier'),
        code(java`
public final class Permission {
    public static final int READ    = 1;        // 0001
    public static final int WRITE   = 1 << 1;   // 0010
    public static final int DELETE  = 1 << 2;   // 0100
    public static final int ADMIN   = 1 << 3;   // 1000

    private Permission() { }

    public static boolean has(int granted, int permission) {
        return (granted & permission) == permission;     // le bit est-il allumé ?
    }
}

int editor = Permission.READ | Permission.WRITE;          // 0011 : combiner avec OU
Permission.has(editor, Permission.WRITE);                 // true
Permission.has(editor, Permission.DELETE);                // false
int withoutWrite = editor & ~Permission.WRITE;            // 0001 : retirer un droit
int toggled = editor ^ Permission.ADMIN;                  // 1011 : basculer un droit`),
        analogy('Un entier utilisé comme ensemble de drapeaux est un **tableau d’interrupteurs** : chaque bit est un interrupteur. `|` en allume, `& ~` en éteint, `^` les bascule, et `&` vérifie s’ils sont allumés.'),
        tip('Dans du code métier moderne, préférez un `EnumSet<Permission>` (module 7) : il est aussi rapide (il utilise des bits en interne) mais beaucoup plus lisible. Les opérateurs bit à bit restent utiles pour les performances extrêmes et les formats binaires.'),
        h('Astuces classiques d’entretien'),
        code(java`
boolean isEven = (n & 1) == 0;                 // pair si le dernier bit vaut 0
boolean isPowerOfTwo = n > 0 && (n & (n - 1)) == 0;   // 8 = 1000, 7 = 0111 : aucun bit commun
int bitsSet = Integer.bitCount(n);             // nombre de bits à 1
int middle = (low + high) >>> 1;               // milieu sans débordement (recherche dichotomique)`),
        pitfall('`(low + high) / 2` peut déborder si `low + high` dépasse `Integer.MAX_VALUE`. Ce bug est resté caché pendant des années dans la recherche dichotomique du JDK. `(low + high) >>> 1` ou `low + (high - low) / 2` l’évitent.'),
        h('Un piège de littéral : le zéro initial'),
        code(java`
int code = 010;        // 8 ! Un 0 au début signifie « octal » (base 8)
int zip = 08;          // erreur de compilation : 8 n'existe pas en base 8`),
      ],
    },
  ],
  keyPoints: [
    '`javac` compile en bytecode, la JVM l’exécute ; le JIT compile en natif le code le plus utilisé.',
    'Il y a 8 types primitifs ; `char` est un nombre, `long` exige le suffixe `L` au-delà d’un `int`.',
    'Élargissement automatique, rétrécissement par cast explicite avec risque de perte.',
    '`byte`, `short` et `char` sont promus en `int` dans les calculs ; `+=` contient un cast caché.',
    'La division entière tronque ; `1 / 0` lève une exception, `1.0 / 0` vaut `Infinity`.',
    'Les entiers débordent sans erreur : utilisez `long`, `Math.addExact` ou `java.time`.',
    '`0.1 + 0.2 != 0.3` : jamais de `double` pour l’argent.',
    'Les variables locales doivent être initialisées ; les champs ont une valeur par défaut.',
    '`var` : variables locales uniquement, avec une valeur initiale, typage toujours statique.',
    'Entiers en complément à deux : `-Integer.MIN_VALUE == Integer.MIN_VALUE` ; `Double.MIN_VALUE` est le plus petit positif.',
    'Opérateurs bit à bit : `&`, `|`, `^`, `~`, `<<`, `>>` (signé), `>>>` (non signé) ; `010` vaut 8 (octal).',
  ],
  sources: [
    { label: 'Oracle — Primitive Data Types (tutoriel officiel)', url: 'https://docs.oracle.com/javase/tutorial/java/nutsandbolts/datatypes.html' },
    { label: 'Oracle — Operators (tutoriel officiel)', url: 'https://docs.oracle.com/javase/tutorial/java/nutsandbolts/operators.html' },
    { label: 'Java Language Specification SE 21 — Chapitre 4, Types, Values, and Variables', url: 'https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html' },
    { label: 'Java Language Specification SE 21 — Chapitre 5, Conversions and Contexts', url: 'https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html' },
    { label: 'JEP 286 — Local-Variable Type Inference (var)', url: 'https://openjdk.org/jeps/286' },
    { label: 'JEP 512 — Compact Source Files and Instance Main Methods', url: 'https://openjdk.org/jeps/512' },
    { label: 'dev.java — Learn Java (site officiel)', url: 'https://dev.java/learn/' },
  ],
};
