import { p, list, java } from '../blocks.js';
import { twoVersions, utilityClass } from './template.js';

/* ---------- p17 : paramètres de requête ---------- */

const requestParams = utilityClass({
  pkg: 'problems.wrappers',
  imports: ['java.util.Objects'],
  doc: 'Lit les paramètres de pagination et de filtre d\'une requête HTTP, reçus sous forme de texte.',
  name: 'RequestParams',
  fields: java`
public static final int DEFAULT_PAGE = 1;
public static final int DEFAULT_SIZE = 20;
public static final int MAX_SIZE = 100;`,
  methods: [
    {
      doc: java`
@param raw valeur du paramètre "page", éventuellement null, vide ou entourée d'espaces
@return le numéro de page ; DEFAULT_PAGE si la valeur est absente, invalide ou inférieure à 1`,
      signature: 'public static int parsePage(String raw)',
      body: java`
Integer value = tryParse(raw);
return value == null || value < 1 ? DEFAULT_PAGE : value;`,
    },
    {
      doc: java`
@param raw valeur du paramètre "size"
@return la taille de page ; DEFAULT_SIZE si absente ou invalide, ramenée dans l'intervalle [1, MAX_SIZE]`,
      signature: 'public static int parseSize(String raw)',
      body: java`
Integer value = tryParse(raw);
if (value == null) {
    return DEFAULT_SIZE;
}
return Math.max(1, Math.min(MAX_SIZE, value));`,
    },
    {
      doc: java`
@param raw valeur d'un filtre facultatif "customerId"
@return null si la valeur est absente ou vide, sinon l'identifiant
@throws IllegalArgumentException si la valeur n'est pas un nombre entier`,
      signature: 'public static Long parseOptionalId(String raw)',
      body: java`
if (raw == null || raw.isBlank()) {
    return null;
}
try {
    return Long.valueOf(raw.strip());
} catch (NumberFormatException e) {
    throw new IllegalArgumentException("Identifiant invalide : " + raw, e);
}`,
    },
    {
      doc: java`
@return true si les deux identifiants sont égaux ou tous les deux null ; ne lève jamais d'exception`,
      signature: 'public static boolean sameId(Long first, Long second)',
      body: 'return Objects.equals(first, second);',
    },
  ],
  helpers: java`
private static Integer tryParse(String raw) {
    if (raw == null || raw.isBlank()) {
        return null;
    }
    try {
        return Integer.valueOf(raw.strip());
    } catch (NumberFormatException e) {
        return null;
    }
}`,
  main: java`
System.out.println(parsePage(" 3 "));
System.out.println(parsePage("abc"));
System.out.println(parseSize("500"));
System.out.println(parseOptionalId(""));
System.out.println(sameId(1000L, 1000L));
System.out.println(sameId(null, 7L));`,
});

/* ---------- p18 : endpoints les plus appelés ---------- */

