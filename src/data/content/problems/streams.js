import { p, list, java } from '../blocks.js';
import { utilityClass } from './template.js';

/* ---------- p21 : rapport de ventes ---------- */

const sale = java`
package problems.streams;

import java.time.LocalDate;

/**
 * Une ligne de vente. Fichier fourni : ne le modifiez pas.
 * Une commande (orderId) peut contenir plusieurs lignes de vente.
 */
public record Sale(String orderId, String customerId, String category, long amountCents, LocalDate date) {
}
`;

const salesReport = utilityClass({
  pkg: 'problems.streams',
  imports: [
    'java.time.LocalDate',
    'java.util.Comparator',
    'java.util.List',
    'java.util.Map',
    'java.util.Optional',
    'java.util.TreeMap',
    'java.util.stream.Collectors',
  ],
  doc: 'Calcule les indicateurs d\'un tableau de bord commercial à partir des ventes.\nToutes les méthodes s\'écrivent avec l\'API Stream, sans boucle for.',
  name: 'SalesReport',
  methods: [
    {
      doc: '@return le chiffre d\'affaires par catégorie, trié par nom de catégorie',
      signature: 'public static Map<String, Long> revenueByCategory(List<Sale> sales)',
      body: java`
return sales.stream()
        .collect(Collectors.groupingBy(Sale::category, TreeMap::new, Collectors.summingLong(Sale::amountCents)));`,
    },
    {
      doc: java`
@return les identifiants des n clients au plus gros chiffre d'affaires, du plus gros au plus petit ;
        à égalité, par identifiant croissant`,
      signature: 'public static List<String> topCustomers(List<Sale> sales, int n)',
      body: java`
return sales.stream()
        .collect(Collectors.groupingBy(Sale::customerId, Collectors.summingLong(Sale::amountCents)))
        .entrySet().stream()
        .sorted(Map.Entry.<String, Long>comparingByValue(Comparator.reverseOrder())
                .thenComparing(Map.Entry.comparingByKey()))
        .limit(n)
        .map(Map.Entry::getKey)
        .toList();`,
    },
    {
      doc: java`
@return le panier moyen : total de chaque commande (orderId), puis moyenne des commandes,
        arrondie au centime le plus proche ; 0 s'il n'y a aucune vente`,
      signature: 'public static long averageOrderCents(List<Sale> sales)',
      body: java`
double average = sales.stream()
        .collect(Collectors.groupingBy(Sale::orderId, Collectors.summingLong(Sale::amountCents)))
        .values().stream()
        .mapToLong(Long::longValue)
        .average()
        .orElse(0);
return Math.round(average);`,
    },
    {
      doc: java`
@return le jour au plus gros chiffre d'affaires ; à égalité, le plus ancien ; vide s'il n'y a aucune vente`,
      signature: 'public static Optional<LocalDate> bestDay(List<Sale> sales)',
      body: java`
return sales.stream()
        .collect(Collectors.groupingBy(Sale::date, Collectors.summingLong(Sale::amountCents)))
        .entrySet().stream()
        .max(Map.Entry.<LocalDate, Long>comparingByValue()
                .thenComparing(Map.Entry.comparingByKey(Comparator.reverseOrder())))
        .map(Map.Entry::getKey);`,
    },
  ],
  main: java`
LocalDate d1 = LocalDate.of(2026, 11, 27);
LocalDate d2 = LocalDate.of(2026, 11, 28);
List<Sale> sales = List.of(
        new Sale("CMD-1", "C-SALMA", "Informatique", 120_000, d1),
        new Sale("CMD-1", "C-SALMA", "Accessoires", 5_000, d1),
        new Sale("CMD-2", "C-OMAR", "Informatique", 80_000, d2),
        new Sale("CMD-3", "C-YASSINE", "Accessoires", 15_000, d2),
        new Sale("CMD-4", "C-OMAR", "Livres", 30_000, d2));
System.out.println(revenueByCategory(sales));
System.out.println(topCustomers(sales, 2));
System.out.println(averageOrderCents(sales));
System.out.println(bestDay(sales).orElseThrow());
System.out.println(bestDay(List.of()).isPresent());`,
});

/* ---------- p22 : politique de mots de passe ---------- */

const rule = java`
package problems.streams;

import java.util.function.Predicate;

/**
 * Une règle de validation : un message et un test. Fichier fourni : ne le modifiez pas.
 *
 * @param message message affiché quand la règle n'est PAS respectée
 * @param check prédicat qui renvoie true si la règle est respectée
 */
public record Rule(String message, Predicate<String> check) {
}
`;

