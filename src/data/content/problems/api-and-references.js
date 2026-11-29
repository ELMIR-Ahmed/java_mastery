import { p, list, java } from '../blocks.js';
import { utilityClass } from './template.js';

const renewal = utilityClass({
  pkg: 'problems.dates',
  imports: ['java.time.LocalDate', 'java.time.temporal.ChronoUnit', 'java.util.Objects'],
  doc: 'Calcule les dates de renouvellement d\'un abonnement (SaaS, forfait mobile, assurance…).',
  name: 'SubscriptionRenewal',
  methods: [{
    doc: java`
Les renouvellements ont lieu à start + k × periodMonths mois, pour k = 1, 2, 3…
Chaque date est calculée à partir de la date de début, et non de la précédente.

@param start date de début de l'abonnement
@param periodMonths durée d'une période, en mois (strictement positive)
@param today date du jour
@return la première date de renouvellement strictement postérieure à today
@throws IllegalArgumentException si periodMonths n'est pas strictement positif
@throws NullPointerException si start ou today vaut null`,
    signature: 'public static LocalDate nextRenewal(LocalDate start, int periodMonths, LocalDate today)',
    body: java`
Objects.requireNonNull(start, "start");
Objects.requireNonNull(today, "today");
if (periodMonths <= 0) {
    throw new IllegalArgumentException("La période doit être strictement positive : " + periodMonths);
}
long monthsElapsed = ChronoUnit.MONTHS.between(start, today);
long k = Math.max(1, monthsElapsed / periodMonths);
LocalDate candidate = start.plusMonths(k * periodMonths);
while (!candidate.isAfter(today)) {
    k++;
    candidate = start.plusMonths(k * periodMonths);
}
return candidate;`,
  }],
  main: java`
LocalDate start = LocalDate.of(2026, 1, 31);
System.out.println(nextRenewal(start, 1, LocalDate.of(2026, 2, 27)));
System.out.println(nextRenewal(start, 1, LocalDate.of(2026, 2, 28)));
System.out.println(nextRenewal(LocalDate.of(2025, 11, 15), 12, LocalDate.of(2026, 11, 29)));
System.out.println(nextRenewal(LocalDate.of(2026, 3, 1), 3, LocalDate.of(2026, 1, 10)));`,
});

const invoiceLine = java`
package problems.references;

/**
 * Une ligne de facture. Fichier fourni : ne le modifiez pas.
 * Attention : cette classe est volontairement mutable.
 */
public class InvoiceLine {

    private final String product;
    private final int quantity;
    private long unitPriceCents;

    public InvoiceLine(String product, int quantity, long unitPriceCents) {
        this.product = product;
        this.quantity = quantity;
        this.unitPriceCents = unitPriceCents;
    }

    public String getProduct() {
        return product;
    }

    public int getQuantity() {
        return quantity;
    }

    public long getUnitPriceCents() {
        return unitPriceCents;
    }

    public void setUnitPriceCents(long unitPriceCents) {
        this.unitPriceCents = unitPriceCents;
    }

    public long totalCents() {
        return unitPriceCents * quantity;
    }
}
`;

const invoice = java`
package problems.references;

import java.util.ArrayList;
import java.util.List;

/**
 * Une facture. Fichier fourni : ne le modifiez pas.
 * Attention : getLines() renvoie la liste interne, sans copie.
 */
public class Invoice {

    private final String number;
    private final List<InvoiceLine> lines;

    public Invoice(String number, List<InvoiceLine> lines) {
        this.number = number;
        this.lines = new ArrayList<>(lines);
    }

    public String getNumber() {
        return number;
    }

    public List<InvoiceLine> getLines() {
        return lines;
    }

    public long totalCents() {
        long total = 0;
        for (InvoiceLine line : lines) {
            total += line.totalCents();
        }
        return total;
    }
}
`;

const discount = utilityClass({
  pkg: 'problems.references',
  imports: ['java.util.ArrayList', 'java.util.List'],
  doc: 'Applique des remises commerciales sur des factures.',
  name: 'DiscountService',
  methods: [{
    doc: java`
Crée une nouvelle facture remisée. La facture d'origine et ses lignes ne doivent
jamais être modifiées, et la nouvelle facture ne doit partager aucune ligne avec elle.
Prix remisé d'une ligne = prix unitaire × (100 - percent) / 100, en division entière.

@param original facture d'origine
@param percent pourcentage de remise, entre 0 et 100
@return une nouvelle facture, avec le même numéro et des lignes remisées
@throws IllegalArgumentException si original vaut null ou si percent est hors de [0, 100]`,
    signature: 'public static Invoice applyDiscount(Invoice original, int percent)',
    body: java`
if (original == null) {
    throw new IllegalArgumentException("La facture est obligatoire");
}
if (percent < 0 || percent > 100) {
    throw new IllegalArgumentException("Remise invalide : " + percent);
}
List<InvoiceLine> discountedLines = new ArrayList<>();
for (InvoiceLine line : original.getLines()) {
    long discountedPrice = line.getUnitPriceCents() * (100 - percent) / 100;
    discountedLines.add(new InvoiceLine(line.getProduct(), line.getQuantity(), discountedPrice));
}
return new Invoice(original.getNumber(), discountedLines);`,
  }],
  main: java`
Invoice original = new Invoice("FAC-2026-118", List.of(
        new InvoiceLine("Clavier mécanique", 2, 4_990),
        new InvoiceLine("Souris sans fil", 1, 2_500)));

Invoice discounted = applyDiscount(original, 10);
System.out.println(original.totalCents());
System.out.println(discounted.totalCents());
System.out.println(original.getLines().get(0) != discounted.getLines().get(0));
discounted.getLines().get(0).setUnitPriceCents(0);
System.out.println(original.totalCents());`,
});