const accessLog = utilityClass({
  pkg: 'problems.collections',
  imports: ['java.util.ArrayList', 'java.util.Comparator', 'java.util.HashMap', 'java.util.List', 'java.util.Map'],
  doc: 'Analyse un journal d\'accès d\'API. Chaque ligne a la forme "METHODE CHEMIN STATUT",\npar exemple "GET /api/orders 200".',
  name: 'AccessLogAnalyzer',
  methods: [
    {
      doc: java`
@param lines lignes du journal, toutes bien formées
@param n nombre d'endpoints à renvoyer
@return les n endpoints ("METHODE CHEMIN") les plus appelés, du plus fréquent au moins fréquent ;
        à égalité, par ordre alphabétique ; moins de n s'il y en a moins
@throws IllegalArgumentException si lines est null ou n négatif`,
      signature: 'public static List<String> topEndpoints(List<String> lines, int n)',
      body: java`
if (lines == null || n < 0) {
    throw new IllegalArgumentException("Paramètres invalides");
}
Map<String, Integer> counts = new HashMap<>();
for (String line : lines) {
    String[] parts = line.split(" ");
    counts.merge(parts[0] + " " + parts[1], 1, Integer::sum);
}
List<Map.Entry<String, Integer>> entries = new ArrayList<>(counts.entrySet());
entries.sort(Map.Entry.<String, Integer>comparingByValue(Comparator.reverseOrder())
        .thenComparing(Map.Entry.comparingByKey()));
List<String> top = new ArrayList<>();
for (int i = 0; i < Math.min(n, entries.size()); i++) {
    top.add(entries.get(i).getKey());
}
return top;`,
    },
    {
      doc: java`
@return la proportion de réponses en erreur serveur (statut 500 à 599), entre 0 et 1 ; 0 si le journal est vide`,
      signature: 'public static double serverErrorRate(List<String> lines)',
      body: java`
if (lines.isEmpty()) {
    return 0;
}
int errors = 0;
for (String line : lines) {
    int status = Integer.parseInt(line.split(" ")[2]);
    if (status >= 500 && status <= 599) {
        errors++;
    }
}
return (double) errors / lines.size();`,
    },
  ],
  main: java`
List<String> log = List.of(
        "GET /api/orders 200",
        "POST /api/orders 201",
        "GET /api/orders 200",
        "GET /api/products 503",
        "GET /api/products 200",
        "GET /api/orders 500",
        "DELETE /api/cart 204");
System.out.println(topEndpoints(log, 2));
System.out.println(topEndpoints(log, 10).size());
System.out.println(serverErrorRate(log));`,
});

/* ---------- p19 : cache LRU générique ---------- */

const lruCache = twoVersions(java`
package problems.collections;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

/**
 * Un cache LRU (Least Recently Used) générique, comme ceux qui gardent en mémoire
 * les profils utilisateurs ou les réponses d'API les plus demandés.
 *
 * Règles :
 * - la capacité est strictement positive ;
 * - get et put rendent la clé « la plus récemment utilisée » ;
 * - quand put ajoute une nouvelle clé alors que le cache est plein, la clé la moins récemment utilisée est retirée ;
 * - put sur une clé existante remplace sa valeur sans rien retirer ;
 * - keys() renvoie les clés de la moins récente à la plus récente.
 *
 * @param <K> type des clés
 * @param <V> type des valeurs
 */
public class LruCache<K, V> {

    // TODO : déclarez les champs (une LinkedHashMap est une excellente base)

    /** @throws IllegalArgumentException si capacity n'est pas strictement positive */
    public LruCache(int capacity) {
{{constructor}}
    }

    public Optional<V> get(K key) {
{{get}}
    }

    public void put(K key, V value) {
{{put}}
    }

    public int size() {
{{size}}
    }

    public List<K> keys() {
{{keys}}
    }

    /** Affiche les résultats des exemples : comparez-les avec la sortie attendue sur la plateforme. */
    public static void main(String[] args) {
        LruCache<String, String> profiles = new LruCache<>(2);
        profiles.put("u1", "Salma");
        profiles.put("u2", "Omar");
        profiles.get("u1");
        profiles.put("u3", "Yassine");
        System.out.println(profiles.keys());
        System.out.println(profiles.get("u2").isPresent());
        profiles.put("u1", "Salma I.");
        System.out.println(profiles.get("u1").orElse("?") + " " + profiles.size());
    }
}
`, {
  constructor: java`
if (capacity <= 0) {
    throw new IllegalArgumentException("La capacité doit être strictement positive : " + capacity);
}
this.capacity = capacity;
this.entries = new LinkedHashMap<>(16, 0.75f, true);   // true : ordre d'accès`,
  get: 'return Optional.ofNullable(entries.get(key));   // get() met à jour l\'ordre d\'accès',
  put: java`
entries.put(key, value);
if (entries.size() > capacity) {
    K eldest = entries.keySet().iterator().next();
    entries.remove(eldest);
}`,
  size: 'return entries.size();',
  keys: 'return new ArrayList<>(entries.keySet());',
});
lruCache.solution = lruCache.solution.replace(
  '    // TODO : déclarez les champs (une LinkedHashMap est une excellente base)',
  '    private final int capacity;\n    private final Map<K, V> entries;',
);

/* ---------- p20 : pagination générique ---------- */