const passwordPolicy = utilityClass({
  pkg: 'problems.streams',
  imports: ['java.util.List', 'java.util.function.Predicate'],
  doc: 'Politique de mots de passe construite avec des lambdas : chaque règle est une donnée,\non peut en ajouter sans modifier le code de validation.',
  name: 'PasswordPolicy',
  methods: [
    {
      doc: java`
@return les règles par défaut, dans cet ordre et avec exactement ces messages :
        "Au moins 12 caractères", "Au moins une majuscule", "Au moins une minuscule",
        "Au moins un chiffre", "Au moins un caractère spécial" (ni lettre, ni chiffre, ni espace), "Aucun espace"`,
      signature: 'public static List<Rule> defaultRules()',
      body: java`
return List.of(
        new Rule("Au moins 12 caractères", p -> p.length() >= 12),
        new Rule("Au moins une majuscule", p -> p.chars().anyMatch(Character::isUpperCase)),
        new Rule("Au moins une minuscule", p -> p.chars().anyMatch(Character::isLowerCase)),
        new Rule("Au moins un chiffre", p -> p.chars().anyMatch(Character::isDigit)),
        new Rule("Au moins un caractère spécial",
                p -> p.chars().anyMatch(c -> !Character.isLetterOrDigit(c) && !Character.isWhitespace(c))),
        new Rule("Aucun espace", p -> p.chars().noneMatch(Character::isWhitespace)));`,
    },
    {
      doc: java`
@return les messages des règles NON respectées, dans l'ordre des règles ; liste vide si tout est respecté
@throws IllegalArgumentException si password est null`,
      signature: 'public static List<String> violations(String password, List<Rule> rules)',
      body: java`
if (password == null) {
    throw new IllegalArgumentException("Mot de passe manquant");
}
return rules.stream()
        .filter(rule -> !rule.check().test(password))
        .map(Rule::message)
        .toList();`,
    },
    {
      doc: java`
@return un prédicat qui vaut true seulement si TOUTES les règles sont respectées
        (pour une liste vide, il vaut toujours true)`,
      signature: 'public static Predicate<String> allOf(List<Rule> rules)',
      body: java`
return rules.stream()
        .map(Rule::check)
        .reduce(password -> true, Predicate::and);`,
    },
  ],
  main: java`
List<Rule> rules = defaultRules();
System.out.println(violations("salma2026", rules));
System.out.println(violations("Casablanca#2026", rules));
System.out.println(violations("Mot de passe 1!", rules));
System.out.println(allOf(rules).test("Casablanca#2026"));
System.out.println(allOf(List.of()).test(""));`,
});

