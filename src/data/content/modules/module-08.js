import { p, code, output, analogy, pitfall, tip, note, list, table, h, java } from '../blocks.js';

/** Module 8 — Wrappers et autoboxing. */
export default {
  id: 'm08',
  number: 8,
  title: 'Wrappers et autoboxing',
  summary: 'Les classes Integer, Long, Boolean…, l’autoboxing, le cache des entiers, les NullPointerException cachées et les conversions depuis du texte.',
  duration: '45 min',
  sections: [
    {
      id: 's1',
      title: 'Pourquoi des classes wrappers',
      blocks: [
        p('Chaque type primitif a une classe « enveloppe » (**wrapper**) dans `java.lang`. Elle est nécessaire partout où Java attend un **objet** : collections, generics, valeurs absentes (`null`).'),
        table(['Primitif', 'Wrapper', 'Exemple d’utilisation'], [
          ['`byte`', '`Byte`', ''],
          ['`short`', '`Short`', ''],
          ['`int`', '`Integer`', '`List<Integer>` des quantités d’un panier'],
          ['`long`', '`Long`', 'identifiant `Long id` d’une entité JPA (null tant qu’elle n’est pas enregistrée)'],
          ['`float`', '`Float`', ''],
          ['`double`', '`Double`', '`Map<String, Double>` des temps de réponse moyens'],
          ['`char`', '`Character`', '`Character.isDigit(c)`'],
          ['`boolean`', '`Boolean`', 'case à cocher facultative d’un formulaire : vrai, faux ou non renseignée'],
        ]),
        list([
          'Les wrappers sont **immuables** et `final`.',
          'Ils peuvent valoir `null`, ce qui représente une valeur **absente** : utile pour une colonne SQL nullable.',
          'Ils offrent des méthodes utilitaires : `Integer.parseInt`, `Integer.MAX_VALUE`, `Character.isLetter`, `Long.compare`…',
        ]),
        analogy('Un primitif est un **billet** dans votre main. Un wrapper est une **enveloppe** qui contient ce billet : on peut la ranger dans un classeur (une collection), l’étiqueter… ou se retrouver avec une enveloppe vide (`null`).'),
      ],
    },
    {
      id: 's2',
      title: 'Autoboxing et unboxing',
      blocks: [
        p('Depuis Java 5, le compilateur convertit automatiquement : **autoboxing** (primitif vers wrapper) et **unboxing** (wrapper vers primitif).'),
        code(java`
List<Integer> quantities = new ArrayList<>();
quantities.add(3);                   // autoboxing : quantities.add(Integer.valueOf(3))
int first = quantities.get(0);       // unboxing   : quantities.get(0).intValue()

Integer stock = 10;                  // Integer.valueOf(10)
stock++;                             // unboxing, addition, puis autoboxing d'un NOUVEL Integer`),
        h('Le coût caché dans les boucles'),
        code(java`
Long total = 0L;                     // wrapper par erreur
for (long i = 0; i < 1_000_000; i++) {
    total += i;                      // crée jusqu'à un million d'objets Long !
}

long fastTotal = 0L;                 // primitif : aucun objet créé
for (long i = 0; i < 1_000_000; i++) {
    fastTotal += i;
}`),
        tip('Préférez toujours les primitifs pour les calculs et les compteurs. N’utilisez un wrapper que lorsqu’un objet est obligatoire (collection, generics) ou que `null` a un sens métier.'),
      ],
    },
    {
      id: 's3',
      title: 'Le cache des entiers et le piège de ==',
      blocks: [
        p('`Integer.valueOf(n)` (utilisé par l’autoboxing) renvoie un objet **mis en cache** pour les valeurs de **-128 à 127**. Au-delà, il crée un nouvel objet à chaque fois.'),
        code(java`
Integer a = 127, b = 127;
System.out.println(a == b);        // true  : même objet du cache

Integer c = 128, d = 128;
System.out.println(c == d);        // false : deux objets différents
System.out.println(c.equals(d));   // true  : même valeur`),
        analogy('Une banque garde en réserve des enveloppes pré-remplies pour les petits montants courants (de -128 à 127) et les distribue à tout le monde. Pour un montant plus élevé, elle prépare une enveloppe neuve à chaque demande : deux clients reçoivent deux enveloppes différentes, même si elles contiennent la même somme.'),
        pitfall('Ce bug passe tous les tests avec de petites valeurs, puis casse en production. Exemple réel : comparer deux identifiants `Long` avec `==` fonctionne pour les 127 premiers clients, puis plus du tout. **Comparez toujours les wrappers avec `equals()`** (ou `Objects.equals()` si l’un peut être `null`).'),
        list([
          '`Long`, `Short` et `Byte` ont le même cache de -128 à 127 ; `Character` de 0 à 127 ; `Boolean` n’a que deux objets, `TRUE` et `FALSE`.',
          '`new Integer(5)` est déprécié (marqué pour suppression depuis Java 16) : utilisez `Integer.valueOf(5)`.',
          '`Integer.valueOf(1).equals(Long.valueOf(1))` vaut `false` : `equals` vérifie aussi le type.',
        ]),
      ],
    },
    {
      id: 's4',
      title: 'NullPointerException à l’unboxing',
      blocks: [
        p('Unboxer un wrapper `null` lève une `NullPointerException`, souvent sur une ligne qui ne contient aucun appel de méthode visible.'),
        code(java`
Map<String, Integer> stockBySku = new HashMap<>();
int stock = stockBySku.get("SKU-404");          // NullPointerException : get() renvoie null

int safe = stockBySku.getOrDefault("SKU-404", 0);  // 0

Integer discount = null;
if (discount > 10) { }                          // NullPointerException : unboxing pour comparer`),
        h('Le piège du ternaire'),
        p('Quand un opérateur ternaire mélange un `int` et un `Integer`, le résultat est de type `int` : l’`Integer` est unboxé, même si on l’affecte ensuite à un `Integer`.'),
        code(java`
Map<String, Integer> limits = new HashMap<>();
boolean premium = true;

Integer limit = premium ? limits.get("premium") : 0;   // NullPointerException !
// limits.get(...) vaut null, et le type du ternaire est int (à cause du 0)

Integer fixed = premium ? limits.get("premium") : Integer.valueOf(0);   // null, sans exception`),
        pitfall('Une entité JPA avec un champ `Integer` mappé sur une colonne nullable, lu dans un `int`, provoque une NPE dès qu’une ligne a la valeur `NULL` en base. Gardez le wrapper tant que la valeur peut être absente.'),
      ],
    },
    {
      id: 's5',
      title: 'Convertir depuis du texte',
      blocks: [
        table(['Méthode', 'Renvoie', 'Si le texte est invalide'], [
          ['`Integer.parseInt("42")`', '`int`', '`NumberFormatException`'],
          ['`Integer.valueOf("42")`', '`Integer` (avec cache)', '`NumberFormatException`'],
          ['`Long.parseLong("9000000000")`', '`long`', '`NumberFormatException`'],
          ['`Double.parseDouble("19.99")`', '`double`', '`NumberFormatException`'],
          ['`Boolean.parseBoolean("yes")`', '`false`', 'jamais d’exception : tout sauf « true » (sans casse) donne `false`'],
        ]),
        code(java`
// Lire un paramètre de pagination dans une requête HTTP : ?page=abc
static int pageParam(String raw, int defaultValue) {
    if (raw == null || raw.isBlank()) {
        return defaultValue;
    }
    try {
        return Integer.parseInt(raw.strip());
    } catch (NumberFormatException e) {
        return defaultValue;
    }
}

Integer.parseInt("ff", 16);          // 255 : base 16
Integer.parseInt(" 42");             // NumberFormatException : les espaces ne sont pas acceptés
Integer.parseInt("2147483648");      // NumberFormatException : dépasse Integer.MAX_VALUE`),
        h('Méthodes utilitaires fréquentes'),
        code(java`
Integer.compare(a, b);        // -1, 0 ou 1, sans risque de débordement
Integer.toBinaryString(10);   // "1010"
Integer.sum(a, b);            // utile comme référence de méthode : Integer::sum
Character.isDigit('7');       // true
Character.getNumericValue('7');   // 7`),
        note('`Boolean.parseBoolean` ne lève jamais d’exception : un paramètre mal écrit (« ture ») devient silencieusement `false`. Pour une configuration, validez explicitement les valeurs acceptées.'),
      ],
    },
    {
      id: 's6',
      title: 'Les pièges des collections de wrappers',
      blocks: [
        h('remove(int) ou remove(Object) ?'),
        code(java`
List<Integer> orderIds = new ArrayList<>(List.of(10, 20, 30));
orderIds.remove(1);                       // supprime l'élément à l'INDEX 1 (20)
System.out.println(orderIds);             // [10, 30]

orderIds.remove(Integer.valueOf(10));     // supprime l'élément de VALEUR 10
System.out.println(orderIds);             // [30]`),
        p('`List` a deux méthodes `remove` : `remove(int index)` et `remove(Object o)`. Avec un `int`, la surcharge exacte (`remove(int)`) gagne, sans autoboxing (module 4, phase 1 de la résolution).'),
        h('Comparer avec null sans risque'),
        code(java`
Integer expected = 42;
Integer actual = null;
Objects.equals(expected, actual);   // false, sans exception
// expected.equals(actual);         // false
// actual.equals(expected);         // NullPointerException`),
        tip('Pour une valeur numérique facultative renvoyée par une méthode, `OptionalInt` (ou `Optional<Integer>`) exprime l’absence plus clairement qu’un `Integer` qui peut être `null` (module 10).'),
      ],
    },
  ],
  keyPoints: [
    'Chaque primitif a un wrapper immuable ; il peut valoir `null` et se ranger dans une collection.',
    'L’autoboxing appelle `valueOf()`, l’unboxing `xxxValue()` ; évitez les wrappers dans les calculs.',
    'Cache de -128 à 127 : `==` entre wrappers est un bug ; utilisez `equals()` ou `Objects.equals()`.',
    'Unboxer `null` lève une `NullPointerException`, y compris dans un ternaire mixte `int`/`Integer`.',
    '`parseInt` lève `NumberFormatException` ; `Boolean.parseBoolean` ne lève jamais d’exception.',
    '`list.remove(1)` supprime l’index 1 ; `list.remove(Integer.valueOf(1))` supprime la valeur 1.',
  ],
  sources: [
    { label: 'Oracle — Autoboxing and Unboxing (tutoriel officiel)', url: 'https://docs.oracle.com/javase/tutorial/java/data/autoboxing.html' },
    { label: 'Java SE 21 API — java.lang.Integer', url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Integer.html' },
    { label: 'Java Language Specification SE 21 — 5.1.7, Boxing Conversion', url: 'https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.1.7' },
    { label: 'Java Language Specification SE 21 — 15.25, Conditional Operator', url: 'https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.25' },
  ],
};
