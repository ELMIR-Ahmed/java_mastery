import { p, list, java } from '../blocks.js';
import { twoVersions, utilityClass } from './template.js';

/* ---------- p14 : commande immuable ---------- */

const orderLine = java`
package problems.immutability;

/**
 * Une ligne de commande. Fichier fourni : ne le modifiez pas.
 * Un record dont tous les composants sont immuables est immuable.
 *
 * @param sku référence du produit
 * @param quantity quantité commandée
 * @param unitPriceCents prix unitaire en centimes
 */
public record OrderLine(String sku, int quantity, long unitPriceCents) {

    public long totalCents() {
        return quantity * unitPriceCents;
    }
}
`;

const orderSkeleton = java`
package problems.immutability;

import java.util.List;

/**
 * Une commande immuable.
 *
 * Règles :
 * - la classe ne peut pas avoir de sous-classe ;
 * - tous les champs sont privés et ne changent jamais après la construction ;
 * - l'identifiant est obligatoire (ni null, ni vide) et la commande contient au moins une ligne ;
 * - modifier la liste passée au constructeur ne modifie pas la commande ;
 * - la liste renvoyée par getLines() ne peut pas être modifiée ;
 * - withLine et withoutSku renvoient une NOUVELLE commande et laissent celle-ci intacte.
 */
public class Order {

    // TODO : déclarez les champs

    /**
     * @throws IllegalArgumentException si l'identifiant est null ou vide, ou si la liste est null ou vide
     */
    public Order(String id, List<OrderLine> lines) {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    public String getId() {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    public List<OrderLine> getLines() {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    /** @return la somme des totaux des lignes, en centimes */
    public long totalCents() {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    /** @return une nouvelle commande avec la ligne ajoutée à la fin */
    public Order withLine(OrderLine line) {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    /**
     * @return une nouvelle commande sans les lignes de cette référence
     * @throws IllegalStateException si la commande résultante n'aurait plus aucune ligne
     */
    public Order withoutSku(String sku) {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }
}
`;

const orderSolution = java`
package problems.immutability;

import java.util.ArrayList;
import java.util.List;

/**
 * Une commande immuable.
 */
public final class Order {

    private final String id;
    private final List<OrderLine> lines;

    public Order(String id, List<OrderLine> lines) {
        if (id == null || id.isBlank()) {
            throw new IllegalArgumentException("L'identifiant est obligatoire");
        }
        if (lines == null) {
            throw new IllegalArgumentException("La liste des lignes est obligatoire");
        }
        List<OrderLine> copy = List.copyOf(lines);   // copie défensive AVANT la validation
        if (copy.isEmpty()) {
            throw new IllegalArgumentException("Une commande contient au moins une ligne");
        }
        this.id = id;
        this.lines = copy;
    }

    public String getId() {
        return id;
    }

    public List<OrderLine> getLines() {
        return lines;   // List.copyOf est déjà non modifiable
    }

    public long totalCents() {
        long total = 0;
        for (OrderLine line : lines) {
            total += line.totalCents();
        }
        return total;
    }

    public Order withLine(OrderLine line) {
        List<OrderLine> next = new ArrayList<>(lines);
        next.add(line);
        return new Order(id, next);
    }

    public Order withoutSku(String sku) {
        List<OrderLine> next = new ArrayList<>();
        for (OrderLine line : lines) {
            if (!line.sku().equals(sku)) {
                next.add(line);
            }
        }
        if (next.isEmpty()) {
            throw new IllegalStateException("La commande ne peut pas devenir vide");
        }
        return new Order(id, next);
    }
}
`;

const orderDemo = java`
package problems.immutability;

import java.util.ArrayList;
import java.util.List;

/**
 * Démonstration. Fichier fourni : ne le modifiez pas.
 * Lancez ce main et comparez sa sortie avec la sortie attendue sur la plateforme.
 */
public class OrderDemo {

    public static void main(String[] args) {
        List<OrderLine> lines = new ArrayList<>(List.of(new OrderLine("SKU-1", 2, 1_500)));
        Order order = new Order("CMD-1", lines);
        lines.add(new OrderLine("SKU-9", 1, 100));
        System.out.println(order.getLines().size());

        Order bigger = order.withLine(new OrderLine("SKU-2", 1, 9_900));
        System.out.println(order.totalCents() + " " + bigger.totalCents());

        try {
            order.getLines().clear();
        } catch (UnsupportedOperationException e) {
            System.out.println("lecture seule");
        }
        System.out.println(bigger.withoutSku("SKU-1").totalCents());
    }
}
`;