export default [
  {
    id: 'p09',
    number: 9,
    slug: 'subscription-renewal',
    title: 'Renouvellement d’abonnement',
    moduleId: 'm03',
    level: 'moyen',
    packageName: 'problems.dates',
    summary: 'Calculer la prochaine échéance d’un abonnement avec java.time, sans dérive des fins de mois.',
    statement: [
      p('Une plateforme SaaS facture ses clients à chaque échéance. Un abonnement commence à une date `start` et se renouvelle tous les `periodMonths` mois.'),
      p('Écrivez `nextRenewal(start, periodMonths, today)` qui renvoie la **première échéance strictement après `today`**. Les échéances valent `start + k × periodMonths` mois, pour k ≥ 1.'),
      list([
        'Chaque échéance est calculée **depuis la date de début**. Un abonnement commencé le 31 janvier est renouvelé le 28 février, puis le **31 mars**, et non le 28 mars.',
        'Si `today` est avant `start`, la réponse est la première échéance (k = 1).',
        'Une période nulle ou négative lève une `IllegalArgumentException` ; une date `null` lève une `NullPointerException`.',
      ]),
    ],
    examples: [
      { input: 'nextRenewal(2026-01-31, 1, 2026-02-27)', output: '2026-02-28' },
      { input: 'nextRenewal(2026-01-31, 1, 2026-02-28)', output: '2026-03-31' },
      { input: 'nextRenewal(2026-03-01, 3, 2026-01-10)', output: '2026-06-01' },
    ],
    constraints: ['Les dates sont comprises entre l’an 2000 et l’an 2100', '`1 ≤ periodMonths ≤ 120`'],
    hints: [
      'Calculer la date suivante à partir de la précédente fait « dériver » le jour : 31 janvier → 28 février → 28 mars.',
      '`ChronoUnit.MONTHS.between(start, today)` donne le nombre de mois complets écoulés : cela permet de sauter directement près de la bonne échéance.',
      'Les objets `LocalDate` sont immuables : récupérez toujours le résultat de `plusMonths`.',
    ],
    files: [{ name: 'SubscriptionRenewal.java', editable: true, ...renewal }],
    runClass: 'problems.dates.SubscriptionRenewal',
    expectedOutput: ['2026-02-28', '2026-03-31', '2027-11-15', '2026-06-01'],
    testClass: 'problems.dates.SubscriptionRenewalTest',
    complexity: 'Temps O(1) en pratique (le saut direct évite de parcourir toutes les échéances), mémoire O(1).',
    explanation: 'Recalculer chaque échéance depuis `start` avec `plusMonths(k × période)` évite la dérive de fin de mois. Le saut direct grâce à `ChronoUnit.MONTHS.between` rend le calcul instantané, même pour un abonnement de 20 ans.',
  },
  {
    id: 'p10',
    number: 10,
    slug: 'invoice-discount',
    title: 'Remise sur facture sans effet de bord',
    moduleId: 'm04',
    level: 'moyen',
    packageName: 'problems.references',
    summary: 'Créer une facture remisée sans jamais modifier la facture d’origine, malgré des objets mutables partagés.',
    statement: [
      p('Le service commercial veut simuler une remise sur une facture **sans toucher à l’originale**, qui est déjà enregistrée et envoyée au client.'),
      p('Les classes `Invoice` et `InvoiceLine` sont fournies, et elles sont **mutables** : `getLines()` renvoie la liste interne et `InvoiceLine` a un setter. C’est précisément le piège.'),
      p('Écrivez `applyDiscount(Invoice original, int percent)` :'),
      list([
        'elle renvoie une **nouvelle** facture, avec le même numéro, dont chaque prix unitaire vaut `prix × (100 - percent) / 100` (division entière) ;',
        'la facture d’origine et ses lignes ne sont jamais modifiées ;',
        'la nouvelle facture ne partage **aucune** ligne avec l’originale : modifier l’une ne doit pas modifier l’autre ;',
        'une facture `null` ou un pourcentage hors de `[0, 100]` lève une `IllegalArgumentException`.',
      ]),
    ],
    examples: [
      { input: 'applyDiscount(facture de 12 480 centimes, 10).totalCents()', output: '11232' },
      { input: 'original.totalCents() après l’appel', output: '12480 (inchangé)' },
    ],
    constraints: ['Prix et quantités positifs, totaux inférieurs à 10¹² centimes'],
    hints: [
      'Que se passe-t-il si vous appelez `setUnitPriceCents` sur les lignes renvoyées par `original.getLines()` ?',
      'Copier seulement la liste (`new ArrayList<>(lines)`) ne suffit pas : les objets `InvoiceLine` seraient encore partagés.',
      'Créez un nouvel `InvoiceLine` pour chaque ligne : c’est une copie profonde.',
    ],
    files: [
      { name: 'DiscountService.java', editable: true, ...discount },
      { name: 'Invoice.java', editable: false, skeleton: invoice, solution: invoice },
      { name: 'InvoiceLine.java', editable: false, skeleton: invoiceLine, solution: invoiceLine },
    ],
    runClass: 'problems.references.DiscountService',
    expectedOutput: ['12480', '11232', 'true', '12480'],
    testClass: 'problems.references.DiscountServiceTest',
    complexity: 'Temps O(n), mémoire O(n) pour n lignes.',
    explanation: 'Modifier les lignes reçues modifierait la facture d’origine, car `getLines()` renvoie des références vers les mêmes objets. La seule solution sûre est de construire de nouveaux objets `InvoiceLine` : on ne partage alors aucune référence mutable. Le module 6 généralise cette idée avec les copies profondes et les objets immuables.',
  },
];