const pagination = utilityClass({
  pkg: 'problems.collections',
  imports: ['java.util.List', 'java.util.NoSuchElementException'],
  doc: 'Outils génériques de pagination et de recherche, réutilisables pour n\'importe quel type d\'élément.',
  name: 'Pagination',
  methods: [
    {
      doc: java`
@param items tous les éléments
@param pageNumber numéro de page, à partir de 1
@param pageSize nombre d'éléments par page, strictement positif
@return les éléments de la page demandée (liste vide si la page est au-delà de la fin)
@throws IllegalArgumentException si pageNumber ou pageSize n'est pas strictement positif`,
      signature: 'public static <T> List<T> page(List<T> items, int pageNumber, int pageSize)',
      body: java`
if (pageNumber < 1 || pageSize < 1) {
    throw new IllegalArgumentException("Numéro et taille de page doivent être strictement positifs");
}
long from = (long) (pageNumber - 1) * pageSize;
if (from >= items.size()) {
    return List.of();
}
int to = (int) Math.min(items.size(), from + pageSize);
return List.copyOf(items.subList((int) from, to));`,
    },
    {
      doc: java`
@return le nombre de pages nécessaires (0 s'il n'y a aucun élément)
@throws IllegalArgumentException si totalItems est négatif ou pageSize n'est pas strictement positif`,
      signature: 'public static int totalPages(int totalItems, int pageSize)',
      body: java`
if (totalItems < 0 || pageSize < 1) {
    throw new IllegalArgumentException("Paramètres invalides");
}
return (int) ((totalItems + (long) pageSize - 1) / pageSize);`,
    },
    {
      doc: java`
@return le plus grand élément selon son ordre naturel
@throws NoSuchElementException si la liste est vide`,
      signature: 'public static <T extends Comparable<? super T>> T maxOf(List<? extends T> items)',
      body: java`
if (items.isEmpty()) {
    throw new NoSuchElementException("Liste vide");
}
T best = items.get(0);
for (T item : items) {
    if (item.compareTo(best) > 0) {
        best = item;
    }
}
return best;`,
    },
  ],
  main: java`
List<String> invoices = List.of("FAC-1", "FAC-2", "FAC-3", "FAC-4", "FAC-5");
System.out.println(page(invoices, 2, 2));
System.out.println(page(invoices, 3, 2));
System.out.println(page(invoices, 4, 2));
System.out.println(totalPages(5, 2) + " " + totalPages(0, 10));
System.out.println(maxOf(List.of(120, 450, 300)));`,
});