/* ---------- p15 : objet valeur Money ---------- */

const money = twoVersions(java`
package problems.modern;

import java.math.BigDecimal;
import java.util.Locale;

/**
 * Un montant dans une devise, sous forme de record immuable.
 *
 * Règles :
 * - la devise est obligatoire et fait exactement 3 lettres ; elle est stockée en majuscules ("mad" devient "MAD") ;
 * - le montant est en centimes et peut être négatif (remboursement) ;
 * - les opérations entre deux devises différentes lèvent une IllegalArgumentException ;
 * - toString() renvoie le montant avec deux décimales et la devise, par exemple "19.99 MAD" ou "-5.00 EUR".
 */
public record Money(long cents, String currency) {

    /** Constructeur compact : validez et normalisez la devise. */
    public Money {
{{constructor}}
    }

    /**
     * Crée un montant à partir d'un texte comme "19.99" ou "250".
     * @throws IllegalArgumentException si le texte n'est pas un nombre ou a plus de 2 décimales
     */
    public static Money of(String amount, String currency) {
{{of}}
    }

    public Money plus(Money other) {
{{plus}}
    }

    public Money minus(Money other) {
{{minus}}
    }

    public Money times(int factor) {
{{times}}
    }

    public boolean isNegative() {
{{isNegative}}
    }

    @Override
    public String toString() {
{{toString}}
    }

    /** Affiche les résultats des exemples : comparez-les avec la sortie attendue sur la plateforme. */
    public static void main(String[] args) {
        Money price = Money.of("19.99", "mad");
        System.out.println(price);
        System.out.println(price.times(3).plus(Money.of("5", "MAD")));
        System.out.println(Money.of("10", "EUR").minus(Money.of("15.50", "EUR")));
        System.out.println(price.equals(new Money(1999, "MAD")));
        try {
            price.plus(Money.of("1", "EUR"));
        } catch (IllegalArgumentException e) {
            System.out.println("devises différentes");
        }
    }
}
`, {
  constructor: java`
if (currency == null || !currency.strip().matches("[A-Za-z]{3}")) {
    throw new IllegalArgumentException("Devise invalide : " + currency);
}
currency = currency.strip().toUpperCase(Locale.ROOT);`,
  of: java`
if (amount == null) {
    throw new IllegalArgumentException("Montant manquant");
}
try {
    BigDecimal value = new BigDecimal(amount.strip());
    if (value.scale() > 2) {
        throw new IllegalArgumentException("Au plus 2 décimales : " + amount);
    }
    return new Money(value.movePointRight(2).longValueExact(), currency);
} catch (NumberFormatException | ArithmeticException e) {
    throw new IllegalArgumentException("Montant invalide : " + amount, e);
}`,
  plus: java`
requireSameCurrency(other);
return new Money(Math.addExact(cents, other.cents), currency);`,
  minus: java`
requireSameCurrency(other);
return new Money(Math.subtractExact(cents, other.cents), currency);`,
  times: 'return new Money(Math.multiplyExact(cents, factor), currency);',
  isNegative: 'return cents < 0;',
  toString: java`
return BigDecimal.valueOf(cents, 2).toPlainString() + " " + currency;`,
});

// La méthode privée de la solution est ajoutée juste avant le main.
money.solution = money.solution.replace(
  '    /** Affiche les résultats',
  `    private void requireSameCurrency(Money other) {
        if (!currency.equals(other.currency)) {
            throw new IllegalArgumentException("Devises différentes : " + currency + " et " + other.currency);
        }
    }

    /** Affiche les résultats`,
);

/* ---------- p16 : événements de paiement scellés ---------- */