export default [
  {
    id: 'p21',
    number: 21,
    slug: 'sales-report',
    title: 'Rapport de ventes avec les Streams',
    moduleId: 'm10',
    level: 'moyen',
    packageName: 'problems.streams',
    summary: 'Calculer le chiffre d’affaires par catégorie, les meilleurs clients, le panier moyen et le meilleur jour, uniquement avec des Streams.',
    statement: [
      p('Le tableau de bord commercial d’un site e-commerce affiche quatre indicateurs. Les ventes arrivent sous forme de lignes `Sale` (fournies) ; une commande peut contenir plusieurs lignes.'),
      list([
        '`revenueByCategory(sales)` : le chiffre d’affaires par catégorie, trié par nom de catégorie ;',
        '`topCustomers(sales, n)` : les `n` meilleurs clients, du plus gros chiffre d’affaires au plus petit, par identifiant croissant en cas d’égalité ;',
        '`averageOrderCents(sales)` : le panier moyen, c’est-à-dire la moyenne des **totaux de commande** (et non des lignes), arrondie au centime ; 0 sans vente ;',
        '`bestDay(sales)` : le jour au plus gros chiffre d’affaires, le plus ancien en cas d’égalité, ou un `Optional` vide.',
      ]),
      p('Contrainte : aucune boucle `for` ni `while`. Tout passe par l’API Stream.'),
    ],
    examples: [
      { input: 'revenueByCategory(ventes)', output: '{Accessoires=20000, Informatique=200000, Livres=30000}' },
      { input: 'topCustomers(ventes, 2)', output: '[C-SALMA, C-OMAR]' },
      { input: 'averageOrderCents(ventes)', output: '62500' },
    ],
    constraints: ['Montants en centimes (`long`)', 'Aucune boucle explicite'],
    hints: [
      '`Collectors.groupingBy(Sale::category, TreeMap::new, Collectors.summingLong(Sale::amountCents))` répond à la première question en une ligne.',
      'Pour le panier moyen, regroupez d’abord par `orderId`, puis faites la moyenne des valeurs avec `mapToLong(...).average()`.',
      'Pour trier les entrées d’une map : `Map.Entry.comparingByValue(Comparator.reverseOrder()).thenComparing(Map.Entry.comparingByKey())`.',
    ],
    files: [
      { name: 'SalesReport.java', editable: true, ...salesReport },
      { name: 'Sale.java', editable: false, skeleton: sale, solution: sale },
    ],
    runClass: 'problems.streams.SalesReport',
    expectedOutput: [
      '{Accessoires=20000, Informatique=200000, Livres=30000}',
      '[C-SALMA, C-OMAR]',
      '62500',
      '2026-11-27',
      'false',
    ],
    testClass: 'problems.streams.SalesReportTest',
    complexity: 'Temps O(n + k log k) pour n ventes et k groupes ; mémoire O(k).',
    explanation: 'Chaque indicateur suit le même schéma : regrouper avec `groupingBy` et un collecteur d’agrégation, puis, si besoin, repartir des entrées de la map pour trier ou chercher un maximum. Le piège du panier moyen est de faire la moyenne des lignes au lieu de la moyenne des commandes.',
  },
  {
    id: 'p22',
    number: 22,
    slug: 'password-policy',
    title: 'Politique de mots de passe',
    moduleId: 'm10',
    level: 'moyen',
    packageName: 'problems.streams',
    summary: 'Décrire des règles de validation comme des lambdas, lister les règles non respectées et composer des Predicate.',
    statement: [
      p('Le formulaire d’inscription doit afficher **toutes** les règles non respectées d’un mot de passe, pas seulement la première. Chaque règle est un record `Rule(message, check)` (fourni), où `check` est un `Predicate<String>`.'),
      list([
        '`defaultRules()` : six règles, dans cet ordre et avec exactement ces messages : « Au moins 12 caractères », « Au moins une majuscule », « Au moins une minuscule », « Au moins un chiffre », « Au moins un caractère spécial » (ni lettre, ni chiffre, ni espace), « Aucun espace » ;',
        '`violations(password, rules)` : les messages des règles non respectées, dans l’ordre ; `null` lève une `IllegalArgumentException` ;',
        '`allOf(rules)` : un seul `Predicate` qui vaut `true` seulement si toutes les règles sont respectées.',
      ]),
    ],
    examples: [
      { input: 'violations("salma2026", defaultRules())', output: '[Au moins 12 caractères, Au moins une majuscule, Au moins un caractère spécial]' },
      { input: 'violations("Casablanca#2026", defaultRules())', output: '[]' },
      { input: 'allOf(List.of()).test("")', output: 'true' },
    ],
    constraints: ['Aucune boucle explicite', 'Ajouter une règle ne doit demander aucune modification de `violations`'],
    hints: [
      '`password.chars()` renvoie un `IntStream` : `anyMatch(Character::isUpperCase)` teste la présence d’une majuscule.',
      '`violations` : `filter` sur les règles non respectées, puis `map(Rule::message)`.',
      'Pour `allOf`, réduisez les prédicats avec `Predicate::and`, en partant d’un prédicat neutre qui renvoie toujours `true`.',
    ],
    files: [
      { name: 'PasswordPolicy.java', editable: true, ...passwordPolicy },
      { name: 'Rule.java', editable: false, skeleton: rule, solution: rule },
    ],
    runClass: 'problems.streams.PasswordPolicy',
    expectedOutput: [
      '[Au moins 12 caractères, Au moins une majuscule, Au moins un caractère spécial]',
      '[]',
      '[Aucun espace]',
      'true',
      'true',
    ],
    testClass: 'problems.streams.PasswordPolicyTest',
    complexity: '`violations` : O(r × m) pour r règles et un mot de passe de m caractères.',
    explanation: 'Les règles sont des **données** : une liste de records contenant des lambdas. Le code de validation ne change jamais quand on ajoute une règle (principe ouvert/fermé). `reduce(identité, Predicate::and)` combine n’importe quel nombre de prédicats en un seul.',
  },
];