export default [
  {
    id: 'p17',
    number: 17,
    slug: 'request-params',
    title: 'Paramètres de requête HTTP',
    moduleId: 'm08',
    level: 'facile',
    packageName: 'problems.wrappers',
    summary: 'Convertir des paramètres texte en nombres sans NumberFormatException, sans NullPointerException et sans piège de ==.',
    statement: [
      p('Une API REST reçoit `?page=3&size=50&customerId=42`. Tous les paramètres arrivent sous forme de `String`, parfois absents, vides, entourés d’espaces ou invalides. Le contrôleur ne doit jamais planter pour ça.'),
      list([
        '`parsePage(raw)` : le numéro de page, ou 1 si la valeur est absente, invalide ou inférieure à 1 ;',
        '`parseSize(raw)` : la taille de page, 20 par défaut, ramenée entre 1 et 100 ;',
        '`parseOptionalId(raw)` : `null` si le filtre est absent ou vide, l’identifiant sinon ; une valeur non numérique lève une `IllegalArgumentException` ;',
        '`sameId(a, b)` : compare deux identifiants `Long`, éventuellement `null`, sans jamais lever d’exception.',
      ]),
    ],
    examples: [
      { input: 'parsePage(" 3 ")', output: '3' },
      { input: 'parseSize("500")', output: '100' },
      { input: 'sameId(1000L, 1000L)', output: 'true' },
    ],
    constraints: ['Les espaces aux extrémités sont ignorés'],
    hints: [
      '`Integer.parseInt` refuse les espaces : appelez `strip()` d’abord, et attrapez `NumberFormatException`.',
      'Une petite méthode privée `tryParse` qui renvoie `null` en cas d’échec évite de dupliquer le `try/catch`.',
      'Pourquoi `first == second` serait-il faux pour 1000L ? Pensez au cache des wrappers.',
    ],
    files: [{ name: 'RequestParams.java', editable: true, ...requestParams }],
    runClass: 'problems.wrappers.RequestParams',
    expectedOutput: ['3', '1', '100', 'null', 'true', 'false'],
    testClass: 'problems.wrappers.RequestParamsTest',
    complexity: 'Temps O(k) pour une valeur de k caractères, mémoire O(1).',
    explanation: 'Les wrappers permettent de représenter l’absence (`null`) et de la distinguer d’une valeur. `Objects.equals` compare les valeurs sans risque de `NullPointerException` ni de piège du cache, contrairement à `==`.',
  },
  {
    id: 'p18',
    number: 18,
    slug: 'access-log-analyzer',
    title: 'Endpoints les plus appelés',
    moduleId: 'm09',
    level: 'moyen',
    packageName: 'problems.collections',
    summary: 'Compter les appels par endpoint avec une HashMap, trier par fréquence puis par nom, et calculer un taux d’erreur.',
    statement: [
      p('L’équipe SRE veut savoir quels endpoints de l’API sont les plus sollicités et quel est le taux d’erreurs serveur. Chaque ligne du journal d’accès a la forme `METHODE CHEMIN STATUT`.'),
      list([
        '`topEndpoints(lines, n)` renvoie les `n` endpoints (`"GET /api/orders"`) les plus appelés, du plus fréquent au moins fréquent, et par ordre alphabétique en cas d’égalité ;',
        'si `n` dépasse le nombre d’endpoints distincts, tous sont renvoyés ; `lines` null ou `n` négatif lèvent une `IllegalArgumentException` ;',
        '`serverErrorRate(lines)` renvoie la proportion de statuts entre 500 et 599, ou 0 pour un journal vide.',
      ]),
    ],
    examples: [
      { input: 'topEndpoints(journal de 7 lignes, 2)', output: '[GET /api/orders, GET /api/products]' },
      { input: 'serverErrorRate(journal avec 2 erreurs 5xx sur 8)', output: '0.25' },
    ],
    constraints: ['Jusqu’à 10⁶ lignes : la solution doit être en O(n log n) au plus', 'Les lignes sont toujours bien formées'],
    hints: [
      'Une `HashMap<String, Integer>` et `merge(key, 1, Integer::sum)` comptent en une ligne par élément.',
      'Triez les entrées : `Map.Entry.comparingByValue(Comparator.reverseOrder())` puis `thenComparing(Map.Entry.comparingByKey())`.',
      'Attention à la division entière dans le taux : convertissez en `double` avant de diviser.',
    ],
    files: [{ name: 'AccessLogAnalyzer.java', editable: true, ...accessLog }],
    runClass: 'problems.collections.AccessLogAnalyzer',
    expectedOutput: ['[GET /api/orders, GET /api/products]', '4', '0.2857142857142857'],
    testClass: 'problems.collections.AccessLogAnalyzerTest',
    complexity: 'Temps O(n + k log k) pour n lignes et k endpoints distincts, mémoire O(k).',
    explanation: 'Compter avec une `HashMap` est en O(1) par ligne ; seul le tri des k endpoints distincts coûte O(k log k). Le départage alphabétique rend le résultat déterministe : sans lui, deux exécutions pourraient renvoyer un ordre différent pour des endpoints à égalité.',
  },
  {
    id: 'p19',
    number: 19,
    slug: 'lru-cache',
    title: 'Cache LRU générique',
    moduleId: 'm09',
    level: 'moyen',
    packageName: 'problems.collections',
    summary: 'Implémenter un cache générique qui évince l’élément le moins récemment utilisé, question classique d’entretien.',
    statement: [
      p('Pour soulager la base de données, un service garde en mémoire les profils les plus demandés. La mémoire est limitée : quand le cache est plein, on retire l’élément utilisé il y a le plus longtemps. C’est la politique **LRU** (Least Recently Used).'),
      list([
        '`new LruCache<>(capacity)` : capacité strictement positive, sinon `IllegalArgumentException` ;',
        '`get(key)` renvoie un `Optional` et marque la clé comme récemment utilisée ;',
        '`put(key, value)` ajoute ou remplace ; ajouter une nouvelle clé dans un cache plein retire la moins récemment utilisée ;',
        '`keys()` renvoie les clés de la moins récente à la plus récente ; `size()` leur nombre.',
      ]),
    ],
    examples: [
      { input: 'capacité 2 : put u1, put u2, get u1, put u3', output: 'keys() = [u1, u3] (u2 évincé)' },
      { input: 'put sur une clé existante', output: 'valeur remplacée, rien n’est évincé' },
    ],
    constraints: ['`get` et `put` en O(1)'],
    hints: [
      'Le constructeur `new LinkedHashMap<>(16, 0.75f, true)` crée une map en **ordre d’accès** : chaque `get` ou `put` déplace la clé à la fin.',
      'La clé la moins récente est alors la première : `entries.keySet().iterator().next()`.',
      'Autre approche classique : une `HashMap` vers des nœuds d’une liste doublement chaînée maison.',
    ],
    files: [{ name: 'LruCache.java', editable: true, ...lruCache }],
    runClass: 'problems.collections.LruCache',
    expectedOutput: ['[u1, u3]', 'false', 'Salma I. 2'],
    testClass: 'problems.collections.LruCacheTest',
    complexity: '`get` et `put` : O(1). Mémoire : O(capacité).',
    explanation: 'Une `LinkedHashMap` en ordre d’accès maintient une liste doublement chaînée entre ses entrées : chaque accès déplace l’entrée en fin de liste en O(1). La plus ancienne est donc toujours la première. Une variante consiste à redéfinir `removeEldestEntry` dans une sous-classe de `LinkedHashMap`.',
  },
  {
    id: 'p20',
    number: 20,
    slug: 'generic-pagination',
    title: 'Pagination générique',
    moduleId: 'm09',
    level: 'facile',
    packageName: 'problems.collections',
    summary: 'Écrire des méthodes génériques réutilisables : découper une liste en pages et trouver un maximum borné par Comparable.',
    statement: [
      p('Chaque écran de liste d’un back-office (factures, clients, tickets) est paginé. Plutôt que de réécrire la logique pour chaque type, vous écrivez des **méthodes génériques**.'),
      list([
        '`page(items, pageNumber, pageSize)` renvoie la page demandée (pages numérotées à partir de 1) ; une page au-delà de la fin donne une liste vide ; des paramètres ≤ 0 lèvent une `IllegalArgumentException` ;',
        '`totalPages(totalItems, pageSize)` renvoie le nombre de pages (arrondi au supérieur) ;',
        '`maxOf(items)` renvoie le plus grand élément selon son ordre naturel, ou lève une `NoSuchElementException` si la liste est vide.',
      ]),
    ],
    examples: [
      { input: 'page([FAC-1 … FAC-5], 3, 2)', output: '[FAC-5]' },
      { input: 'totalPages(5, 2)', output: '3' },
      { input: 'maxOf(List.of(120, 450, 300))', output: '450' },
    ],
    constraints: ['Une page renvoyée ne doit pas permettre de modifier la liste d’origine'],
    hints: [
      'L’index de départ vaut `(pageNumber - 1) * pageSize` ; attention au débordement pour de très grandes valeurs.',
      '`subList` renvoie une **vue** : copiez-la avec `List.copyOf` pour que la page soit indépendante.',
      'La borne `<T extends Comparable<? super T>>` permet d’appeler `compareTo` sur les éléments.',
    ],
    files: [{ name: 'Pagination.java', editable: true, ...pagination }],
    runClass: 'problems.collections.Pagination',
    expectedOutput: ['[FAC-3, FAC-4]', '[FAC-5]', '[]', '3 0', '450'],
    testClass: 'problems.collections.PaginationTest',
    complexity: '`page` : O(taille de page). `totalPages` : O(1). `maxOf` : O(n).',
    explanation: 'Les generics permettent d’écrire la logique une seule fois, avec une vérification des types à la compilation. La borne `Comparable<? super T>` accepte aussi les types dont un parent est comparable (règle PECS : `T` consomme dans `compareTo`).',
  },
];