const paymentEvent = java`
package problems.modern;

/**
 * Les événements d'un paiement, dans une hiérarchie scellée. Fichier fourni : ne le modifiez pas.
 * Les records sont déclarés dans ce même fichier : la clause permits est alors facultative.
 */
public sealed interface PaymentEvent {

    String paymentId();

    record Authorized(String paymentId, long amountCents) implements PaymentEvent { }

    record Captured(String paymentId, long amountCents) implements PaymentEvent { }

    record Refunded(String paymentId, long amountCents, String reason) implements PaymentEvent { }

    record Failed(String paymentId, String reason) implements PaymentEvent { }
}
`;

const ledger = utilityClass({
  pkg: 'problems.modern',
  imports: [
    'java.util.List',
    'problems.modern.PaymentEvent.Authorized',
    'problems.modern.PaymentEvent.Captured',
    'problems.modern.PaymentEvent.Failed',
    'problems.modern.PaymentEvent.Refunded',
  ],
  doc: 'Traite les événements de paiement avec le pattern matching de Java 21.\nAucune méthode ne doit utiliser instanceof ni default : un switch sur la hiérarchie scellée suffit.',
  name: 'PaymentLedger',
  methods: [
    {
      doc: java`
Effet d'un événement sur le chiffre d'affaires :
Authorized : 0, Captured : +montant, Refunded : -montant, Failed : 0.
@throws IllegalArgumentException si event est null`,
      signature: 'public static long balanceImpact(PaymentEvent event)',
      body: java`
return switch (event) {
    case null -> throw new IllegalArgumentException("Événement manquant");
    case Authorized a -> 0;
    case Captured c -> c.amountCents();
    case Refunded r -> -r.amountCents();
    case Failed f -> 0;
};`,
    },
    {
      doc: java`
Description lisible d'un événement :
"Autorisation de 1500 centimes", "Encaissement de 1500 centimes",
"Remboursement de 500 centimes (article défectueux)", "Échec : carte expirée".
Un remboursement de plus de 100 000 centimes est préfixé par "[CONTRÔLE] ".`,
      signature: 'public static String describe(PaymentEvent event)',
      body: java`
return switch (event) {
    case Authorized(String id, long amount) -> "Autorisation de " + amount + " centimes";
    case Captured(String id, long amount) -> "Encaissement de " + amount + " centimes";
    case Refunded(String id, long amount, String reason) when amount > 100_000 ->
            "[CONTRÔLE] Remboursement de " + amount + " centimes (" + reason + ")";
    case Refunded(String id, long amount, String reason) ->
            "Remboursement de " + amount + " centimes (" + reason + ")";
    case Failed(String id, String reason) -> "Échec : " + reason;
};`,
    },
    {
      doc: '@return la somme des effets de tous les événements',
      signature: 'public static long netRevenue(List<PaymentEvent> events)',
      body: java`
long total = 0;
for (PaymentEvent event : events) {
    total += balanceImpact(event);
}
return total;`,
    },
  ],
  main: java`
List<PaymentEvent> events = List.of(
        new Authorized("PAY-1", 1_500),
        new Captured("PAY-1", 1_500),
        new Refunded("PAY-1", 500, "article défectueux"),
        new Failed("PAY-2", "carte expirée"),
        new Refunded("PAY-3", 250_000, "commande annulée"));
for (PaymentEvent event : events) {
    System.out.println(describe(event));
}
System.out.println(netRevenue(events));`,
});

export default [
  {
    id: 'p14',
    number: 14,
    slug: 'immutable-order',
    title: 'Commande immuable',
    moduleId: 'm06',
    level: 'moyen',
    packageName: 'problems.immutability',
    summary: 'Écrire une classe Order vraiment immuable : copies défensives, liste en lecture seule et méthodes « with ».',
    statement: [
      p('Une commande validée ne doit plus jamais changer : elle a été facturée et envoyée à l’entrepôt. Pourtant, plusieurs services manipulent le même objet `Order`. Votre mission : le rendre **immuable**.'),
      list([
        'la classe ne peut pas avoir de sous-classe, et ses champs sont privés et définitifs ;',
        'l’identifiant est obligatoire et la commande contient au moins une ligne (`IllegalArgumentException` sinon) ;',
        'modifier la liste passée au constructeur ne modifie pas la commande ;',
        '`getLines()` renvoie une liste qui ne peut pas être modifiée ;',
        '`withLine(line)` et `withoutSku(sku)` renvoient une **nouvelle** commande ; `withoutSku` lève une `IllegalStateException` si la commande deviendrait vide ;',
        '`totalCents()` renvoie la somme des lignes.',
      ]),
      p('`OrderLine` est un record fourni, déjà immuable.'),
    ],
    examples: [
      { input: 'lines.add(...) après new Order("CMD-1", lines)', output: 'la commande garde 1 ligne' },
      { input: 'order.getLines().clear()', output: 'UnsupportedOperationException' },
      { input: 'order.withLine(l).totalCents()', output: 'nouvelle commande, order inchangée' },
    ],
    constraints: ['Pas de setter', 'Aucune bibliothèque externe'],
    hints: [
      'Les cinq règles d’une classe immuable : classe `final`, champs `private final`, pas de setter, copies défensives, méthodes qui renvoient un nouvel objet.',
      '`List.copyOf(lines)` fait la copie défensive et renvoie une liste non modifiable en une seule opération.',
      'Pour `withLine`, copiez la liste dans une `ArrayList`, ajoutez la ligne, puis appelez le constructeur.',
    ],
    files: [
      { name: 'Order.java', editable: true, skeleton: orderSkeleton, solution: orderSolution },
      { name: 'OrderLine.java', editable: false, skeleton: orderLine, solution: orderLine },
      { name: 'OrderDemo.java', editable: false, skeleton: orderDemo, solution: orderDemo },
    ],
    runClass: 'problems.immutability.OrderDemo',
    expectedOutput: ['1', '3000 12900', 'lecture seule', '9900'],
    testClass: 'problems.immutability.OrderTest',
    complexity: 'Construction et méthodes « with » : O(n) pour copier les n lignes. Lecture : O(1).',
    explanation: '`List.copyOf` protège la commande contre l’appelant et rend la liste non modifiable en une seule ligne. Chaque « modification » reconstruit une commande par le constructeur, qui revalide tout : un objet immuable ne peut jamais exister dans un état invalide.',
  },
  {
    id: 'p15',
    number: 15,
    slug: 'money-record',
    title: 'Objet valeur Money',
    moduleId: 'm07',
    level: 'moyen',
    packageName: 'problems.modern',
    summary: 'Écrire un record Money avec constructeur compact, fabrique depuis un texte et opérations qui refusent les devises différentes.',
    statement: [
      p('Les montants circulent partout dans une application de paiement. Un simple `long` ne dit pas dans quelle devise il est exprimé : un bug d’addition entre dirhams et euros est vite arrivé. Vous écrivez l’objet valeur `Money`, sous forme de **record**.'),
      list([
        'le constructeur compact valide la devise (exactement 3 lettres) et la met en majuscules ;',
        '`Money.of("19.99", "MAD")` crée un montant de 1999 centimes ; plus de 2 décimales ou un texte invalide lèvent une `IllegalArgumentException` ;',
        '`plus`, `minus` et `times` renvoient un nouveau `Money` ; deux devises différentes lèvent une `IllegalArgumentException` ;',
        '`toString()` renvoie `"19.99 MAD"`, avec toujours deux décimales.',
      ]),
    ],
    examples: [
      { input: 'Money.of("19.99", "mad")', output: '19.99 MAD' },
      { input: 'Money.of("10", "EUR").minus(Money.of("15.50", "EUR"))', output: '-5.50 EUR' },
      { input: 'Money.of("1", "MAD").plus(Money.of("1", "EUR"))', output: 'IllegalArgumentException' },
    ],
    constraints: ['Pas de `double` dans les calculs', 'Les montants tiennent dans un `long`'],
    hints: [
      'Dans un constructeur compact, réaffectez le **paramètre** : `currency = currency.toUpperCase(Locale.ROOT);`.',
      '`new BigDecimal("19.99").movePointRight(2).longValueExact()` donne 1999 ; `scale()` indique le nombre de décimales.',
      '`BigDecimal.valueOf(cents, 2).toPlainString()` reconvertit 1999 en « 19.99 ».',
    ],
    files: [{ name: 'Money.java', editable: true, ...money }],
    runClass: 'problems.modern.Money',
    expectedOutput: ['19.99 MAD', '64.97 MAD', '-5.50 EUR', 'true', 'devises différentes'],
    testClass: 'problems.modern.MoneyTest',
    complexity: 'Toutes les opérations : temps O(1), mémoire O(1).',
    explanation: 'Le record fournit `equals`, `hashCode` et les accesseurs ; le constructeur compact garantit qu’aucun `Money` invalide ne peut exister. Les montants sont stockés en centimes dans un `long` : aucune erreur d’arrondi. `Math.addExact` et `Math.multiplyExact` signalent un débordement au lieu de produire un montant faux.',
  },
  {
    id: 'p16',
    number: 16,
    slug: 'payment-events',
    title: 'Événements de paiement scellés',
    moduleId: 'm07',
    level: 'moyen',
    packageName: 'problems.modern',
    summary: 'Traiter une hiérarchie scellée d’événements avec un switch exhaustif, des record patterns et une garde when.',
    statement: [
      p('Un prestataire de paiement envoie des événements : autorisation, encaissement, remboursement, échec. La hiérarchie `PaymentEvent` (fournie) est **scellée** : elle ne contient que ces quatre records.'),
      list([
        '`balanceImpact(event)` : 0 pour une autorisation ou un échec, `+montant` pour un encaissement, `-montant` pour un remboursement ; `null` lève une `IllegalArgumentException` ;',
        '`describe(event)` : une phrase lisible (voir les exemples) ; un remboursement de plus de 100 000 centimes est préfixé par `[CONTRÔLE] ` ;',
        '`netRevenue(events)` : la somme des effets.',
      ]),
      p('Contrainte : **aucun `instanceof` ni `default`**. Utilisez des switch sur la hiérarchie scellée, avec des record patterns.'),
    ],
    examples: [
      { input: 'describe(new Captured("PAY-1", 1500))', output: '"Encaissement de 1500 centimes"' },
      { input: 'describe(new Refunded("PAY-1", 500, "article défectueux"))', output: '"Remboursement de 500 centimes (article défectueux)"' },
      { input: 'describe(new Failed("PAY-2", "carte expirée"))', output: '"Échec : carte expirée"' },
    ],
    constraints: ['Java 21 minimum', 'Aucun `instanceof`, aucun `default`'],
    hints: [
      'Un switch sur une interface scellée est exhaustif sans `default` si chaque record autorisé a son `case`.',
      'Un record pattern déconstruit l’événement : `case Refunded(String id, long amount, String reason) -> ...`.',
      'Placez le cas avec garde (`when amount > 100_000`) **avant** le cas général, sinon il serait inatteignable. Pour `null`, ajoutez `case null ->`.',
    ],
    files: [
      { name: 'PaymentLedger.java', editable: true, ...ledger },
      { name: 'PaymentEvent.java', editable: false, skeleton: paymentEvent, solution: paymentEvent },
    ],
    runClass: 'problems.modern.PaymentLedger',
    expectedOutput: [
      'Autorisation de 1500 centimes',
      'Encaissement de 1500 centimes',
      'Remboursement de 500 centimes (article défectueux)',
      'Échec : carte expirée',
      '[CONTRÔLE] Remboursement de 250000 centimes (commande annulée)',
      '-249000',
    ],
    testClass: 'problems.modern.PaymentLedgerTest',
    complexity: '`balanceImpact` et `describe` : O(1). `netRevenue` : O(n).',
    explanation: 'Grâce à la hiérarchie scellée, le compilateur vérifie que chaque switch traite les quatre événements. Si l’on ajoute un jour un événement `Disputed`, chaque switch incomplet deviendra une erreur de compilation au lieu d’un bug silencieux en production.',
  },
];
